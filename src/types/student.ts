export type CourseType = 'Formação' | 'Reciclagem';

export interface Student {
  id: string;
  name: string;
  cpf: string;
  courseType: CourseType;
  companyId?: number | null;
}
