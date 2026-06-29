import { useState, useEffect, useCallback } from 'react';
import { useTurmasCtx } from '../contexts/TurmasContext';
import {
  Search, Users, ChevronDown, ChevronUp,
  Calendar, Clock, Building2, Shield, FileText, Printer,
  CheckCircle2, AlertTriangle, XCircle,
} from 'lucide-react';
import ReprintModal, { ReprintData } from '../components/ReprintModal/ReprintModal';

interface DbStudent {
  id: number;
  full_name: string;
  cpf: string;
  created_at: string;
}

interface DbRecord {
  id: number;
  course_type: string;
  workload: number;
  course_date: string;
  city: string;
  state: string;
  validity_months: number;
  company_name?: string;
}

interface StudentEntry {
  cpf: string;
  name: string;
  source: 'db' | 'turma' | 'both';
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function fmtDate(iso: string): string {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

type ValidityStatus = 'valid' | 'expiring' | 'expired' | 'unknown';

function getValidity(courseDate: string, validityMonths: number): { status: ValidityStatus; label: string } {
  if (!courseDate || !validityMonths) return { status: 'unknown', label: 'Validade não informada' };
  const expiry = new Date(courseDate + 'T12:00');
  expiry.setMonth(expiry.getMonth() + validityMonths);
  const daysLeft = Math.floor((expiry.getTime() - Date.now()) / 86_400_000);
  const expiryFmt = expiry.toLocaleDateString('pt-BR');
  if (daysLeft < 0) return { status: 'expired', label: `Venceu em ${expiryFmt} (há ${Math.abs(daysLeft)}d)` };
  if (daysLeft <= 30) return { status: 'expiring', label: `Vence em ${daysLeft} dia${daysLeft !== 1 ? 's' : ''} (${expiryFmt})` };
  return { status: 'valid', label: `Válido até ${expiryFmt}` };
}

function ValidityBadge({ courseDate, validityMonths }: { courseDate: string; validityMonths: number }) {
  const { status, label } = getValidity(courseDate, validityMonths);
  const cfg: Record<ValidityStatus, { cls: string; icon: React.ReactNode }> = {
    valid:    { cls: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', icon: <CheckCircle2 className="w-3 h-3" /> },
    expiring: { cls: 'text-yellow-400  bg-yellow-400/10  border-yellow-400/20',  icon: <AlertTriangle className="w-3 h-3" /> },
    expired:  { cls: 'text-red-400     bg-red-400/10     border-red-400/20',     icon: <XCircle className="w-3 h-3" /> },
    unknown:  { cls: 'text-gray-500    bg-gray-500/10    border-gray-500/20',     icon: null },
  };
  const { cls, icon } = cfg[status];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cls}`}>
      {icon}{label}
    </span>
  );
}

function CourseTypeBadge({ type }: { type: string }) {
  const isFormacao = type === 'Formação';
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
      isFormacao ? 'bg-elitte-red/20 text-elitte-red' : 'bg-elitte-gold/20 text-elitte-gold'
    }`}>
      {type}
    </span>
  );
}

function ReprintButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-elitte-gold/10 hover:bg-elitte-gold/20 text-elitte-gold border border-elitte-gold/20 transition-colors flex-shrink-0"
    >
      <Printer className="w-3 h-3" />
      Reimprimir
    </button>
  );
}

// ── History panel ──────────────────────────────────────────────────────────────

