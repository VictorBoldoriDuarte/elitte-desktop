import { Link } from 'react-router-dom';
import { CourseData } from '../types/course';
import CourseForm from '../components/CourseForm/CourseForm';
import { ChevronRight, Save } from 'lucide-react';

interface Props {
  courseData: CourseData;
  onChange: (partial: Partial<CourseData>) => void;
}

export default function CoursePage({ courseData, onChange }: Props) {
  const isValid = !!(courseData.city && courseData.date && courseData.workload);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">
            Preencha os dados que serão aplicados a todos os certificados.
          </p>
        </div>
        <Link
          to="/alunos"
          className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            isValid
              ? 'bg-elitte-red hover:bg-elitte-red-light text-white shadow shadow-elitte-red/20'
              : 'bg-white/5 text-gray-600 cursor-not-allowed'
          }`}
          onClick={(e) => { if (!isValid) e.preventDefault(); }}
        >
          <Save className="w-4 h-4" />
          Continuar para Alunos
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {!isValid && (
        <div className="px-4 py-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-yellow-400 text-sm">
          Preencha a cidade, a data do curso e a carga horária para continuar.
        </div>
      )}

      <CourseForm courseData={courseData} onChange={onChange} />
    </div>
  );
}
