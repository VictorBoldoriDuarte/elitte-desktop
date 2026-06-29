import { CourseData } from '../../types/course';
import { Student } from '../../types/student';
import { DEFAULT_CONTENTS, readCustomContents } from '../../data/contents';
import {
  Building2, Calendar, Clock, Users, CheckCircle, AlertTriangle, Pencil,
} from 'lucide-react';

interface WizardData {
  companyId: number | null;
  companyName: string | null;
  courseData: CourseData;
  students: Student[];
}

interface Props {
  data: WizardData;
  onGoToStep?: (step: number) => void;
}

function fmtDate(iso: string): string {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

function Row({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex items-start justify-between py-2 border-b border-elitte-gold/10 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`text-sm font-medium text-right max-w-[60%] ${warn ? 'text-yellow-400' : 'text-white'}`}>
        {value || '—'}
      </span>
    </div>
  );
}

export default function StepRevisao({ data, onGoToStep }: Props) {
  const allContents = [...DEFAULT_CONTENTS, ...readCustomContents()];
  const selectedContents = data.courseData.contents.length > 0
    ? allContents.filter(c => data.courseData.contents.includes(c.id))
    : [];

  const warnings: string[] = [];
  if (!data.courseData.date) warnings.push('Data do curso não informada');
  if (!data.courseData.workload) warnings.push('Carga horária não informada');
  if (!data.courseData.city) warnings.push('Cidade não informada');
  if (data.students.length === 0) warnings.push('Nenhum aluno adicionado');
  if (data.courseData.contents.length === 0) warnings.push('Nenhum conteúdo selecionado');
  if (data.courseData.instructors.length === 0) warnings.push('Nenhum assinante selecionado');

  const editBtn = (step: number) => onGoToStep && (
    <button type="button" onClick={() => onGoToStep(step)} className="text-gray-600 hover:text-elitte-gold transition-colors" title="Editar">
      <Pencil className="w-3.5 h-3.5" />
    </button>
  );

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h2 className="text-white text-lg font-bold mb-1">Revisão</h2>
        <p className="text-gray-500 text-sm">Confira os dados antes de criar a turma.</p>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="bg-yellow-900/15 border border-yellow-500/20 rounded-xl p-4 space-y-1.5">
          <p className="text-yellow-400 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Dados incompletos
          </p>
          {warnings.map((w, i) => (
            <p key={i} className="text-yellow-300/70 text-xs pl-6">• {w}</p>
          ))}
        </div>
      )}

      {/* Empresa */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-elitte-gold" />
            <h3 className="text-white font-semibold text-sm">Empresa</h3>
          </div>
          {editBtn(1)}
        </div>
        <p className={`text-sm ${data.companyName ? 'text-white' : 'text-gray-600'}`}>
          {data.companyName || 'Sem empresa vinculada'}
        </p>
      </div>

      {/* Curso */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-elitte-gold" />
            <h3 className="text-white font-semibold text-sm">Dados do Curso</h3>
          </div>
          {editBtn(2)}
        </div>
        <Row label="Data" value={fmtDate(data.courseData.date)} warn={!data.courseData.date} />
        <Row label="Cidade" value={`${data.courseData.city || '—'}, ${data.courseData.state}`} warn={!data.courseData.city} />
        <Row label="Carga Horária" value={data.courseData.workload ? `${data.courseData.workload}h` : '—'} warn={!data.courseData.workload} />
        <Row label="Validade" value={data.courseData.validityMonths ? `${data.courseData.validityMonths} meses` : '—'} />
        <Row label="Modelo" value={data.courseData.templateId} />
        {selectedContents.length > 0 && (
          <div className="pt-2 mt-1">
            <p className="text-gray-500 text-xs mb-1.5">Conteúdos ({selectedContents.length})</p>
            <div className="flex flex-wrap gap-1">
              {selectedContents.map(c => (
                <span key={c.id} className="text-[10px] px-2 py-0.5 rounded-full bg-elitte-gold/10 text-elitte-gold border border-elitte-gold/15">
                  {c.label}
                </span>
              ))}
            </div>
          </div>
        )}
        <Row label="Assinantes" value={`${data.courseData.instructors.length} selecionado${data.courseData.instructors.length !== 1 ? 's' : ''}`} warn={data.courseData.instructors.length === 0} />
      </div>

      {/* Alunos */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-elitte-gold" />
            <h3 className="text-white font-semibold text-sm">
              Alunos ({data.students.length})
            </h3>
          </div>
          {editBtn(3)}
        </div>
        {data.students.length === 0 ? (
          <p className="text-yellow-400/70 text-sm flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            Nenhum aluno adicionado. Você pode adicionar depois na página da turma.
          </p>
        ) : (
          <div className="space-y-1 max-h-56 overflow-y-auto">
            {data.students.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 py-1 text-sm">
                <span className="text-gray-700 w-5 text-right text-xs tabular-nums">{i + 1}.</span>
                <span className="text-white flex-1 truncate">{s.name}</span>
                <span className="text-gray-600 text-xs font-mono">{s.cpf || '—'}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                  s.courseType === 'Formação'
                    ? 'bg-elitte-red/10 text-elitte-red border-elitte-red/20'
                    : 'bg-elitte-gold/10 text-elitte-gold border-elitte-gold/20'
                }`}>{s.courseType === 'Formação' ? 'F' : 'R'}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status */}
      {warnings.length === 0 ? (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-900/15 border border-emerald-500/20 rounded-xl">
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <p className="text-emerald-400 text-sm font-medium">
            Tudo certo! Clique em <strong>Criar Turma</strong> para finalizar.
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 px-4 py-3 bg-yellow-900/10 border border-yellow-500/15 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
          <p className="text-yellow-400/80 text-sm">
            Existem campos pendentes, mas você pode criar a turma e completar depois.
          </p>
        </div>
      )}
    </div>
  );
}
