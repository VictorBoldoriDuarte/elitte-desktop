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

  // ── Extinguisher tables (migration-safe) ──
  const hasExtTable = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='fire_extinguishers'"
  ).get();

  if (!hasExtTable) {
    db.exec(`
      CREATE TABLE fire_extinguishers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER NOT NULL,
        internal_number TEXT NOT NULL,
        serial_number TEXT NOT NULL,
        extinguisher_type TEXT NOT NULL,
        capacity TEXT,
        location TEXT,
        last_recharge_date TEXT,
        expiration_date TEXT NOT NULL,
        next_inspection_date TEXT,
        hydrostatic_test_date TEXT,
        manufacture_date TEXT,
        manufacturer TEXT,
        inmetro_seal TEXT,
        seal_number TEXT,
        operational_status TEXT DEFAULT 'normal',
        fire_class TEXT,
        environment_type TEXT,
        responsible_tech TEXT,
        notes TEXT,
        photo_path TEXT,
        qr_code TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (company_id) REFERENCES companies(id)
      );

      CREATE UNIQUE INDEX idx_ext_company_internal
        ON fire_extinguishers(company_id, internal_number);

      CREATE TABLE fire_extinguisher_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        extinguisher_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        description TEXT,
        old_status TEXT,
        new_status TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (extinguisher_id) REFERENCES fire_extinguishers(id) ON DELETE CASCADE
      );

      CREATE TABLE extinguisher_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER NOT NULL,
        document_type TEXT NOT NULL,
        file_path TEXT,
        status_summary TEXT,
        issued_at TEXT NOT NULL,
        FOREIGN KEY (company_id) REFERENCES companies(id)
      );
    `);
  }

  // ── Signatories table ──
  const hasSigTable = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='signatories'"
  ).get();

  if (!hasSigTable) {
    db.exec(`
      CREATE TABLE signatories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'instrutor',
        registration TEXT,
        cpf TEXT,
        srte TEXT,
        phone TEXT,
        email TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    // Seed with existing hardcoded instructors
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO signatories (name, role, category, registration, cpf, srte, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run('MÁRCIO DE S. FIGUEIREDO', 'TÉC. SEG. DO TRABALHO', 'tecnico', 'REG. CBMS - 31/021040/2026', '799.762.391-49', 'SRTÊ 0011376/MS', now, now);

    db.prepare(`
      INSERT INTO signatories (name, role, category, registration, cpf, srte, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run('ELIZA LÚCIA BOLDORI', 'TÉC. SEG. DO TRABALHO', 'tecnico', 'REG. CBMS - 31/021032/2026', '609.303.141-15', 'SRTÊ 0011374/MS', now, now);
  }

  // Migrate extinguisher_documents table
  const docCols = db.prepare("PRAGMA table_info(extinguisher_documents)").all().map(c => c.name);
  if (!docCols.includes('title'))
    db.exec("ALTER TABLE extinguisher_documents ADD COLUMN title TEXT");
  if (!docCols.includes('signatory_ids'))
    db.exec("ALTER TABLE extinguisher_documents ADD COLUMN signatory_ids TEXT");
  if (!docCols.includes('ext_count'))
    db.exec("ALTER TABLE extinguisher_documents ADD COLUMN ext_count INTEGER DEFAULT 0");
  if (!docCols.includes('company_name'))
    db.exec("ALTER TABLE extinguisher_documents ADD COLUMN company_name TEXT");
  if (!docCols.includes('notes'))
    db.exec("ALTER TABLE extinguisher_documents ADD COLUMN notes TEXT");

  // Add columns to companies table if missing
  const compCols = db.prepare("PRAGMA table_info(companies)").all().map(c => c.name);
  if (!compCols.includes('client_type'))
    db.exec("ALTER TABLE companies ADD COLUMN client_type TEXT");
  if (!compCols.includes('address'))
    db.exec("ALTER TABLE companies ADD COLUMN address TEXT");
  if (!compCols.includes('notes'))
    db.exec("ALTER TABLE companies ADD COLUMN notes TEXT");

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
    INSERT INTO companies (name, cnpj, responsible_name, phone, email, city, state, client_type, address, notes, created_at)
    VALUES (@name, @cnpj, @responsible_name, @phone, @email, @city, @state, @client_type, @address, @notes, @created_at)
  `);
  const info = stmt.run({
    name: data.name,
    cnpj: data.cnpj ?? null,
    responsible_name: data.responsible_name ?? null,
    phone: data.phone ?? null,
    email: data.email ?? null,
    city: data.city ?? null,
    state: data.state ?? null,
    client_type: data.client_type ?? null,
    address: data.address ?? null,
    notes: data.notes ?? null,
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
        phone = @phone, email = @email, city = @city, state = @state,
        client_type = @client_type, address = @address, notes = @notes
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
    client_type: merged.client_type ?? null,
    address: merged.address ?? null,
    notes: merged.notes ?? null,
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

// ── Fire Extinguishers ────────────────────────────────────────────────────

function getExtinguishers() {
  return db.prepare(`
    SELECT e.*, c.name AS company_name
    FROM fire_extinguishers e
    LEFT JOIN companies c ON c.id = e.company_id
    ORDER BY c.name COLLATE NOCASE, e.internal_number
  `).all();
}

function getExtinguishersByCompany(companyId) {
  return db.prepare(`
    SELECT e.*, c.name AS company_name
    FROM fire_extinguishers e
    LEFT JOIN companies c ON c.id = e.company_id
    WHERE e.company_id = ?
    ORDER BY e.internal_number
  `).all(companyId);
}

function getExtinguisherById(id) {
  return db.prepare(`
    SELECT e.*, c.name AS company_name
    FROM fire_extinguishers e
    LEFT JOIN companies c ON c.id = e.company_id
    WHERE e.id = ?
  `).get(id) || null;
}

function createExtinguisher(data) {
  const now = nowIso();
  const info = db.prepare(`
    INSERT INTO fire_extinguishers
      (company_id, internal_number, serial_number, extinguisher_type, capacity,
       location, last_recharge_date, expiration_date, next_inspection_date,
       hydrostatic_test_date, manufacture_date, manufacturer, inmetro_seal,
       seal_number, operational_status, fire_class, environment_type,
       responsible_tech, notes, photo_path, qr_code, created_at, updated_at)
    VALUES
      (@company_id, @internal_number, @serial_number, @extinguisher_type, @capacity,
       @location, @last_recharge_date, @expiration_date, @next_inspection_date,
       @hydrostatic_test_date, @manufacture_date, @manufacturer, @inmetro_seal,
       @seal_number, @operational_status, @fire_class, @environment_type,
       @responsible_tech, @notes, @photo_path, @qr_code, @created_at, @updated_at)
  `).run({
    company_id: data.company_id,
    internal_number: data.internal_number,
    serial_number: data.serial_number,
    extinguisher_type: data.extinguisher_type,
    capacity: data.capacity ?? null,
    location: data.location ?? null,
    last_recharge_date: data.last_recharge_date ?? null,
    expiration_date: data.expiration_date,
    next_inspection_date: data.next_inspection_date ?? null,
    hydrostatic_test_date: data.hydrostatic_test_date ?? null,
    manufacture_date: data.manufacture_date ?? null,
    manufacturer: data.manufacturer ?? null,
    inmetro_seal: data.inmetro_seal ?? null,
    seal_number: data.seal_number ?? null,
    operational_status: data.operational_status ?? 'normal',
    fire_class: data.fire_class ?? null,
    environment_type: data.environment_type ?? null,
    responsible_tech: data.responsible_tech ?? null,
    notes: data.notes ?? null,
    photo_path: data.photo_path ?? null,
    qr_code: data.qr_code ?? null,
    created_at: now,
    updated_at: now,
  });

  const ext = getExtinguisherById(info.lastInsertRowid);
  createExtHistory(ext.id, 'cadastro', null, ext.operational_status, 'Extintor cadastrado no sistema');
  return ext;
}

function updateExtinguisher(id, data) {
  const current = getExtinguisherById(id);
  if (!current) return null;

  const merged = { ...current, ...data, updated_at: nowIso() };
  db.prepare(`
    UPDATE fire_extinguishers SET
      company_id=@company_id, internal_number=@internal_number,
      serial_number=@serial_number, extinguisher_type=@extinguisher_type,
      capacity=@capacity, location=@location,
      last_recharge_date=@last_recharge_date, expiration_date=@expiration_date,
      next_inspection_date=@next_inspection_date,
      hydrostatic_test_date=@hydrostatic_test_date, manufacture_date=@manufacture_date,
      manufacturer=@manufacturer, inmetro_seal=@inmetro_seal,
      seal_number=@seal_number, operational_status=@operational_status,
      fire_class=@fire_class, environment_type=@environment_type,
      responsible_tech=@responsible_tech, notes=@notes,
      photo_path=@photo_path, qr_code=@qr_code, updated_at=@updated_at
    WHERE id=@id
  `).run({ id, ...merged });

  if (data.operational_status && data.operational_status !== current.operational_status) {
    createExtHistory(id, 'alteracao_status', current.operational_status, data.operational_status, 'Status alterado');
  } else if (data.last_recharge_date && data.last_recharge_date !== current.last_recharge_date) {
    createExtHistory(id, 'recarga', current.operational_status, merged.operational_status, 'Recarga registrada');
  } else {
    createExtHistory(id, 'edicao', null, null, 'Dados atualizados');
  }

  return getExtinguisherById(id);
}

function deleteExtinguisher(id) {
  db.prepare('DELETE FROM fire_extinguisher_history WHERE extinguisher_id = ?').run(id);
  db.prepare('DELETE FROM fire_extinguishers WHERE id = ?').run(id);
  return true;
}

function getNextInternalNumber(companyId) {
  const row = db.prepare(`
    SELECT MAX(CAST(internal_number AS INTEGER)) AS maxN
    FROM fire_extinguishers WHERE company_id = ?
  `).get(companyId);
  return String((row?.maxN || 0) + 1).padStart(3, '0');
}

function getExtinguisherStats() {
  const all = db.prepare('SELECT expiration_date, operational_status FROM fire_extinguishers').all();
  const today = new Date();
  let total = 0, valid = 0, expiring = 0, urgent = 0, expired = 0, maintenance = 0;
  const problemStatuses = ['usado','descarregado','sem_pressao','lacre_rompido','danificado','ausente','necessita_manutencao'];

  for (const e of all) {
    total++;
    if (problemStatuses.includes(e.operational_status)) { maintenance++; continue; }
    if (!e.expiration_date) { maintenance++; continue; }
    const exp = new Date(e.expiration_date + 'T12:00');
    const days = Math.ceil((exp.getTime() - today.getTime()) / 86400000);
    if (days < 0) expired++;
    else if (days <= 30) urgent++;
    else if (days <= 60) expiring++;
    else valid++;
  }
  return { total, valid, expiring, urgent, expired, maintenance };
}

// ── Extinguisher History ─────────────────────────────────────────────────

function createExtHistory(extinguisherId, action, oldStatus, newStatus, description) {
  db.prepare(`
    INSERT INTO fire_extinguisher_history (extinguisher_id, action, description, old_status, new_status, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(extinguisherId, action, description ?? null, oldStatus ?? null, newStatus ?? null, nowIso());
}

function getExtHistory(extinguisherId) {
  return db.prepare(`
    SELECT * FROM fire_extinguisher_history
    WHERE extinguisher_id = ? ORDER BY created_at DESC
  `).all(extinguisherId);
}

// ── Extinguisher Documents / Certificates ────────────────────────────────

function getExtDocuments() {
  return db.prepare(`
    SELECT d.*, c.name AS company_display
    FROM extinguisher_documents d
    LEFT JOIN companies c ON c.id = d.company_id
    ORDER BY d.issued_at DESC
  `).all();
}

function getExtDocumentsByCompany(companyId) {
  return db.prepare(`
    SELECT d.*, c.name AS company_display
    FROM extinguisher_documents d
    LEFT JOIN companies c ON c.id = d.company_id
    WHERE d.company_id = ?
    ORDER BY d.issued_at DESC
  `).all(companyId);
}

function createExtDocument(data) {
  const info = db.prepare(`
    INSERT INTO extinguisher_documents (company_id, document_type, title, status_summary, signatory_ids, ext_count, company_name, notes, issued_at)
    VALUES (@company_id, @document_type, @title, @status_summary, @signatory_ids, @ext_count, @company_name, @notes, @issued_at)
  `).run({
    company_id: data.company_id,
    document_type: data.document_type ?? 'certificado',
    title: data.title ?? null,
    status_summary: data.status_summary ?? null,
    signatory_ids: data.signatory_ids ?? null,
    ext_count: data.ext_count ?? 0,
    company_name: data.company_name ?? null,
    notes: data.notes ?? null,
    issued_at: data.issued_at ?? nowIso(),
  });
  return db.prepare('SELECT * FROM extinguisher_documents WHERE id = ?').get(info.lastInsertRowid);
}

function updateExtDocument(id, data) {
  const current = db.prepare('SELECT * FROM extinguisher_documents WHERE id = ?').get(id);
  if (!current) return null;
  const merged = { ...current, ...data };
  db.prepare(`
    UPDATE extinguisher_documents SET
      title=@title, status_summary=@status_summary, signatory_ids=@signatory_ids,
      ext_count=@ext_count, notes=@notes
    WHERE id=@id
  `).run({ id, title: merged.title, status_summary: merged.status_summary, signatory_ids: merged.signatory_ids, ext_count: merged.ext_count, notes: merged.notes });
  return db.prepare('SELECT * FROM extinguisher_documents WHERE id = ?').get(id);
}

function deleteExtDocument(id) {
  db.prepare('DELETE FROM extinguisher_documents WHERE id = ?').run(id);
  return true;
}

// ── Signatories ──────────────────────────────────────────────────────────

function getSignatories(activeOnly) {
  if (activeOnly) return db.prepare('SELECT * FROM signatories WHERE active = 1 ORDER BY category, name COLLATE NOCASE').all();
  return db.prepare('SELECT * FROM signatories ORDER BY category, name COLLATE NOCASE').all();
}

function getSignatoryById(id) {
  return db.prepare('SELECT * FROM signatories WHERE id = ?').get(id) || null;
}

function createSignatory(data) {
  const now = nowIso();
  const info = db.prepare(`
    INSERT INTO signatories (name, role, category, registration, cpf, srte, phone, email, active, notes, created_at, updated_at)
    VALUES (@name, @role, @category, @registration, @cpf, @srte, @phone, @email, @active, @notes, @created_at, @updated_at)
  `).run({
    name: data.name,
    role: data.role,
    category: data.category ?? 'instrutor',
    registration: data.registration ?? null,
    cpf: data.cpf ?? null,
    srte: data.srte ?? null,
    phone: data.phone ?? null,
    email: data.email ?? null,
    active: data.active !== undefined ? (data.active ? 1 : 0) : 1,
    notes: data.notes ?? null,
    created_at: now,
    updated_at: now,
  });
  return getSignatoryById(info.lastInsertRowid);
}

function updateSignatory(id, data) {
  const current = getSignatoryById(id);
  if (!current) return null;
  const merged = { ...current, ...data, updated_at: nowIso() };
  if (merged.active !== undefined) merged.active = merged.active ? 1 : 0;
  db.prepare(`
    UPDATE signatories SET
      name=@name, role=@role, category=@category, registration=@registration,
      cpf=@cpf, srte=@srte, phone=@phone, email=@email, active=@active,
      notes=@notes, updated_at=@updated_at
    WHERE id=@id
  `).run({ id, ...merged });
  return getSignatoryById(id);
}

function deleteSignatory(id) {
  db.prepare('DELETE FROM signatories WHERE id = ?').run(id);
  return true;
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
  getExtinguishers,
  getExtinguishersByCompany,
  getExtinguisherById,
  createExtinguisher,
  updateExtinguisher,
  deleteExtinguisher,
  getNextInternalNumber,
  getExtinguisherStats,
  createExtHistory,
  getExtHistory,
  getExtDocuments,
  getExtDocumentsByCompany,
  createExtDocument,
  updateExtDocument,
  deleteExtDocument,
  getSignatories,
  getSignatoryById,
  createSignatory,
  updateSignatory,
  deleteSignatory,
};
