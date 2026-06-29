import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTurmasCtx } from '../../contexts/TurmasContext';
import { useCompaniesCtx } from '../../contexts/CompaniesContext';
import { Student } from '../../types/student';
import { CourseData, INITIAL_COURSE_DATA } from '../../types/course';
import StepEmpresa from './StepEmpresa';
import StepCurso from './StepCurso';
import StepAlunos from './StepAlunos';
import StepRevisao from './StepRevisao';
import { ChevronLeft, ChevronRight, CheckCircle, AlertTriangle, X, Pencil } from 'lucide-react';
import { useSystemSettings } from '../../hooks/useSystemSettings';

interface WizardData {
  companyId: number | null;
  companyName: string | null;
  courseData: CourseData;
  students: Student[];
}

const STEPS = [
  { n: 1, label: 'Empresa' },
  { n: 2, label: 'Dados do Curso' },
  { n: 3, label: 'Alunos' },
  { n: 4, label: 'Revisão' },
];

interface Props {
  editMode?: boolean;
}

export default function TurmaWizard({ editMode = false }: Props) {
  const navigate = useNavigate();
  const { editId } = useParams<{ editId: string }>();
  const { turmas, addTurma, updateTurma } = useTurmasCtx();
  const { companies } = useCompaniesCtx();

  const existingTurma = editMode && editId ? turmas.find((t) => t.id === editId) ?? null : null;
  const { settings } = useSystemSettings();

  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>(() => ({
    companyId:   existingTurma?.companyId   ?? null,
    companyName: existingTurma?.companyName ?? null,
    courseData:  existingTurma
      ? { ...existingTurma.courseData }
      : {
          ...INITIAL_COURSE_DATA,
          city:     settings.defaultCity     || INITIAL_COURSE_DATA.city,
          state:    settings.defaultState    || INITIAL_COURSE_DATA.state,
          workload: settings.defaultWorkload || INITIAL_COURSE_DATA.workload,
        },
    students:    existingTurma ? [...existingTurma.students] : [],
  }));
  const [showExitModal, setShowExitModal] = useState(false);

  const isDirty = editMode ||
    data.companyId !== null ||
    data.students.length > 0 ||
    data.courseData.date !== '' ||
    data.courseData.city !== '' ||
    data.courseData.workload !== '';

  const canAdvance = () => {
    if (step === 1) return true;
    if (step === 2) return !!(data.courseData.date && data.courseData.city && data.courseData.workload);
    return true;
  };

  const patch = (partial: Partial<WizardData>) => setData((prev) => ({ ...prev, ...partial }));

  const handleSave = () => {
    if (editMode && editId) {
      updateTurma(editId, {
        companyId:   data.companyId,
        companyName: data.companyName,
        courseData:  data.courseData,
        students:    data.students,
      });
      navigate(`/turma/${editId}`);
    } else {
      const turma = addTurma({
        companyId:   data.companyId,
        companyName: data.companyName,
        courseData:  data.courseData,
        students:    data.students,
      });
      navigate(`/turma/${turma.id}`);
    }
  };

  const handleBack = () => {
    if (isDirty && !editMode) { setShowExitModal(true); return; }
    if (editMode && editId) { navigate(`/turma/${editId}`); return; }
    navigate('/turmas');
  };

  const currentStep = STEPS.find((s) => s.n === step)!;

  return (
    <div className="flex flex-col min-h-screen">

      {/* ── Navigation bar — sticky at top ── */}
      <div className="sticky top-0 z-20 bg-elitte-dark/95 backdrop-blur-md border-b border-elitte-gold/15">
        <div className="flex items-center justify-between px-8 py-3">

          {/* Anterior */}
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-300 hover:text-white hover:bg-white/5 hover:border-elitte-gold/40 disabled:opacity-20 disabled:cursor-not-allowed transition-all text-sm font-semibold min-w-[120px] justify-center"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>

          {/* Center info */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1.5">
              {STEPS.map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => { if (s.n < step) setStep(s.n); }}
                  disabled={s.n >= step}
                  className={`rounded-full transition-all duration-300 ${
                    step === s.n
                      ? 'bg-elitte-red w-6 h-2'
                      : step > s.n
                      ? 'bg-elitte-gold/50 w-2 h-2 hover:bg-elitte-gold cursor-pointer'
                      : 'bg-white/10 w-2 h-2'
                  }`}
                />
              ))}
            </div>
            <span className="text-gray-500 text-[11px] tracking-wide">
              {currentStep.label} — Passo {step} de {STEPS.length}
            </span>
          </div>

          {/* Próximo / Salvar */}
          {step < 4 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canAdvance()}
              className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-elitte-red/25 min-w-[120px] justify-center"
            >
              Próximo
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-elitte-red/30 min-w-[120px] justify-center"
            >
              {editMode ? <Pencil className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
              {editMode ? 'Salvar Alterações' : 'Criar Turma'}
            </button>
          )}
        </div>
      </div>

      {/* ── Page content ── */}
      <div className="flex flex-col flex-1 p-8">
        {/* Back */}
        <button
          onClick={handleBack}
          className="flex items-center gap-1 text-gray-600 hover:text-gray-300 text-sm mb-6 transition-colors w-fit"
        >
          <ChevronLeft className="w-4 h-4" />
          {editMode ? 'Cancelar edição' : 'Voltar'}
        </button>

        <div className="flex items-center gap-3 mb-6">
          {editMode && <Pencil className="w-5 h-5 text-elitte-gold" />}
          <h1 className="text-white text-xl font-bold">
            {editMode ? `Editar Turma${existingTurma?.companyName ? ` — ${existingTurma.companyName}` : ''}` : 'Nova Turma'}
          </h1>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-0 mb-10 flex-wrap gap-y-2">
          {STEPS.map((s, i) => (
            <div key={s.n} className="flex items-center">
              <button
                type="button"
                onClick={() => { if (s.n < step) setStep(s.n); }}
                disabled={s.n >= step}
                className="flex items-center gap-2"
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-all border ${
                    step === s.n
                      ? 'bg-elitte-red border-elitte-red text-white shadow-md shadow-elitte-red/40'
                      : step > s.n
                      ? 'bg-transparent border-elitte-gold/40 text-elitte-gold'
                      : 'bg-transparent border-white/10 text-gray-600'
                  }`}
                >
                  {step > s.n ? <CheckCircle className="w-4 h-4" /> : s.n}
                </div>
                <span className={`text-sm font-medium ${
                  step === s.n ? 'text-white' : step > s.n ? 'text-elitte-gold/60' : 'text-gray-600'
                }`}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={`h-px w-8 mx-3 ${step > s.n ? 'bg-elitte-gold/30' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="flex-1">
          {step === 1 && (
            <StepEmpresa
              companies={companies}
              selectedId={data.companyId}
              onSelect={(id, name) => patch({ companyId: id, companyName: name })}
            />
          )}
          {step === 2 && (
            <StepCurso
              courseData={data.courseData}
              onChange={(partial) => patch({ courseData: { ...data.courseData, ...partial } })}
            />
          )}
          {step === 3 && (
            <StepAlunos
              students={data.students}
              companyId={data.companyId}
              companies={companies}
              onChange={(students) => patch({ students })}
            />
          )}
          {step === 4 && <StepRevisao data={data} onGoToStep={setStep} />}
        </div>
      </div>

      {/* ── Exit confirmation modal ── */}
      {showExitModal && !editMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowExitModal(false)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <button
              onClick={() => setShowExitModal(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Descartar rascunho?</h3>
                <p className="text-gray-500 text-xs mt-0.5">Os dados preenchidos serão perdidos.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-300 hover:text-white hover:bg-white/5 text-sm font-medium transition-colors"
              >
                Continuar editando
              </button>
              <button
                onClick={() => navigate('/turmas')}
                className="flex-1 py-2.5 rounded-xl bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
