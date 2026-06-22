import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTurmasCtx } from '../contexts/TurmasContext';
import {
  Plus, GraduationCap, Building2, Calendar, Users,
  Clock, Search, X, Filter, LayoutGrid, List,
  CheckCircle2, AlertTriangle, XCircle,
} from 'lucide-react';
import { Turma } from '../types/turma';

// ── Helpers ────────────────────────────────────────────────────────────────────

function fmtDate(iso: string): string {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

type ValidityStatus = 'valid' | 'expiring' | 'expired' | null;

function getCardValidity(t: Turma): { status: ValidityStatus; label: string } {
  const date = t.courseData.date;
  const months = parseInt(t.courseData.validityMonths, 10);
  if (!date || !months) return { status: null, label: '' };
  const expiry = new Date(date + 'T12:00');
  expiry.setMonth(expiry.getMonth() + months);
  const daysLeft = Math.floor((expiry.getTime() - Date.now()) / 86_400_000);
  if (daysLeft < 0)   return { status: 'expired',  label: `Venceu há ${Math.abs(daysLeft)}d` };
  if (daysLeft <= 30) return { status: 'expiring', label: `Vence em ${daysLeft}d` };
  return { status: 'valid', label: `Válido até ${expiry.toLocaleDateString('pt-BR')}` };
}

function accentStyle(status: ValidityStatus): React.CSSProperties {
  const map: Record<string, string> = {
    valid:    'rgba(52,211,153,0.55)',
    expiring: 'rgba(250,204,21,0.55)',
    expired:  'rgba(239,68,68,0.60)',
  };
  const color = (status && map[status]) || 'rgba(204,0,0,0.30)';
  return { boxShadow: `inset 3px 0 0 ${color}` };
}

function hoverGlowColor(status: ValidityStatus): string {
  if (status === 'valid')    return 'hover:shadow-emerald-500/10';
  if (status === 'expiring') return 'hover:shadow-yellow-400/10';
  if (status === 'expired')  return 'hover:shadow-red-500/10';
  return 'hover:shadow-elitte-red/10';
}

type ViewMode = 'grid' | 'list';
const VIEW_KEY = 'elitte_view_mode';
function loadView(): ViewMode {
  return (localStorage.getItem(VIEW_KEY) as ViewMode) || 'grid';
}

// ── Card view ─────────────────────────────────────────────────────────────────

function TurmaCard({ turma, onClick }: { turma: Turma; onClick: () => void }) {
  const validity = getCardValidity(turma);
  const counts = { Formação: 0, Reciclagem: 0 };
  turma.students.forEach((s) => {
    if (s.courseType in counts) counts[s.courseType as keyof typeof counts]++;
  });

  const validityUI = {
    valid:    { cls: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', icon: <CheckCircle2 className="w-3 h-3" /> },
    expiring: { cls: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',   icon: <AlertTriangle className="w-3 h-3" /> },
    expired:  { cls: 'text-red-400 bg-red-400/10 border-red-400/20',            icon: <XCircle className="w-3 h-3" /> },
  };

  return (
    <button
      onClick={onClick}
      style={accentStyle(validity.status)}
      className={`relative bg-elitte-gray/90 border border-elitte-gold/10 hover:border-elitte-gold/30 rounded-xl p-5 text-left transition-all duration-200 hover:shadow-lg ${hoverGlowColor(validity.status)} hover:-translate-y-0.5 group overflow-hidden`}
    >
      {/* Glassmorphism inner gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.025] to-transparent pointer-events-none rounded-xl" />

      <div className="relative flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-elitte-red/10 border border-elitte-red/20 flex items-center justify-center flex-shrink-0">
          <GraduationCap className="w-5 h-5 text-elitte-red" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">
            {turma.companyName || 'Sem empresa'}
          </p>
          <p className="text-gray-500 text-xs mt-0.5">
            {turma.courseData.date ? fmtDate(turma.courseData.date) : 'Data não definida'}
          </p>
        </div>
        <div className="flex flex-col gap-1 items-end flex-shrink-0">
          {counts['Formação'] > 0 && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-elitte-red/20 text-elitte-red border border-elitte-red/10 whitespace-nowrap">
              {counts['Formação']}F
            </span>
          )}
          {counts['Reciclagem'] > 0 && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-elitte-gold/20 text-elitte-gold border border-elitte-gold/10 whitespace-nowrap">
              {counts['Reciclagem']}R
            </span>
          )}
        </div>
      </div>

      <div className="relative flex items-center gap-4 mb-3">
        <span className="flex items-center gap-1.5 text-gray-500 text-xs">
          <Users className="w-3.5 h-3.5" />
          {turma.students.length} aluno{turma.students.length !== 1 ? 's' : ''}
        </span>
        {turma.courseData.workload && (
          <span className="flex items-center gap-1.5 text-gray-500 text-xs">
            <Clock className="w-3.5 h-3.5" />
            {turma.courseData.workload}h
          </span>
        )}
        {turma.courseData.city && (
          <span className="flex items-center gap-1.5 text-gray-500 text-xs">
            <Building2 className="w-3.5 h-3.5" />
            {turma.courseData.city}
          </span>
        )}
      </div>

      {/* Validity badge */}
      {validity.status && (
        <div className="relative mb-3">
          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${validityUI[validity.status].cls}`}>
            {validityUI[validity.status].icon}
            {validity.label}
          </span>
        </div>
      )}

      <div className="relative h-px bg-elitte-gold/10 mb-3" />
      <div className="relative flex items-center justify-between">
        <span className="text-[10px] text-gray-700">
          Atualizado {fmtDate(turma.updatedAt.split('T')[0])}
        </span>
        <span className="text-[10px] text-elitte-gold/60 font-medium uppercase tracking-wide group-hover:text-elitte-gold transition-colors">
          Abrir →
        </span>
      </div>
    </button>
  );
}

// ── List row view ─────────────────────────────────────────────────────────────

function TurmaRow({ turma, onClick }: { turma: Turma; onClick: () => void }) {
  const validity = getCardValidity(turma);
  const validityCls: Record<string, string> = {
    valid:    'text-emerald-400',
    expiring: 'text-yellow-400',
    expired:  'text-red-400',
  };
  const counts = { Formação: 0, Reciclagem: 0 };
  turma.students.forEach((s) => {
    if (s.courseType in counts) counts[s.courseType as keyof typeof counts]++;
  });

  return (
    <button
      onClick={onClick}
      style={accentStyle(validity.status)}
      className={`w-full flex items-center gap-4 px-5 py-3 bg-elitte-gray/90 border border-elitte-gold/10 hover:border-elitte-gold/30 rounded-xl text-left transition-all duration-200 hover:shadow-md ${hoverGlowColor(validity.status)} hover:-translate-y-0.5 group overflow-hidden`}
    >
      <div className="w-8 h-8 rounded-lg bg-elitte-red/10 border border-elitte-red/20 flex items-center justify-center flex-shrink-0">
        <GraduationCap className="w-4 h-4 text-elitte-red" />
      </div>

      {/* Company + date */}
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm truncate">{turma.companyName || 'Sem empresa'}</p>
        <p className="text-gray-500 text-xs">{fmtDate(turma.courseData.date)} · {turma.courseData.city || '—'}</p>
      </div>

      <span className="text-gray-500 text-xs flex items-center gap-1 flex-shrink-0">
        <Users className="w-3.5 h-3.5" />
        {turma.students.length}
      </span>

      {turma.courseData.workload && (
        <span className="text-gray-500 text-xs flex-shrink-0">{turma.courseData.workload}h</span>
      )}

      <div className="flex gap-1 flex-shrink-0">
        {counts['Formação'] > 0 && (
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-elitte-red/20 text-elitte-red border border-elitte-red/10">{counts['Formação']}F</span>
        )}
        {counts['Reciclagem'] > 0 && (
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-elitte-gold/20 text-elitte-gold border border-elitte-gold/10">{counts['Reciclagem']}R</span>
        )}
      </div>

      {validity.status && (
        <span className={`text-[10px] font-semibold flex-shrink-0 ${validityCls[validity.status] ?? 'text-gray-500'}`}>
          {validity.label}
        </span>
      )}

      <span className="text-[10px] text-elitte-gold/40 group-hover:text-elitte-gold transition-colors flex-shrink-0">→</span>
    </button>
  );
}

// ── SVG Illustrations ─────────────────────────────────────────────────────────

function EmptyIllustration() {
  return (
    <svg viewBox="0 0 140 120" className="w-36 h-32 mb-6" aria-hidden>
      {/* Certificate */}
      <rect x="40" y="30" width="60" height="75" rx="4" fill="none" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.35" />
      <rect x="44" y="34" width="52" height="67" rx="3" fill="none" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.25" />
      {/* Lines */}
      <line x1="52" y1="55" x2="88" y2="55" stroke="#C9A84C" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
      <line x1="52" y1="64" x2="88" y2="64" stroke="#C9A84C" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
      <line x1="52" y1="73" x2="78" y2="73" stroke="#C9A84C" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
      {/* Seal circle */}
      <circle cx="70" cy="90" r="9" fill="none" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.4" />
      <circle cx="70" cy="90" r="5" fill="none" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.35" />
      {/* Star-ish */}
      <circle cx="70" cy="90" r="2" fill="#C9A84C" fillOpacity="0.3" />
      {/* Graduation cap on top */}
      <path d="M55 28 L70 18 L85 28 L70 38 Z" fill="none" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.35" strokeLinejoin="round" />
      <line x1="85" y1="28" x2="85" y2="38" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.3" strokeLinecap="round" />
      {/* Glow dots */}
      <circle cx="35" cy="50" r="2" fill="#C9A84C" fillOpacity="0.2" />
      <circle cx="110" cy="70" r="1.5" fill="#CC0000" fillOpacity="0.2" />
      <circle cx="30" cy="85" r="1" fill="#C9A84C" fillOpacity="0.15" />
    </svg>
  );
}

function NoResultsIllustration() {
  return (
    <svg viewBox="0 0 120 100" className="w-28 h-24 mb-4" aria-hidden>
      {/* Magnifier */}
      <circle cx="48" cy="44" r="22" fill="none" stroke="#C9A84C" strokeWidth="2" strokeOpacity="0.3" />
      <circle cx="48" cy="44" r="15" fill="none" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.25" />
      <line x1="64" y1="60" x2="82" y2="78" stroke="#C9A84C" strokeWidth="3" strokeOpacity="0.3" strokeLinecap="round" />
      {/* X inside magnifier */}
      <line x1="41" y1="37" x2="55" y2="51" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.35" strokeLinecap="round" />
      <line x1="55" y1="37" x2="41" y2="51" stroke="#CC0000" strokeWidth="1.5" strokeOpacity="0.35" strokeLinecap="round" />
    </svg>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function TurmasHome() {
  const { turmas } = useTurmasCtx();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(loadView);

  const toggleView = () => {
    setViewMode((v) => {
      const next = v === 'grid' ? 'list' : 'grid';
      localStorage.setItem(VIEW_KEY, next);
      return next;
    });
  };

  const sorted = [...turmas].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const monthOptions = Array.from(
    new Set(sorted.map((t) => t.courseData.date?.slice(0, 7)).filter(Boolean))
  ).sort((a, b) => b.localeCompare(a));

  const companyOptions = Array.from(
    new Set(sorted.map((t) => t.companyName).filter(Boolean) as string[])
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const filtered = sorted.filter((t) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (t.companyName ?? '').toLowerCase().includes(q) ||
      (t.courseData.city ?? '').toLowerCase().includes(q);
    const matchesMonth =
      !monthFilter || t.courseData.date?.startsWith(monthFilter);
    const matchesCompany =
      !companyFilter || t.companyName === companyFilter;
    return matchesSearch && matchesMonth && matchesCompany;
  });

  const hasFilters = !!(search || monthFilter || companyFilter);

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6">
        <EmptyIllustration />
        <h1 className="text-white text-2xl font-bold mb-2 text-center font-cinzel tracking-wide">
          Sistema de Certificados
        </h1>
        <p className="text-gray-500 text-sm mb-10 text-center max-w-sm">
          Organize turmas de brigada de incêndio e gere certificados profissionais com facilidade.
        </p>
        <button
          onClick={() => navigate('/turma/nova')}
          className="btn-shimmer flex items-center gap-3 px-10 py-4 bg-elitte-red hover:bg-elitte-red-light text-white font-bold rounded-xl transition-colors shadow-lg shadow-elitte-red/30 text-base"
        >
          <Plus className="w-5 h-5" />
          Iniciar Nova Turma
        </button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-2xl font-bold font-cinzel tracking-wide">Turmas</h1>
          <p className="text-gray-500 text-sm mt-1">
            {filtered.length} de {sorted.length} turma{sorted.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            data-tour="view-toggle"
            onClick={toggleView}
            title={viewMode === 'grid' ? 'Modo lista' : 'Modo grade'}
            className="p-2 rounded-lg border border-elitte-gold/10 hover:border-elitte-gold/30 text-gray-500 hover:text-gray-200 transition-colors"
          >
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          </button>
          <button
            onClick={() => navigate('/turma/nova')}
            className="btn-shimmer flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white font-semibold rounded-lg transition-colors shadow-md shadow-elitte-red/20 text-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Turma
          </button>
        </div>
      </div>

      {/* ── Filter bar ── */}
      <div data-tour="turmas-filtros" className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por empresa ou cidade..."
            className="w-full pl-9 pr-9 py-2.5 bg-elitte-gray border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 appearance-none bg-elitte-gray border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-xl text-sm text-white focus:outline-none transition-colors cursor-pointer min-w-[160px]"
          >
            <option value="" style={{ background: '#1a1a1a' }}>Todos os meses</option>
            {monthOptions.map((m) => {
              const [y, mo] = m.split('-');
              const label = new Date(Number(y), Number(mo) - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
              return <option key={m} value={m} style={{ background: '#1a1a1a' }}>{label}</option>;
            })}
          </select>
        </div>

        {companyOptions.length > 0 && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="pl-9 pr-8 py-2.5 appearance-none bg-elitte-gray border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-xl text-sm text-white focus:outline-none transition-colors cursor-pointer min-w-[160px]"
            >
              <option value="" style={{ background: '#1a1a1a' }}>Todas as empresas</option>
              {companyOptions.map((name) => (
                <option key={name} value={name} style={{ background: '#1a1a1a' }}>{name}</option>
              ))}
            </select>
          </div>
        )}

        {hasFilters && (
          <button
            onClick={() => { setSearch(''); setMonthFilter(''); setCompanyFilter(''); }}
            className="flex items-center gap-1.5 px-4 py-2.5 text-gray-500 hover:text-gray-300 text-sm transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        )}
      </div>

      {filtered.length === 0 && sorted.length > 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-gray-600">
          <NoResultsIllustration />
          <p className="text-sm">Nenhuma turma encontrada para os filtros aplicados.</p>
          <button
            onClick={() => { setSearch(''); setMonthFilter(''); setCompanyFilter(''); }}
            className="mt-3 text-elitte-gold/60 hover:text-elitte-gold text-sm transition-colors"
          >
            Limpar filtros
          </button>
        </div>
      )}

      {/* ── Content ── */}
      {viewMode === 'grid' ? (
        <div data-tour="turmas-lista" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((turma) => (
            <TurmaCard key={turma.id} turma={turma} onClick={() => navigate(`/turma/${turma.id}`)} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((turma) => (
            <TurmaRow key={turma.id} turma={turma} onClick={() => navigate(`/turma/${turma.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}
