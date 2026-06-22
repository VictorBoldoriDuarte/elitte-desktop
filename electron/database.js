// SQLite persistence layer for Elitte Certificados.
//
// Runs ONLY in the Electron main process (better-sqlite3 is a native module).
// Renderer access happens exclusively through IPC (see main.js / preload.js).
//
// Data directory rule (kept simple on purpose so this app can later become an
// installable Electron app without touching this file): if APP_DATA_DIR is set,
// the DB lives at APP_DATA_DIR/elitte_certificados.db; otherwise it falls back to
// ./data/elitte_certificados.db (relative to the project/install folder), which is
// convenient for local testing today and equally valid once packaged — a future
// installer can simply set APP_DATA_DIR to app.getPath('userData').
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

let db = null;

function getDbPath() {
  const baseDir = process.env.APP_DATA_DIR
    ? process.env.APP_DATA_DIR
    : path.join(process.cwd(), 'data');

  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }

  return path.join(baseDir, 'elitte_certificados.db');
}

function initDb() {
  if (db) return db;

  db = new Database(getDbPath());
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      cnpj TEXT,
      responsible_name TEXT,
      phone TEXT,
      email TEXT,
      city TEXT,
      state TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      cpf TEXT NOT NULL UNIQUE,
      phone TEXT,
      email TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS course_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      company_id INTEGER,
      course_type TEXT NOT NULL,
      workload INTEGER NOT NULL,
      course_date TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      validity_months INTEGER NOT NULL,
      certificate_file TEXT,
      template_id TEXT,
      created_at TEXT,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (company_id) REFERENCES companies(id)
    );

    CREATE TABLE IF NOT EXISTS course_contents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_record_id INTEGER NOT NULL,
      content_name TEXT NOT NULL,
      FOREIGN KEY (course_record_id) REFERENCES course_records(id)
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  return db;
}

function nowIso() {
  return new Date().toISOString();
}

// ── App settings (key-value) ────────────────────────────────────────────────

function getSetting(key) {
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get(key);
  return row ? row.value : null;
}

function setSetting(key, value) {
  db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)').run(key, String(value));
}

// ── Companies ──────────────────────────────────────────────────────────────

function createCompany(data) {
  const stmt = db.prepare(`
    INSERT INTO companies (name, cnpj, responsible_name, phone, email, city, state, created_at)
    VALUES (@name, @cnpj, @responsible_name, @phone, @email, @city, @state, @created_at)
  `);
  const info = stmt.run({
    name: data.name,
    cnpj: data.cnpj ?? null,
    responsible_name: data.responsible_name ?? null,
    phone: data.phone ?? null,
    email: data.email ?? null,
    city: data.city ?? null,
    state: data.state ?? null,
    created_at: nowIso(),
  });
  return getCompanyById(info.lastInsertRowid);
}

function updateCompany(companyId, data) {
  const current = getCompanyById(companyId);
  if (!current) return null;

  const merged = { ...current, ...data };
  db.prepare(`
    UPDATE companies
    SET name = @name, cnpj = @cnpj, responsible_name = @responsible_name,
        phone = @phone, email = @email, city = @city, state = @state
    WHERE id = @id
  `).run({
    id: companyId,
    name: merged.name,
    cnpj: merged.cnpj ?? null,
    responsible_name: merged.responsible_name ?? null,
    phone: merged.phone ?? null,
    email: merged.email ?? null,
    city: merged.city ?? null,
    state: merged.state ?? null,
  });
  return getCompanyById(companyId);
}

function deleteCompany(companyId) {
  db.prepare('DELETE FROM companies WHERE id = ?').run(companyId);
  return true;
}

function getCompanies() {
  return db.prepare('SELECT * FROM companies ORDER BY name COLLATE NOCASE').all();
}

function getCompanyById(companyId) {
  return db.prepare('SELECT * FROM companies WHERE id = ?').get(companyId) || null;
}

// ── Students ───────────────────────────────────────────────────────────────

function createOrUpdateStudent(data) {
  const existing = getStudentByCpf(data.cpf);
  const now = nowIso();

  if (existing) {
    db.prepare(`
      UPDATE students
      SET full_name = @full_name, phone = @phone, email = @email, updated_at = @updated_at
      WHERE cpf = @cpf
    `).run({
      cpf: data.cpf,
      full_name: data.full_name || existing.full_name,
      phone: data.phone ?? existing.phone,
      email: data.email ?? existing.email,
      updated_at: now,
    });
    return getStudentByCpf(data.cpf);
  }

  db.prepare(`
    INSERT INTO students (full_name, cpf, phone, email, created_at, updated_at)
    VALUES (@full_name, @cpf, @phone, @email, @created_at, @updated_at)
  `).run({
    full_name: data.full_name,
    cpf: data.cpf,
    phone: data.phone ?? null,
    email: data.email ?? null,
    created_at: now,
    updated_at: now,
  });
  return getStudentByCpf(data.cpf);
}

function getStudentByCpf(cpf) {
  return db.prepare('SELECT * FROM students WHERE cpf = ?').get(cpf) || null;
}

function getStudents() {
  return db.prepare('SELECT * FROM students ORDER BY full_name COLLATE NOCASE').all();
}

function getStudentHistory(cpf) {
  const student = getStudentByCpf(cpf);
  if (!student) return [];
  return getCourseRecordsByStudent(student.id);
}

// ── Course records ────────────────────────────────────────────────────────

function findSimilarCourseRecord(studentId, companyId, courseData) {
  return db.prepare(`
    SELECT * FROM course_records
    WHERE student_id = @student_id
      AND (company_id = @company_id OR (company_id IS NULL AND @company_id IS NULL))
      AND course_type = @course_type
      AND workload = @workload
      AND course_date = @course_date
  `).get({
    student_id: studentId,
    company_id: companyId ?? null,
    course_type: courseData.course_type,
    workload: courseData.workload,
    course_date: courseData.course_date,
  }) || null;
}

