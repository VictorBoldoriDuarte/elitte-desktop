import { CourseData } from '../../types/course';
import { Student } from '../../types/student';
import { Building2, Calendar, Clock, Users, Layers, CheckCircle } from 'lucide-react';

interface WizardData {
  companyId: number | null;
  companyName: string | null;
  courseData: CourseData;
  students: Student[];
}

interface Props { data: WizardData; }

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between py-2 border-b border-elitte-gold/10 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className="text-white text-sm font-medium text-right max-w-[60%]">{value || '—'}</span>
    </div>
  );
}

function fmtDate(iso: string): string {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

export default function StepRevisao({ data }: Props) {
  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h2 className="text-white text-lg font-bold mb-1">Revisão</h2>
        <p className="text-gray-500 text-sm">Confira os dados antes de criar a turma.</p>
      </div>

      {/* Empresa */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Building2 className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Empresa</h3>
        </div>
        <p className="text-white text-sm">{data.companyName || 'Sem empresa vinculada'}</p>
      </div>

      {/* Curso */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Dados do Curso</h3>
        </div>
        <Row label="Data" value={fmtDate(data.courseData.date)} />
        <Row label="Cidade" value={`${data.courseData.city || '—'}, ${data.courseData.state}`} />
        <Row label="Carga Horária" value={data.courseData.workload ? `${data.courseData.workload}h` : '—'} />
        <Row label="Validade" value={data.courseData.validityMonths ? `${data.courseData.validityMonths} meses` : '—'} />
        <Row label="Modelo" value={data.courseData.templateId} />
      </div>

      {/* Alunos */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">
            Alunos ({data.students.length})
          </h3>
        </div>
        {data.students.length === 0 ? (
          <p className="text-gray-600 text-sm">Nenhum aluno adicionado. Você pode adicionar depois.</p>
        ) : (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {data.students.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2 text-sm">
                <span className="text-gray-700 w-5 text-right text-xs">{i + 1}.</span>
                <span className="text-white">{s.name}</span>
                <span className="text-gray-600 text-xs">· {s.courseType}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 px-4 py-3 bg-elitte-red/10 border border-elitte-red/20 rounded-xl">
        <CheckCircle className="w-4 h-4 text-elitte-red flex-shrink-0" />
        <p className="text-white text-sm">
          Tudo certo! Clique em <strong>Criar Turma</strong> para continuar.
        </p>
      </div>
    </div>
  );
}
