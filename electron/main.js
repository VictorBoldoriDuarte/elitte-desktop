const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const db = require('./database');
const seed = require('./seed');

const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const iconPath = path.join(__dirname, '../assets/icon.png');
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 640,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Elitte Certificados',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    show: false,
    frame: false,
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  win.once('ready-to-show', () => win.show());
  setTimeout(() => { if (!win.isDestroyed() && !win.isVisible()) win.show(); }, 10000);

  win.on('maximize',   () => win.webContents.send('win:maximized-change', true));
  win.on('unmaximize', () => win.webContents.send('win:maximized-change', false));

  ipcMain.handle('win:minimize',        () => win.minimize());
  ipcMain.handle('win:toggle-maximize', () => { if (win.isMaximized()) win.unmaximize(); else win.maximize(); });
  ipcMain.handle('win:close',           () => win.close());
  ipcMain.handle('win:is-maximized',    () => win.isMaximized());
}

function runAutoBackup() {
  try {
    const dbPath = db.getDbPath();
    const backupDir = path.join(path.dirname(dbPath), 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

    const today = new Date().toISOString().slice(0, 10);
    const dest = path.join(backupDir, `elitte_backup_${today}.db`);

    // Only one backup per day
    if (!fs.existsSync(dest)) {
      db.backupDatabase(dest);
    }

    // Keep only the 10 most recent backups
    const files = fs.readdirSync(backupDir)
      .filter((f) => f.startsWith('elitte_backup_') && f.endsWith('.db'))
      .sort();
    while (files.length > 10) {
      fs.unlinkSync(path.join(backupDir, files.shift()));
    }
  } catch (err) {
    console.error('[auto-backup] failed:', err);
  }
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  db.initDb();
  runAutoBackup();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ── Save PDF ─────────────────────────────────────────────────────────────────
ipcMain.handle('save-pdf', async (_event, { data, defaultName }) => {
  const { filePath, canceled } = await dialog.showSaveDialog({
    title: 'Salvar Certificado PDF',
    defaultPath: defaultName,
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (canceled || !filePath) return null;
  fs.writeFileSync(filePath, Buffer.from(data));
  return filePath;
});

// ── Save ZIP ─────────────────────────────────────────────────────────────────
ipcMain.handle('save-zip', async (_event, { data, defaultName }) => {
  const { filePath, canceled } = await dialog.showSaveDialog({
    title: 'Salvar ZIP de Certificados',
    defaultPath: defaultName,
    filters: [{ name: 'ZIP', extensions: ['zip'] }],
  });
  if (canceled || !filePath) return null;
  fs.writeFileSync(filePath, Buffer.from(data));
  return filePath;
});

// ── Import Excel / CSV ────────────────────────────────────────────────────────
ipcMain.handle('import-file', async () => {
  const { filePaths, canceled } = await dialog.showOpenDialog({
    title: 'Importar Alunos (Excel ou CSV)',
    filters: [{ name: 'Planilhas', extensions: ['xlsx', 'xls', 'csv'] }],
    properties: ['openFile'],
  });
  if (canceled || filePaths.length === 0) return null;
  const buf = fs.readFileSync(filePaths[0]);
  return { data: Array.from(buf), name: path.basename(filePaths[0]) };
});

// ── Open folder in Explorer ───────────────────────────────────────────────────
ipcMain.handle('open-folder', async (_event, folderPath) => {
  shell.openPath(folderPath);
});

// ── Database (companies, students, course history, dashboard) ──────────────
ipcMain.handle('db:get-companies', () => db.getCompanies());
ipcMain.handle('db:get-company-by-id', (_e, companyId) => db.getCompanyById(companyId));
ipcMain.handle('db:create-company', (_e, data) => db.createCompany(data));
ipcMain.handle('db:update-company', (_e, { companyId, data }) => db.updateCompany(companyId, data));
ipcMain.handle('db:delete-company', (_e, companyId) => db.deleteCompany(companyId));

ipcMain.handle('db:get-students', () => db.getStudents());
ipcMain.handle('db:get-student-by-cpf', (_e, cpf) => db.getStudentByCpf(cpf));
ipcMain.handle('db:create-or-update-student', (_e, data) => db.createOrUpdateStudent(data));
ipcMain.handle('db:get-student-history', (_e, cpf) => db.getStudentHistory(cpf));

ipcMain.handle('db:create-course-record', (_e, { studentId, companyId, courseData, contents, certificateFile, options }) =>
  db.createCourseRecord(studentId, companyId, courseData, contents, certificateFile, options));
ipcMain.handle('db:get-course-records', () => db.getCourseRecords());
ipcMain.handle('db:get-course-records-by-student', (_e, studentId) => db.getCourseRecordsByStudent(studentId));

ipcMain.handle('db:has-formation', (_e, cpf) => db.hasFormation(cpf));
ipcMain.handle('db:suggest-course-type', (_e, cpf) => db.suggestCourseType(cpf));
ipcMain.handle('db:get-dashboard-stats', () => db.getDashboardStats());
ipcMain.handle('db:get-monthly-stats',   () => db.getMonthlyStats());
ipcMain.handle('db:get-top-companies',   () => db.getTopCompanies());

ipcMain.handle('db:backup', async () => {
  const { filePath, canceled } = await dialog.showSaveDialog({
    title: 'Exportar Backup do Banco de Dados',
    defaultPath: 'elitte_certificados_backup.db',
    filters: [{ name: 'SQLite DB', extensions: ['db'] }],
  });
  if (canceled || !filePath) return null;
  return db.backupDatabase(filePath);
});

ipcMain.handle('db:restore', async () => {
  const { filePaths, canceled } = await dialog.showOpenDialog({
    title: 'Restaurar Backup do Banco de Dados',
    filters: [{ name: 'SQLite DB', extensions: ['db'] }],
    properties: ['openFile'],
  });
  if (canceled || filePaths.length === 0) return null;
  db.restoreDatabase(filePaths[0]);
  return true;
});

// ── Tour state (persisted in SQLite app_settings) ────────────────────────────
ipcMain.handle('tour:get-completed', () => {
  return db.getSetting('tour.completed') === 'true';
});

ipcMain.handle('tour:set-completed', (_e, { value, completedAt }) => {
  db.setSetting('tour.completed', String(value));
  if (completedAt) db.setSetting('tour.completedAt', completedAt);
  return true;
});

ipcMain.handle('tour:reset', () => {
  db.setSetting('tour.completed', 'false');
  return true;
});

// ── Dev seed ──────────────────────────────────────────────────────────────────
ipcMain.handle('db:seed-test-data', (_e, { force } = {}) => {
  const dbInstance = db.initDb ? db : null;

  // Access the internal db via the module (initDb returns it, but we need
  // the raw better-sqlite3 instance — reuse via a special getter if available,
  // else re-open the same file).
  const Database = require('better-sqlite3');
  const rawDb = new Database(db.getDbPath());
  rawDb.pragma('journal_mode = WAL');
  rawDb.pragma('foreign_keys = ON');

  try {
    const existing = rawDb.prepare('SELECT COUNT(*) AS c FROM companies').get().c;
    if (existing > 0 && !force) {
      rawDb.close();
      return { skipped: true, message: `Banco já tem ${existing} empresa(s). Use force=true para recriar.` };
    }

    if (force) {
      rawDb.exec(
        'DELETE FROM course_contents; DELETE FROM course_records; DELETE FROM students; DELETE FROM companies;'
      );
    }

    const result = seed.seedDatabase(rawDb);
    const turmas = seed.buildTurmasData(result.companyIds, result.studentCpfs);

    rawDb.close();
    return {
      skipped: false,
      companies: result.companies,
      students: result.students,
      records: result.records,
      turmas,
      systemSettings: seed.SYSTEM_SETTINGS,
    };
  } catch (err) {
    rawDb.close();
    throw err;
  }
});
