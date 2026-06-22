import { Student } from '../types/student';
import { CourseData } from '../types/course';
import { DEFAULT_CONTENTS } from '../data/contents';

function contentNamesFor(courseData: CourseData): string[] {
  const items = courseData.contents.length > 0
    ? DEFAULT_CONTENTS.filter((c) => courseData.contents.includes(c.id))
    : DEFAULT_CONTENTS;
  return items.map((c) => c.label);
}

export async function persistCourseRecord(
  student: Student,
  courseData: CourseData,
  certificateFile: string | null
): Promise<void> {
  if (!window.electronAPI) return; // sem persistência local fora do app desktop

  const dbStudent = await window.electronAPI.db.createOrUpdateStudent({
    full_name: student.name,
    cpf: student.cpf,
  });

  const courseRecordInput = {
    course_type: student.courseType,
    workload: Number(courseData.workload) || 0,
    course_date: courseData.date,
    city: courseData.city,
    state: courseData.state,
    validity_months: Number(courseData.validityMonths) || 0,
    template_id: courseData.templateId,
  };

  const contents = contentNamesFor(courseData);
  const companyId = student.companyId ?? null;

  const result = await window.electronAPI.db.createCourseRecord(
    dbStudent.id, companyId, courseRecordInput, contents, certificateFile
  );

  if (result.duplicate) {
    const confirmed = window.confirm(
      'Já existe um registro semelhante para este aluno. Deseja registrar novamente?'
    );
    if (confirmed) {
      await window.electronAPI.db.createCourseRecord(
        dbStudent.id, companyId, courseRecordInput, contents, certificateFile, { force: true }
      );
    }
  }
}
