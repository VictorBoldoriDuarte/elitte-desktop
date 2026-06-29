const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,

  savePDF: (data, defaultName) =>
    ipcRenderer.invoke('save-pdf', { data, defaultName }),

  saveZIP: (data, defaultName) =>
    ipcRenderer.invoke('save-zip', { data, defaultName }),

  importFile: () =>
    ipcRenderer.invoke('import-file'),

  openFolder: (folderPath) =>
    ipcRenderer.invoke('open-folder', folderPath),

  db: {
    getCompanies: () => ipcRenderer.invoke('db:get-companies'),
    getCompanyById: (companyId) => ipcRenderer.invoke('db:get-company-by-id', companyId),
    createCompany: (data) => ipcRenderer.invoke('db:create-company', data),
    updateCompany: (companyId, data) => ipcRenderer.invoke('db:update-company', { companyId, data }),
    deleteCompany: (companyId) => ipcRenderer.invoke('db:delete-company', companyId),

    getStudents: () => ipcRenderer.invoke('db:get-students'),
    getStudentByCpf: (cpf) => ipcRenderer.invoke('db:get-student-by-cpf', cpf),
    createOrUpdateStudent: (data) => ipcRenderer.invoke('db:create-or-update-student', data),
    getStudentHistory: (cpf) => ipcRenderer.invoke('db:get-student-history', cpf),

    createCourseRecord: (studentId, companyId, courseData, contents, certificateFile, options) =>
      ipcRenderer.invoke('db:create-course-record', { studentId, companyId, courseData, contents, certificateFile, options }),
    getCourseRecords: () => ipcRenderer.invoke('db:get-course-records'),
    getCourseRecordsByStudent: (studentId) => ipcRenderer.invoke('db:get-course-records-by-student', studentId),

    hasFormation: (cpf) => ipcRenderer.invoke('db:has-formation', cpf),
    suggestCourseType: (cpf) => ipcRenderer.invoke('db:suggest-course-type', cpf),
    getDashboardStats:  () => ipcRenderer.invoke('db:get-dashboard-stats'),
    getMonthlyStats:    () => ipcRenderer.invoke('db:get-monthly-stats'),
    getTopCompanies:    () => ipcRenderer.invoke('db:get-top-companies'),

    // Extinguisher Documents
    getExtDocuments: () => ipcRenderer.invoke('db:get-ext-documents'),
    getExtDocumentsByCompany: (companyId) => ipcRenderer.invoke('db:get-ext-documents-by-company', companyId),
    createExtDocument: (data) => ipcRenderer.invoke('db:create-ext-document', data),
    updateExtDocument: (id, data) => ipcRenderer.invoke('db:update-ext-document', { id, data }),
    deleteExtDocument: (id) => ipcRenderer.invoke('db:delete-ext-document', id),

    // Signatories
    getSignatories: (activeOnly) => ipcRenderer.invoke('db:get-signatories', activeOnly),
    getSignatoryById: (id) => ipcRenderer.invoke('db:get-signatory-by-id', id),
    createSignatory: (data) => ipcRenderer.invoke('db:create-signatory', data),
    updateSignatory: (id, data) => ipcRenderer.invoke('db:update-signatory', { id, data }),
    deleteSignatory: (id) => ipcRenderer.invoke('db:delete-signatory', id),

    // Extinguishers
    getExtinguishers: () => ipcRenderer.invoke('db:get-extinguishers'),
    getExtinguishersByCompany: (companyId) => ipcRenderer.invoke('db:get-extinguishers-by-company', companyId),
    getExtinguisherById: (id) => ipcRenderer.invoke('db:get-extinguisher-by-id', id),
    createExtinguisher: (data) => ipcRenderer.invoke('db:create-extinguisher', data),
    updateExtinguisher: (id, data) => ipcRenderer.invoke('db:update-extinguisher', { id, data }),
    deleteExtinguisher: (id) => ipcRenderer.invoke('db:delete-extinguisher', id),
    getNextInternalNumber: (companyId) => ipcRenderer.invoke('db:get-next-internal-number', companyId),
    getExtinguisherStats: () => ipcRenderer.invoke('db:get-extinguisher-stats'),
    getExtHistory: (extId) => ipcRenderer.invoke('db:get-ext-history', extId),
    createExtHistory: (extId, action, oldStatus, newStatus, description) =>
      ipcRenderer.invoke('db:create-ext-history', { extId, action, oldStatus, newStatus, description }),

    backup: () => ipcRenderer.invoke('db:backup'),
    restore: () => ipcRenderer.invoke('db:restore'),
    seedTestData: (force) => ipcRenderer.invoke('db:seed-test-data', { force }),
  },

  tour: {
    getCompleted:  ()        => ipcRenderer.invoke('tour:get-completed'),
    setCompleted:  (value)   => ipcRenderer.invoke('tour:set-completed', { value, completedAt: new Date().toISOString() }),
    reset:         ()        => ipcRenderer.invoke('tour:reset'),
  },

  getAppInfo: () => ipcRenderer.invoke('app:get-info'),
  getBackupEmail: () => ipcRenderer.invoke('backup:get-email'),
  setBackupEmail: (email) => ipcRenderer.invoke('backup:set-email', email),
  sendBackupNow: (email) => ipcRenderer.invoke('backup:send-now', email),
  checkUpdate: () => ipcRenderer.invoke('app:check-update'),
  openUrl: (url) => ipcRenderer.invoke('app:open-url', url),

  window: {
    minimize:          () => ipcRenderer.invoke('win:minimize'),
    toggleMaximize:    () => ipcRenderer.invoke('win:toggle-maximize'),
    close:             () => ipcRenderer.invoke('win:close'),
    isMaximized:       () => ipcRenderer.invoke('win:is-maximized'),
    onMaximizedChange: (cb) => ipcRenderer.on('win:maximized-change', (_e, val) => cb(val)),
  },
});