function createCourseRecord(studentId, companyId, courseData, contents, certificateFile, options) {
  const opts = options || {};

  if (!opts.force) {
    const duplicate = findSimilarCourseRecord(studentId, companyId, courseData);
    if (duplicate) {
      return { duplicate: true, record: duplicate };
    }
  }

  const info = db.prepare(`
    INSERT INTO course_records
      (student_id, company_id, course_type, workload, course_date, city, state,
       validity_months, certificate_file, template_id, created_at)
    VALUES
      (@student_id, @company_id, @course_type, @workload, @course_date, @city, @state,
       @validity_months, @certificate_file, @template_id, @created_at)
  `).run({
    student_id: studentId,
    company_id: companyId ?? null,
    course_type: courseData.course_type,
    workload: courseData.workload,
    course_date: courseData.course_date,
    city: courseData.city,
    state: courseData.state,
    validity_months: courseData.validity_months,
    certificate_file: certificateFile ?? null,
    template_id: courseData.template_id ?? null,
    created_at: nowIso(),
  });

  const courseRecordId = info.lastInsertRowid;

  if (Array.isArray(contents) && contents.length > 0) {
    const insertContent = db.prepare(
      'INSERT INTO course_contents (course_record_id, content_name) VALUES (?, ?)'
    );
    for (const contentName of contents) {
      insertContent.run(courseRecordId, contentName);
    }
  }

  return { duplicate: false, record: getCourseRecordById(courseRecordId) };
}

function getCourseRecordById(id) {
  return db.prepare('SELECT * FROM course_records WHERE id = ?').get(id) || null;
}

function getCourseRecords() {
  return db.prepare('SELECT * FROM course_records ORDER BY created_at DESC').all();
}

function getCourseRecordsByStudent(studentId) {
  return db.prepare(`
    SELECT course_records.*, companies.name AS company_name
    FROM course_records
    LEFT JOIN companies ON companies.id = course_records.company_id
    WHERE course_records.student_id = ?
    ORDER BY course_records.course_date DESC
  `).all(studentId);
}

// ── Formação / Reciclagem suggestion ──────────────────────────────────────

function hasFormation(cpf) {
  const student = getStudentByCpf(cpf);
  if (!student) return false;
  const row = db.prepare(`
    SELECT COUNT(*) AS count FROM course_records
    WHERE student_id = ? AND course_type = 'Formação'
  `).get(student.id);
  return row.count > 0;
}

function suggestCourseType(cpf) {
  const student = getStudentByCpf(cpf);
  if (!student) return 'Formação';
  return hasFormation(cpf) ? 'Reciclagem' : 'Formação';
}

// ── Dashboard ──────────────────────────────────────────────────────────────

function getDashboardStats() {
  const totalStudents = db.prepare('SELECT COUNT(*) AS c FROM students').get().c;
  const totalCompanies = db.prepare('SELECT COUNT(*) AS c FROM companies').get().c;
  const totalCertificates = db.prepare(
    "SELECT COUNT(*) AS c FROM course_records WHERE certificate_file IS NOT NULL"
  ).get().c;
  const totalCourses = db.prepare('SELECT COUNT(*) AS c FROM course_records').get().c;
  const studentsWithFormation = db.prepare(`
    SELECT COUNT(DISTINCT student_id) AS c FROM course_records WHERE course_type = 'Formação'
  `).get().c;
  const studentsWithReciclagem = db.prepare(`
    SELECT COUNT(DISTINCT student_id) AS c FROM course_records WHERE course_type = 'Reciclagem'
  `).get().c;
  const totalWorkloadHours = db.prepare(
    'SELECT COALESCE(SUM(workload), 0) AS s FROM course_records'
  ).get().s;

  return {
    totalStudents,
    totalCompanies,
    totalCertificates,
    studentsWithFormation,
    studentsWithReciclagem,
    totalWorkloadHours,
    totalCourses,
  };
}

// ── Charts ────────────────────────────────────────────────────────────────────

function getMonthlyStats() {
  return db.prepare(`
    SELECT substr(course_date, 1, 7) AS month, COUNT(*) AS count
    FROM course_records
    WHERE course_date IS NOT NULL AND course_date != ''
    GROUP BY month
    ORDER BY month ASC
  `).all();
}

function getTopCompanies() {
  return db.prepare(`
    SELECT
      COALESCE(c.name, 'Sem empresa') AS company_name,
      COUNT(*) AS total
    FROM course_records cr
    LEFT JOIN companies c ON c.id = cr.company_id
    GROUP BY cr.company_id
    ORDER BY total DESC
    LIMIT 7
  `).all();
}

// ── Backup / restore ───────────────────────────────────────────────────────

function backupDatabase(destinationPath) {
  db.pragma('wal_checkpoint(FULL)');
  fs.copyFileSync(getDbPath(), destinationPath);
  return destinationPath;
}

function restoreDatabase(sourcePath) {
  if (db) {
    db.close();
    db = null;
  }
  fs.copyFileSync(sourcePath, getDbPath());
  return initDb();
}

module.exports = {
  initDb,
  getDbPath,
  createCompany,
  updateCompany,
  deleteCompany,
  getCompanies,
  getCompanyById,
  createOrUpdateStudent,
  getStudentByCpf,
  getStudents,
  getStudentHistory,
  createCourseRecord,
  getCourseRecords,
  getCourseRecordsByStudent,
  hasFormation,
  suggestCourseType,
  getDashboardStats,
  getMonthlyStats,
  getTopCompanies,
  backupDatabase,
  restoreDatabase,
  getSetting,
  setSetting,
};
