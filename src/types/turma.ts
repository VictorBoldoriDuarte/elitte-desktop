import { CourseData } from './course';
import { Student } from './student';

export interface Turma {
  id: string;
  companyId: number | null;
  companyName: string | null;
  courseData: CourseData;
  students: Student[];
  createdAt: string;
  updatedAt: string;
}