function HistoryPanel({ cpf, name }: { cpf: string; name: string }) {
  const { turmas } = useTurmasCtx();
  const [records, setRecords] = useState<DbRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [reprint, setReprint] = useState<ReprintData | null>(null);

  useEffect(() => {
    if (!cpf) return;
    setLoading(true);
    (async () => {
      try {
        if (window.electronAPI) {
          const hist = await window.electronAPI.db.getStudentHistory(cpf);
          setRecords((hist || []).map((r: any) => ({ ...r, company_name: r.company_name ?? undefined })));
        }
      } catch { setRecords([]); }
      finally { setLoading(false); }
    })();
  }, [cpf]);

  const turmasWithStudent = turmas.filter((t) =>
    t.students.some((s) => s.cpf === cpf || s.name.toLowerCase() === name.toLowerCase())
  );

  const hasData = records.length > 0 || turmasWithStudent.length > 0;

  return (
    <>
      <div className="border-t border-elitte-gold/10 bg-black/20 px-5 py-4">
        {loading ? (
          <p className="text-gray-600 text-xs py-2">Carregando histórico...</p>
        ) : !hasData ? (
          <p className="text-gray-600 text-xs py-2">Nenhum registro encontrado para este aluno.</p>
        ) : (
          <div className="space-y-4">

            {/* ── Certificados emitidos (banco de dados) ── */}
            {records.length > 0 && (
              <div>
                <p className="text-gray-500 text-[10px] font-semibold uppercase tracking-wider mb-2">
                  Certificados emitidos ({records.length})
                </p>
                <div className="space-y-2">
                  {records.map((rec) => (
                    <div key={rec.id} className="px-3 py-2.5 bg-elitte-gray rounded-lg border border-elitte-gold/10 space-y-2">
                      {/* Info row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <CourseTypeBadge type={rec.course_type} />
                        <span className="flex items-center gap-1 text-gray-400 text-xs">
                          <Calendar className="w-3 h-3" />{fmtDate(rec.course_date)}
                        </span>
                        {rec.workload ? (
                          <span className="flex items-center gap-1 text-gray-400 text-xs">
                            <Clock className="w-3 h-3" />{rec.workload}h
                          </span>
                        ) : null}
                        {rec.company_name ? (
                          <span className="flex items-center gap-1 text-gray-400 text-xs">
                            <Building2 className="w-3 h-3" />{rec.company_name}
                          </span>
                        ) : null}
                        {rec.city ? (
                          <span className="text-gray-600 text-xs">{rec.city}/{rec.state}</span>
                        ) : null}
                      </div>
                      {/* Validity + Reprint */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <ValidityBadge courseDate={rec.course_date} validityMonths={rec.validity_months} />
                        <ReprintButton onClick={() => setReprint({
                          courseType:     rec.course_type,
                          courseDate:     rec.course_date,
                          workload:       rec.workload,
                          city:           rec.city,
                          state:          rec.state,
                          validityMonths: rec.validity_months,
                          companyName:    rec.company_name,
                        })} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Turmas (localStorage) ── */}
            {turmasWithStudent.length > 0 && (
              <div>
                <p className="text-gray-500 text-[10px] font-semibold uppercase tracking-wider mb-2">
                  Turmas registradas ({turmasWithStudent.length})
                </p>
                <div className="space-y-2">
                  {turmasWithStudent.map((turma) => {
                    const s = turma.students.find(
                      (st) => st.cpf === cpf || st.name.toLowerCase() === name.toLowerCase()
                    );
                    const vMonths = parseInt(turma.courseData.validityMonths || '0', 10);
                    return (
                      <div key={turma.id} className="px-3 py-2.5 bg-elitte-gray rounded-lg border border-elitte-gold/10 space-y-2">
                        {/* Info row */}
                        <div className="flex flex-wrap items-center gap-2">
                          {s && <CourseTypeBadge type={s.courseType} />}
                          <span className="text-white text-xs font-medium">
                            {turma.companyName || 'Sem empresa'}
                          </span>
                          {turma.courseData.date ? (
                            <span className="flex items-center gap-1 text-gray-400 text-xs">
                              <Calendar className="w-3 h-3" />{fmtDate(turma.courseData.date)}
                            </span>
                          ) : null}
                          {turma.courseData.workload ? (
                            <span className="flex items-center gap-1 text-gray-400 text-xs">
                              <Clock className="w-3 h-3" />{turma.courseData.workload}h
                            </span>
                          ) : null}
                          {turma.courseData.city ? (
                            <span className="text-gray-600 text-xs">
                              {turma.courseData.city}/{turma.courseData.state}
                            </span>
                          ) : null}
                        </div>
                        {/* Validity + Reprint */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          {vMonths > 0 && turma.courseData.date
                            ? <ValidityBadge courseDate={turma.courseData.date} validityMonths={vMonths} />
                            : <span />
                          }
                          <ReprintButton onClick={() => setReprint({
                            courseType:     s?.courseType ?? 'Formação',
                            courseDate:     turma.courseData.date,
                            workload:       turma.courseData.workload,
                            city:           turma.courseData.city,
                            state:          turma.courseData.state,
                            validityMonths: turma.courseData.validityMonths,
                            companyName:    turma.companyName ?? undefined,
                            contents:       turma.courseData.contents,
                            instructors:    turma.courseData.instructors,
                            legalText:      turma.courseData.legalText,
                          })} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {reprint && (
        <ReprintModal
          data={reprint}
          studentName={name}
          studentCpf={cpf}
          onClose={() => setReprint(null)}
        />
      )}
    </>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

type ValidityFilter = 'all' | 'valid' | 'expiring' | 'expired';

export default function AlunosPage() {
  const { turmas } = useTurmasCtx();
  const [query, setQuery] = useState('');
  const [validityFilter, setValidityFilter] = useState<ValidityFilter>('all');
  const [dbStudents, setDbStudents] = useState<DbStudent[]>([]);
  const [loadingDb, setLoadingDb] = useState(!!window.electronAPI);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        if (window.electronAPI) {
          const list = await window.electronAPI.db.getStudents();
          setDbStudents(list || []);
        }
      } catch { /* sem Electron */ }
      finally { setLoadingDb(false); }
    })();
  }, []);

  // Compute latest turma validity for a student (by CPF or name)
  const getLatestValidity = useCallback((cpf: string, name: string): ValidityStatus => {
    const studentTurmas = turmas.filter((t) =>
      t.students.some((s) => (cpf && s.cpf === cpf) || s.name.toLowerCase() === name.toLowerCase())
    );
    if (studentTurmas.length === 0) return 'unknown';
    const latest = [...studentTurmas].sort((a, b) =>
      (b.courseData.date || '').localeCompare(a.courseData.date || '')
    )[0];
    return getValidity(latest.courseData.date, parseInt(latest.courseData.validityMonths || '0', 10)).status;
  }, [turmas]);

  const allStudents: (StudentEntry & { validity: ValidityStatus })[] = (() => {
    const map = new Map<string, StudentEntry>();
    for (const s of dbStudents) {
      const key = s.cpf || s.full_name.toLowerCase();
      map.set(key, { cpf: s.cpf, name: s.full_name, source: 'db' });
    }
    for (const turma of turmas) {
      for (const s of turma.students) {
        const key = s.cpf || s.name.toLowerCase();
        if (map.has(key)) map.get(key)!.source = 'both';
        else map.set(key, { cpf: s.cpf, name: s.name, source: 'turma' });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
      .map((s) => ({ ...s, validity: getLatestValidity(s.cpf, s.name) }));
  })();

  // Validity counts for filter badges
  const counts = {
    all: allStudents.length,
    valid:    allStudents.filter((s) => s.validity === 'valid').length,
    expiring: allStudents.filter((s) => s.validity === 'expiring').length,
    expired:  allStudents.filter((s) => s.validity === 'expired').length,
  };

  const q = query.trim().toLowerCase();
  const filtered = allStudents.filter((s) => {
    const matchesQuery = !q ||
      s.name.toLowerCase().includes(q) ||
      (s.cpf && s.cpf.replace(/\D/g, '').includes(q.replace(/\D/g, '')));
    const matchesValidity =
      validityFilter === 'all' || s.validity === validityFilter;
    return matchesQuery && matchesValidity;
  });

  const toggle = useCallback((key: string) => {
    setExpanded((prev) => (prev === key ? null : key));
  }, []);

  const FILTERS: { key: ValidityFilter; label: string; color: string; activeColor: string }[] = [
    { key: 'all',      label: 'Todos',     color: 'text-gray-500 border-white/10',                    activeColor: 'bg-white/10 text-white border-white/20' },
    { key: 'valid',    label: 'Válidos',   color: 'text-gray-500 border-white/10 hover:text-emerald-400', activeColor: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/30' },
    { key: 'expiring', label: 'Vencendo',  color: 'text-gray-500 border-white/10 hover:text-yellow-400',  activeColor: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30' },
    { key: 'expired',  label: 'Vencidos',  color: 'text-gray-500 border-white/10 hover:text-red-400',     activeColor: 'bg-red-400/10 text-red-400 border-red-400/30' },
  ];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold font-cinzel tracking-wide">Alunos</h1>
        <p className="text-gray-500 text-sm mt-1">
          Pesquise por nome ou CPF — veja o histórico, validade e reimprima certificados
        </p>
      </div>

      {/* Search + filter row */}
      <div data-tour="alunos-search" className="flex flex-wrap items-center gap-3 mb-5 max-w-3xl">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setExpanded(null); }}
            placeholder="Buscar por nome ou CPF..."
            autoFocus
            className="w-full pl-11 pr-4 py-2.5 bg-elitte-gray border border-elitte-gold/20 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/50 transition-colors"
          />
          {query && (
            <button onClick={() => { setQuery(''); setExpanded(null); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors">
              <XCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Validity filter buttons */}
        <div className="flex items-center gap-1.5">
          {FILTERS.map(({ key, label, color, activeColor }) => (
            <button
              key={key}
              onClick={() => { setValidityFilter(key); setExpanded(null); }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                validityFilter === key ? activeColor : `${color} hover:bg-white/5`
              }`}
            >
              {label}
              {counts[key] > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  validityFilter === key ? 'bg-white/20' : 'bg-white/5'
                }`}>
                  {counts[key]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <p className="text-gray-600 text-xs mb-3">
        {filtered.length} aluno{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        {allStudents.length > 0 && filtered.length !== allStudents.length && ` de ${allStudents.length} no total`}
      </p>

      {loadingDb ? (
        <div className="space-y-2 max-w-3xl">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4 bg-elitte-gray rounded-xl border border-elitte-gold/10">
              <div className="skeleton w-8 h-8 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-40 rounded" />
                <div className="skeleton h-2.5 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          {q ? (
            <>
              <svg viewBox="0 0 120 100" className="w-28 h-24 mb-4" aria-hidden>
                <circle cx="48" cy="44" r="22" fill="none" stroke="#C9A84C" strokeWidth="2" strokeOpacity="0.3" />
                <circle cx="48" cy="44" r="15" fill="none" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.25" />
                <line x1="64" y1="60" x2="82" y2="78" stroke="#C9A84C" strokeWidth="3" strokeOpacity="0.3" strokeLinecap="round" />
                <line x1="41" y1="37" x2="55" y2="51" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.35" strokeLinecap="round" />
                <line x1="55" y1="37" x2="41" y2="51" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.35" strokeLinecap="round" />
              </svg>
              <p className="text-gray-600 text-sm">Nenhum aluno encontrado para esta busca.</p>
            </>
          ) : (
            <>
              <svg viewBox="0 0 140 120" className="w-36 h-32 mb-5" aria-hidden>
                {/* Person silhouette */}
                <circle cx="70" cy="38" r="20" fill="none" stroke="#C9A84C" strokeWidth="1.5" strokeOpacity="0.35" />
                <path d="M30 105 Q30 72 70 72 Q110 72 110 105" fill="none" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.3" />
                {/* Side figures (ghost-like) */}
                <circle cx="28" cy="58" r="10" fill="none" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="3 3" />
                <path d="M14 80 Q14 65 28 65 Q42 65 42 80" fill="none" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="3 3" />
                <circle cx="112" cy="58" r="10" fill="none" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="3 3" />
                <path d="M98 80 Q98 65 112 65 Q126 65 126 80" fill="none" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="3 3" />
                {/* Plus icon */}
                <line x1="65" y1="38" x2="75" y2="38" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
                <line x1="70" y1="33" x2="70" y2="43" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
              </svg>
              <p className="text-gray-600 text-sm">Nenhum aluno cadastrado ainda.</p>
              <p className="text-gray-700 text-xs mt-1 mb-3">Crie uma turma e adicione alunos para vê-los aqui.</p>
              <a href="#/turma/nova" className="text-elitte-red text-xs hover:underline">Criar primeira turma →</a>
            </>
          )}
        </div>
      ) : (
        <div data-tour="alunos-lista" className="space-y-1.5 max-w-3xl">
          {filtered.map((student) => {
            const key = student.cpf || student.name.toLowerCase();
            const isOpen = expanded === key;
            return (
              <div key={key} className="bg-elitte-gray rounded-xl border border-elitte-gold/10 overflow-visible transition-all">
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/5 transition-colors text-left rounded-xl"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-elitte-red/10 border border-elitte-red/20 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-4 h-4 text-elitte-red" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{student.name}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{student.cpf || 'CPF não informado'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    {student.source === 'db' && (
                      <span className="hidden sm:flex items-center gap-1 text-[10px] text-emerald-400/60">
                        <FileText className="w-3 h-3" /> histórico
                      </span>
                    )}
                    {student.source === 'both' && (
                      <span className="hidden sm:flex items-center gap-1 text-[10px] text-elitte-gold/60">
                        <FileText className="w-3 h-3" /> histórico + turma
                      </span>
                    )}
                    {student.source === 'turma' && (
                      <span className="hidden sm:flex items-center gap-1 text-[10px] text-gray-600">
                        em turma
                      </span>
                    )}
                    {isOpen
                      ? <ChevronUp className="w-4 h-4 text-gray-500" />
                      : <ChevronDown className="w-4 h-4 text-gray-500" />
                    }
                  </div>
                </button>

                {isOpen && <HistoryPanel cpf={student.cpf} name={student.name} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
