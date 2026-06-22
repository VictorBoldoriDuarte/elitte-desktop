export interface CourseData {
  city: string;
  state: string;
  date: string;
  workload: string;
  contents: string[];
  instructors: string[];
  validityMonths: string;
  legalText: string;
  templateId: string;
}

export const DEFAULT_LEGAL_TEXT =
  'em conformidade com a NT-17 da Lei 4.335/2013 e demais normas regulamentadoras aplicáveis.';

export const INITIAL_COURSE_DATA: CourseData = {
  city: '',
  state: 'MS',
  date: '',
  workload: '',
  contents: [],
  instructors: [],
  validityMonths: '12',
  legalText: DEFAULT_LEGAL_TEXT,
  templateId: 'modelo-oficial',
};
