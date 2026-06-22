import { useState } from 'react';
import { Student, CourseType } from '../../types/student';
import { Company } from '../../types/company';
import { formatCPF, validateCPF } from '../../utils/cpfValidator';
import { UserPlus, Trash2, Users, FolderOpen, X, Check, Search } from 'lucide-react';
import { useTurmasCtx } from '../../contexts/TurmasContext';

interface Props {
  students: Student[];
  companyId: number | null;
  companies: Company[];
  onChange: (students: Student[]) => void;
}

const inputCls =
  'w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors';

function fmtDate(iso: string) {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

export default function StepAlunos({ students, companyId, companies, onChange }: Props) {
  const { turmas } = useTurmasCtx();

  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [courseType, setCourseType] = useState<CourseType>('Formação');
  const [error, setError] = useState<string | null>(null);
  const [cpfErr, setCpfErr] = useState<string | null>(null);

  // Import modal state
  const [showImport, setShowImport] = useState(false);
  const [importSearch, setImportSearch] = useState('');
  const [selectedTurmaId, setSelectedTurmaId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleCpf = (raw: string) => {
    const fmt = formatCPF(raw);
    setCpf(fmt);
    const digits = fmt.replace(/\D/g, '');
    if (digits.length === 11) setCpfErr(validateCPF(fmt) ? null : 'CPF inválido.');
    else setCpfErr(null);
  };

  const handleAdd = () => {
    if (!name.trim()) { setError('Nome é obrigatório.'); return; }
    if (cpfErr) { setError(cpfErr); return; }
    if (cpf && students.some((s) => s.cpf === cpf)) {
      setError('CPF já cadastrado nesta turma.');
      return;
    }
    const student: Student = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      cpf,
      courseType,
      companyId,
    };
    onChange([...students, student]);
    setName(''); setCpf(''); setCourseType('Formação'); setError(null); setCpfErr(null);
  };

  const handleRemove = (id: string) => onChange(students.filter((s) => s.id !== id));

  // ── Import logic ──
  const sourceTurma = turmas.find((t) => t.id === selectedTurmaId);

  const filteredTurmas = turmas.filter((t) => {
    const q = importSearch.toLowerCase();
    return !q || (t.companyName ?? '').toLowerCase().includes(q);
  });

  const toggleStudent = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (!sourceTurma) return;
    const allIds = sourceTurma.students.map((s) => s.id);
    const allSelected = allIds.every((id) => selectedIds.has(id));
    setSelectedIds(allSelected ? new Set() : new Set(allIds));
  };

  const handleImport = () => {
    if (!sourceTurma) return;
    const toImport = sourceTurma.students
      .filter((s) => selectedIds.has(s.id))
      .filter((s) => !cpf || !students.some((ex) => ex.cpf && ex.cpf === s.cpf))
      .map((s) => ({
        ...s,
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        companyId: companyId ?? s.companyId,
      }));

    // Deduplicate by CPF against existing list
    const existing = new Set(students.map((s) => s.cpf).filter(Boolean));
    const unique = toImport.filter((s) => !s.cpf || !existing.has(s.cpf));
    onChange([...students, ...unique]);

    setShowImport(false);
    setSelectedTurmaId(null);
    setSelectedIds(new Set());
    setImportSearch('');
  };

  const openImport = () => {
    setShowImport(true);
    setSelectedTurmaId(null);
    setSelectedIds(new Set());
    setImportSearch('');
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-white text-lg font-bold mb-1">Alunos</h2>
        <p className="text-gray-500 text-sm">
          Adicione os participantes. Esta etapa é opcional — você pode adicionar alunos depois de criar a turma.
        </p>
      </div>

      {/* Add form */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-elitte-gold" />
            <h3 className="text-white font-semibold text-sm">Adicionar Aluno</h3>
          </div>
          {turmas.length > 0 && (
            <button
              type="button"
              onClick={openImport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-elitte-gold/10 text-elitte-gold hover:bg-elitte-gold/20 border border-elitte-gold/20 transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Importar de turma anterior
            </button>
          )}
        </div>

        {error && (
          <div className="mb-3 px-3 py-2 bg-red-900/30 border border-red-500/30 rounded-lg text-red-300 text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div className="sm:col-span-2">
            <label className="block text-gray-400 text-xs mb-1">Nome Completo *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAdd(); } }}
              placeholder="Nome completo do aluno"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">CPF</label>
            <input
              type="text"
              value={cpf}
              onChange={(e) => { handleCpf(e.target.value); setError(null); }}
              placeholder="000.000.000-00"
              maxLength={14}
              className={`${inputCls} ${cpfErr ? 'border-red-500/60' : ''}`}
            />
            {cpfErr && <p className="text-red-400 text-xs mt-1">{cpfErr}</p>}
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Tipo do Curso</label>
            <select
              value={courseType}
              onChange={(e) => setCourseType(e.target.value as CourseType)}
              className={inputCls}
              style={{ background: '#111' }}
            >
              <option value="Formação">Formação</option>
              <option value="Reciclagem">Reciclagem</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!name.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Adicionar Aluno
        </button>
      </div>

      {/* List */}
      {students.length > 0 && (
        <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-elitte-gold/10">
            <Users className="w-4 h-4 text-elitte-gold" />
            <h3 className="text-white font-semibold text-sm">
              {students.length} aluno{students.length !== 1 ? 's' : ''} adicionado{students.length !== 1 ? 's' : ''}
            </h3>
          </div>
          <div className="divide-y divide-elitte-gold/10">
            {students.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-white text-sm font-medium">{s.name}</p>
                  <p className="text-gray-500 text-xs mt-0.5">
                    {s.cpf || 'CPF não informado'} · {s.courseType}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(s.id)}
                  className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-red-400 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {students.length === 0 && (
        <p className="text-gray-700 text-sm text-center py-4">
          Nenhum aluno adicionado. Você pode adicionar depois de criar a turma.
        </p>
      )}

      {/* ── Import modal ── */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowImport(false)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[80vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-elitte-gold/10 flex-shrink-0">
              <div>
                <h3 className="text-white font-bold text-sm">Importar de turma anterior</h3>
                <p className="text-gray-600 text-xs mt-0.5">Selecione a turma e os alunos que deseja copiar</p>
              </div>
              <button onClick={() => setShowImport(false)} className="text-gray-600 hover:text-gray-200 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
              {/* Turma picker */}
              {!selectedTurmaId ? (
                <>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 pointer-events-none" />
                    <input
                      type="text"
                      value={importSearch}
                      onChange={(e) => setImportSearch(e.target.value)}
                      placeholder="Buscar turma por empresa..."
                      className="w-full pl-9 pr-3 py-2 bg-[#111] border border-elitte-gold/20 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-elitte-gold/40 transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    {filteredTurmas.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => { setSelectedTurmaId(t.id); setSelectedIds(new Set()); }}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-elitte-gray hover:bg-white/5 border border-elitte-gold/10 hover:border-elitte-gold/25 text-left transition-all"
                      >
                        <div>
                          <p className="text-white text-sm font-medium">{t.companyName || 'Sem empresa'}</p>
                          <p className="text-gray-500 text-xs mt-0.5">
                            {fmtDate(t.courseData.date)} · {t.students.length} aluno{t.students.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <span className="text-elitte-gold/50 text-xs">Selecionar →</span>
                      </button>
                    ))}
                    {filteredTurmas.length === 0 && (
                      <p className="text-gray-600 text-sm text-center py-6">Nenhuma turma encontrada.</p>
                    )}
                  </div>
                </>
              ) : sourceTurma ? (
                <>
                  {/* Back + info */}
                  <div className="flex items-center gap-2 mb-1">
                    <button
                      type="button"
                      onClick={() => { setSelectedTurmaId(null); setSelectedIds(new Set()); }}
                      className="text-gray-500 hover:text-gray-200 text-xs transition-colors"
                    >
                      ← Voltar
                    </button>
                    <span className="text-gray-700 text-xs">|</span>
                    <span className="text-gray-400 text-xs font-medium">{sourceTurma.companyName || 'Sem empresa'}</span>
                  </div>

                  {/* Select all */}
                  <button
                    type="button"
                    onClick={toggleAll}
                    className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 border border-elitte-gold/10 text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      sourceTurma.students.every((s) => selectedIds.has(s.id))
                        ? 'bg-elitte-red border-elitte-red'
                        : 'border-elitte-gold/30'
                    }`}>
                      {sourceTurma.students.every((s) => selectedIds.has(s.id)) && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    Selecionar todos ({sourceTurma.students.length})
                  </button>

                  {/* Student list */}
                  <div className="space-y-1">
                    {sourceTurma.students.map((s) => {
                      const alreadyIn = s.cpf ? students.some((ex) => ex.cpf === s.cpf) : false;
                      const checked = selectedIds.has(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => !alreadyIn && toggleStudent(s.id)}
                          disabled={alreadyIn}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all ${
                            alreadyIn
                              ? 'opacity-40 cursor-not-allowed border-transparent'
                              : checked
                              ? 'bg-elitte-red/10 border-elitte-red/30'
                              : 'bg-elitte-gray hover:bg-white/5 border-elitte-gold/10 hover:border-elitte-gold/20'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                            checked ? 'bg-elitte-red border-elitte-red' : 'border-elitte-gold/30'
                          }`}>
                            {checked && <Check className="w-2.5 h-2.5 text-white" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-white text-sm font-medium truncate">{s.name}</p>
                            <p className="text-gray-500 text-xs">{s.cpf || 'Sem CPF'} · {s.courseType}</p>
                          </div>
                          {alreadyIn && <span className="ml-auto text-[10px] text-gray-600 flex-shrink-0">já adicionado</span>}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : null}
            </div>

            {/* Footer */}
            {selectedTurmaId && (
              <div className="px-6 py-4 border-t border-elitte-gold/10 flex items-center justify-between flex-shrink-0">
                <span className="text-gray-500 text-sm">
                  {selectedIds.size} aluno{selectedIds.size !== 1 ? 's' : ''} selecionado{selectedIds.size !== 1 ? 's' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={selectedIds.size === 0}
                  className="flex items-center gap-2 px-5 py-2 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Importar selecionados
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
