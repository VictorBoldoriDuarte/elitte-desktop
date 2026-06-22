import { Company } from './company';

export interface DbCourseRecord {
  id: number;
  student_id: number;
  company_id: number | null;
  course_type: string;
  workload: number;
  course_date: string;
  city: string;
  state: string;
  validity_months: number;
  certificate_file: string | null;
  template_id: string | null;
  created_at: string;
  company_name?: string | null;
}

export interface DbStudent {
  id: number;
  full_name: string;
  cpf: string;
  phone: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalCompanies: number;
  totalCertificates: number;
  studentsWithFormation: number;
  studentsWithReciclagem: number;
  totalWorkloadHours: number;
  totalCourses: number;
}

export interface CreateCourseRecordInput {
  course_type: string;
  workload: number;
  course_date: string;
  city: string;
  state: string;
  validity_months: number;
  template_id?: string | null;
}

export interface CreateCourseRecordResult {
  duplicate: boolean;
  record: DbCourseRecord;
}

export interface ElectronDbAPI {
  getCompanies: () => Promise<Company[]>;
  getCompanyById: (companyId: number) => Promise<Company | null>;
  createCompany: (data: Partial<Company>) => Promise<Company>;
  updateCompany: (companyId: number, data: Partial<Company>) => Promise<Company | null>;
  deleteCompany: (companyId: number) => Promise<boolean>;

  getStudents: () => Promise<DbStudent[]>;
  getStudentByCpf: (cpf: string) => Promise<DbStudent | null>;
  createOrUpdateStudent: (data: { full_name: string; cpf: string; phone?: string; email?: string }) => Promise<DbStudent>;
  getStudentHistory: (cpf: string) => Promise<DbCourseRecord[]>;

  createCourseRecord: (
    studentId: number,
    companyId: number | null,
    courseData: CreateCourseRecordInput,
    contents: string[],
    certificateFile: string | null,
    options?: { force?: boolean }
  ) => Promise<CreateCourseRecordResult>;
  getCourseRecords: () => Promise<DbCourseRecord[]>;
  getCourseRecordsByStudent: (studentId: number) => Promise<DbCourseRecord[]>;

  hasFormation: (cpf: string) => Promise<boolean>;
  suggestCourseType: (cpf: string) => Promise<'Formação' | 'Reciclagem'>;
  getDashboardStats: () => Promise<DashboardStats>;
  getMonthlyStats: () => Promise<{ month: string; count: number }[]>;
  getTopCompanies: () => Promise<{ company_name: string; total: number }[]>;

  backup: () => Promise<string | null>;
  restore: () => Promise<boolean | null>;
  seedTestData: (force?: boolean) => Promise<{
    skipped: boolean;
    message?: string;
    companies?: number;
    students?: number;
    records?: number;
    turmas?: unknown[];
    systemSettings?: unknown;
  }>;
}

export interface ElectronTourAPI {
  getCompleted: () => Promise<boolean>;
  setCompleted:  (value: boolean) => Promise<boolean>;
  reset: () => Promise<boolean>;
}

export interface ElectronWindowAPI {
  minimize: () => Promise<void>;
  toggleMaximize: () => Promise<void>;
  close: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
  onMaximizedChange: (cb: (maximized: boolean) => void) => void;
}

export interface ElectronAPI {
  isElectron: boolean;
  tour: ElectronTourAPI;
  window: ElectronWindowAPI;
  savePDF: (data: number[], defaultName: string) => Promise<string | null>;
  saveZIP: (data: number[], defaultName: string) => Promise<string | null>;
  importFile: () => Promise<{ data: number[]; name: string } | null>;
  openFolder: (folderPath: string) => void;
  db: ElectronDbAPI;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
