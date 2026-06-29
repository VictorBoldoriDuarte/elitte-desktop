const { app, BrowserWindow, ipcMain, dialog, shell, Menu, net } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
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
  // Backup on close
  try {
    runAutoBackup();
    const emailBackup = db.getSetting('backup.email');
    if (emailBackup) {
      sendBackupByEmail(emailBackup);
    }
  } catch (err) {
    console.error('[close-backup] failed:', err);
  }
  if (process.platform !== 'darwin') app.quit();
});

function sendBackupByEmail(email) {
  try {
    const dbPath = db.getDbPath();
    const backupDir = path.join(path.dirname(dbPath), 'backups');
    const files = fs.readdirSync(backupDir)
      .filter(f => f.startsWith('elitte_backup_') && f.endsWith('.db'))
      .sort();
    if (files.length === 0) return;

    const latestBackup = path.join(backupDir, files[files.length - 1]);
    const today = new Date().toISOString().slice(0, 10);
    const subject = encodeURIComponent(`Backup Elitte Extintores - ${today}`);
    const body = encodeURIComponent(`Backup automático do sistema Elitte Extintores.\nData: ${today}\nArquivo: ${files[files.length - 1]}`);

    // Copy backup to a temp location with friendly name
    const tempBackup = path.join(require('os').tmpdir(), `elitte_backup_${today}.db`);
    fs.copyFileSync(latestBackup, tempBackup);

    // Open default email client with attachment
    shell.openExternal(`mailto:${email}?subject=${subject}&body=${body}`);

    console.log(`[backup-email] Email client opened for ${email}`);
  } catch (err) {
    console.error('[backup-email] failed:', err);
  }
}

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

// ── Fire Extinguishers ───────────────────────────────────────────────────────
ipcMain.handle('db:get-extinguishers', () => db.getExtinguishers());
ipcMain.handle('db:get-extinguishers-by-company', (_e, companyId) => db.getExtinguishersByCompany(companyId));
ipcMain.handle('db:get-extinguisher-by-id', (_e, id) => db.getExtinguisherById(id));
ipcMain.handle('db:create-extinguisher', (_e, data) => db.createExtinguisher(data));
ipcMain.handle('db:update-extinguisher', (_e, { id, data }) => db.updateExtinguisher(id, data));
ipcMain.handle('db:delete-extinguisher', (_e, id) => db.deleteExtinguisher(id));
ipcMain.handle('db:get-next-internal-number', (_e, companyId) => db.getNextInternalNumber(companyId));
ipcMain.handle('db:get-extinguisher-stats', () => db.getExtinguisherStats());
ipcMain.handle('db:get-ext-history', (_e, extId) => db.getExtHistory(extId));
ipcMain.handle('db:create-ext-history', (_e, { extId, action, oldStatus, newStatus, description }) =>
  db.createExtHistory(extId, action, oldStatus, newStatus, description));

// ── Backup settings ─────────────────────────────────────────────────────────
ipcMain.handle('backup:get-email', () => db.getSetting('backup.email') || '');
ipcMain.handle('backup:set-email', (_e, email) => {
  db.setSetting('backup.email', email || '');
  return true;
});
ipcMain.handle('backup:send-now', (_e, email) => {
  try {
    runAutoBackup();
    sendBackupByEmail(email || db.getSetting('backup.email'));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

// ── App info ────────────────────────────────────────────────────────────────
ipcMain.handle('app:get-info', () => {
  const pkg = require('../package.json');
  return {
    version: pkg.version,
    name: pkg.name,
    productName: pkg.build?.productName || 'Elitte Certificados',
    electron: process.versions.electron,
    node: process.versions.node,
    chrome: process.versions.chrome,
    platform: process.platform,
    arch: process.arch,
    buildDate: '__BUILD_DATE__',
  };
});

// ── Update checker ──────────────────────────────────────────────────────────
ipcMain.handle('app:check-update', async () => {
  const pkg = require('../package.json');
  const currentVersion = pkg.version;
  const repo = pkg.build?.publish?.repo || pkg.repository?.url?.replace(/.*github\.com\//, '').replace('.git', '') || null;
  const owner = pkg.build?.publish?.owner || null;

  if (!owner || !repo) {
    return { hasUpdate: false, currentVersion, error: 'Repositório GitHub não configurado.' };
  }

  return new Promise((resolve) => {
    const options = {
      hostname: 'api.github.com',
      path: `/repos/${owner}/${repo}/releases/latest`,
      method: 'GET',
      headers: { 'User-Agent': 'ElitteApp', Accept: 'application/vnd.github.v3+json' },
      timeout: 10000,
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) {
            resolve({ hasUpdate: false, currentVersion, error: `GitHub retornou status ${res.statusCode}` });
            return;
          }
          const release = JSON.parse(data);
          const latestVersion = (release.tag_name || '').replace(/^v/, '');
          const hasUpdate = compareVersions(latestVersion, currentVersion) > 0;
          const downloadUrl = release.assets?.[0]?.browser_download_url || release.html_url || '';
          resolve({
            hasUpdate,
            currentVersion,
            latestVersion,
            downloadUrl,
            releaseNotes: release.body || '',
            releaseName: release.name || '',
            publishedAt: release.published_at || '',
          });
        } catch (err) {
          resolve({ hasUpdate: false, currentVersion, error: 'Erro ao processar resposta.' });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ hasUpdate: false, currentVersion, error: 'Sem conexão com a internet.' });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ hasUpdate: false, currentVersion, error: 'Tempo de conexão esgotado.' });
    });

    req.end();
  });
});

ipcMain.handle('app:open-url', (_e, url) => {
  if (url && typeof url === 'string') shell.openExternal(url);
});

function compareVersions(a, b) {
  if (!a || !b) return 0;
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

// ── Extinguisher Documents ──────────────────────────────────────────────────
ipcMain.handle('db:get-ext-documents', () => db.getExtDocuments());
ipcMain.handle('db:get-ext-documents-by-company', (_e, companyId) => db.getExtDocumentsByCompany(companyId));
ipcMain.handle('db:create-ext-document', (_e, data) => db.createExtDocument(data));
ipcMain.handle('db:update-ext-document', (_e, { id, data }) => db.updateExtDocument(id, data));
ipcMain.handle('db:delete-ext-document', (_e, id) => db.deleteExtDocument(id));

// ── Signatories ─────────────────────────────────────────────────────────────
ipcMain.handle('db:get-signatories', (_e, activeOnly) => db.getSignatories(activeOnly));
ipcMain.handle('db:get-signatory-by-id', (_e, id) => db.getSignatoryById(id));
ipcMain.handle('db:create-signatory', (_e, data) => db.createSignatory(data));
ipcMain.handle('db:update-signatory', (_e, { id, data }) => db.updateSignatory(id, data));
ipcMain.handle('db:delete-signatory', (_e, id) => db.deleteSignatory(id));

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
