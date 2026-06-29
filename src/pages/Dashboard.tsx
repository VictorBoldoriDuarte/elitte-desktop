import { useEffect, useState, ElementType } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTurmasCtx } from '../contexts/TurmasContext';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import {
  GraduationCap, Users, Building2, Award,
  Shield, Clock, Plus, ChevronRight,
  AlertTriangle, CheckCircle2, BarChart2, Trophy,
  FlameKindling, ShieldCheck, ShieldAlert, ShieldX, Wrench,
} from 'lucide-react';
import { ExtinguisherStats } from '../types/extinguisher';
import { Turma } from '../types/turma';

// ── Validity helpers ───────────────────────────────────────────────────────────

type ValidityStatus = 'expiring' | 'expired';

function getTurmaValidity(t: Turma): { status: ValidityStatus | 'valid' | null; daysLeft: number } {
  const date = t.courseData.date;
  const months = parseInt(t.courseData.validityMonths, 10);
  if (!date || !months) return { status: null, daysLeft: 0 };
  const expiry = new Date(date + 'T12:00');
  expiry.setMonth(expiry.getMonth() + months);
  const daysLeft = Math.floor((expiry.getTime() - Date.now()) / 86_400_000);
  if (daysLeft < 0) return { status: 'expired', daysLeft };
  if (daysLeft <= 30) return { status: 'expiring', daysLeft };
  return { status: 'valid', daysLeft };
}

// ── Last N months helper ───────────────────────────────────────────────────────

function getLast6Months(): { key: string; shortLabel: string; longLabel: string }[] {
  const result = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const shortLabel = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
    const longLabel  = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    result.push({ key, shortLabel, longLabel });
  }
  return result;
}

// ── Count-up animation ────────────────────────────────────────────────────────

function useCountUp(target: number, duration = 700): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target <= 0) { setCount(0); return; }
    const startTime = performance.now();
    let raf: number;
    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return count;
}

function AnimatedNumber({ value }: { value: string | number }) {
  const num = typeof value === 'number' ? value : parseInt(String(value), 10);
  const count = useCountUp(isNaN(num) ? 0 : num);
  if (typeof value !== 'number' && isNaN(num)) return <>{value}</>;
  return <>{count}</>;
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon, label, value, sub, color = 'gold',
}: {
  icon: ElementType; label: string; value: string | number; sub?: string;
  color?: 'gold' | 'red' | 'green' | 'blue';
}) {
  const cardBg = {
    gold:  'border-elitte-gold/20 from-elitte-gold/[0.07]',
    red:   'border-elitte-red/20  from-elitte-red/[0.07]',
    green: 'border-emerald-400/20 from-emerald-400/[0.07]',
    blue:  'border-sky-400/20     from-sky-400/[0.07]',
  };
  const iconRing = {
    gold:  'bg-elitte-gold/15 border-elitte-gold/25 text-elitte-gold',
    red:   'bg-elitte-red/15  border-elitte-red/25  text-elitte-red',
    green: 'bg-emerald-400/15 border-emerald-400/25 text-emerald-400',
    blue:  'bg-sky-400/15     border-sky-400/25     text-sky-400',
  };
  return (
    <div className={`rounded-xl border bg-gradient-to-br to-transparent p-5 ${cardBg[color]}`}>
      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center mb-4 ${iconRing[color]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-white text-3xl font-bold font-cinzel tabular-nums tracking-tight">
        <AnimatedNumber value={value} />
      </p>
      <p className="text-gray-400 text-sm mt-1">{label}</p>
      {sub && <p className="text-gray-600 text-xs mt-1">{sub}</p>}
    </div>
  );
}

// ── Bar chart ─────────────────────────────────────────────────────────────────

function MonthlyBarChart({ data }: { data: { key: string; shortLabel: string; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Alunos por Mês</h3>
        </div>
        <span className="text-gray-600 text-xs">{total} nos últimos 6 meses</span>
      </div>

      {total === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-gray-700">
          <BarChart2 className="w-8 h-8 mb-2 opacity-40" />
          <p className="text-xs">Nenhuma turma no período.</p>
        </div>
      ) : (
        <div className="flex items-end gap-3 h-36">
          {data.map((d) => {
            const heightPct = (d.count / max) * 100;
            return (
              <div key={d.key} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                {/* Value label */}
                <span className={`text-xs font-bold tabular-nums transition-opacity ${d.count > 0 ? 'text-white' : 'text-transparent'}`}>
                  {d.count}
                </span>
                {/* Bar */}
                <div className="w-full flex items-end justify-center" style={{ height: 88 }}>
                  <div
                    className="w-full rounded-t-lg transition-all duration-500 relative group"
                    style={{
                      height: `${Math.max(heightPct, d.count > 0 ? 4 : 0)}%`,
                      background: d.count > 0
                        ? 'linear-gradient(to top, #8B0000, #CC0000)'
                        : 'rgba(255,255,255,0.04)',
                      minHeight: d.count > 0 ? 4 : 0,
                    }}
                  >
                    {/* Tooltip */}
                    {d.count > 0 && (
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#111] border border-elitte-gold/20 text-white text-[10px] px-2 py-1 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        {d.count} aluno{d.count !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>
                {/* Month label */}
                <span className="text-[10px] text-gray-600 capitalize truncate w-full text-center">
                  {d.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Top companies ─────────────────────────────────────────────────────────────

function TopCompaniesCard({ data }: { data: { name: string; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);

  const MEDAL = ['🥇', '🥈', '🥉'];

  return (
    <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
      <div className="flex items-center gap-2 mb-5">
        <Trophy className="w-4 h-4 text-elitte-gold" />
        <h3 className="text-white font-semibold text-sm">Top Empresas</h3>
        <span className="text-gray-600 text-xs ml-auto">por alunos treinados</span>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-gray-700">
          <Building2 className="w-8 h-8 mb-2 opacity-40" />
          <p className="text-xs">Nenhuma empresa ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((d, i) => {
            const pct = (d.count / max) * 100;
            return (
              <div key={d.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm flex-shrink-0">{MEDAL[i] ?? `#${i + 1}`}</span>
                    <span className="text-gray-300 text-xs font-medium truncate">{d.name}</span>
                  </div>
                  <span className="text-white text-xs font-bold tabular-nums flex-shrink-0 ml-2">
                    {d.count}
                  </span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: i === 0
                        ? 'linear-gradient(to right, #8B0000, #CC0000)'
                        : i === 1
                        ? 'linear-gradient(to right, #8B6914, #C9A84C)'
                        : 'rgba(255,255,255,0.2)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface Stats {
  totalStudents: number;
  totalCompanies: number;
  totalCertificates: number;
  studentsWithFormation: number;
  studentsWithReciclagem: number;
  totalWorkloadHours: number;
  totalCourses: number;
}

interface DbMonthRow { month: string; count: number; }
interface DbCompanyRow { company_name: string; total: number; }

function fmtDate(iso: string): string {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { turmas } = useTurmasCtx();
  const { companies } = useCompaniesCtx();
  const navigate = useNavigate();

  const [stats, setStats] = useState<Stats | null>(null);
  const [dbMonthly, setDbMonthly] = useState<DbMonthRow[]>([]);
  const [dbTopCompanies, setDbTopCompanies] = useState<DbCompanyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [extStats, setExtStats] = useState<ExtinguisherStats>({ total: 0, valid: 0, expiring: 0, urgent: 0, expired: 0, maintenance: 0 });

  useEffect(() => {
    (async () => {
      try {
        if (window.electronAPI) {
          const [s, monthly, topCo, es] = await Promise.all([
            window.electronAPI.db.getDashboardStats(),
            window.electronAPI.db.getMonthlyStats(),
            window.electronAPI.db.getTopCompanies(),
            window.electronAPI.db.getExtinguisherStats(),
          ]);
          setStats(s);
          setDbMonthly(monthly || []);
          setDbTopCompanies(topCo || []);
          setExtStats(es);
        }
      } catch { /* sem Electron */ }
      finally { setLoading(false); }
    })();
  }, []);

  const recent = [...turmas]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  const expiringTurmas = turmas
    .map((t) => ({ t, ...getTurmaValidity(t) }))
    .filter((x) => x.status === 'expiring' || x.status === 'expired')
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const totalStudentsLocal = turmas.reduce((sum, t) => sum + t.students.length, 0);

  // ── Monthly chart data ─────────────────────────────────────────────────────
  // Build from turmas (course date) — always available; supplement with DB if populated
  const last6 = getLast6Months();

  const turmaMonthCounts = turmas.reduce((acc, t) => {
    if (!t.courseData.date) return acc;
    const m = t.courseData.date.slice(0, 7);
    acc[m] = (acc[m] || 0) + t.students.length;
    return acc;
  }, {} as Record<string, number>);

  // If DB has data (generated certs), use that; otherwise use turma students by month
  const dbMonthMap = dbMonthly.reduce((acc, r) => {
    acc[r.month] = r.count;
    return acc;
  }, {} as Record<string, number>);

  const hasDbData = dbMonthly.length > 0;

  const monthlyChartData = last6.map(({ key, shortLabel }) => ({
    key,
    shortLabel,
    count: hasDbData ? (dbMonthMap[key] ?? 0) : (turmaMonthCounts[key] ?? 0),
  }));

  // ── Top companies data ─────────────────────────────────────────────────────
  // DB top companies (generated certs) preferred; fallback to turma student counts
  let topCompaniesData: { name: string; count: number }[];

  if (hasDbData && dbTopCompanies.length > 0) {
    topCompaniesData = dbTopCompanies.map((r) => ({ name: r.company_name, count: r.total }));
  } else {
    const turmaCompanyCounts = turmas.reduce((acc, t) => {
      const name = t.companyName || 'Sem empresa';
      acc[name] = (acc[name] || 0) + t.students.length;
      return acc;
    }, {} as Record<string, number>);
    topCompaniesData = Object.entries(turmaCompanyCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold font-cinzel tracking-wide">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Visão geral do sistema</p>
        </div>
        <button
          onClick={() => navigate('/turma/nova')}
          className="btn-shimmer flex items-center gap-2 px-4 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold rounded-lg transition-colors shadow-md shadow-elitte-red/20"
        >
          <Plus className="w-4 h-4" />
          Nova Turma
        </button>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-white/5 p-5 space-y-3">
              <div className="skeleton h-5 w-5 rounded" />
              <div className="skeleton h-7 w-16 rounded" />
              <div className="skeleton h-3 w-28 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div data-tour="dashboard-stats" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={GraduationCap} label="Turmas criadas"         value={turmas.length}          color="red"   />
          <StatCard icon={Users}         label="Alunos (turmas ativas)" value={totalStudentsLocal}     color="gold"  />
          <StatCard icon={Building2}     label="Empresas cadastradas"   value={companies.length}       color="blue"  />
          <StatCard
            icon={Award}
            label="Certificados gerados"
            value={stats?.totalCertificates ?? '—'}
            sub={stats ? `${stats.totalStudents} alunos no histórico` : undefined}
            color="green"
          />
        </div>
      )}

      {/* ── Charts row ── */}
      <div data-tour="dashboard-chart" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MonthlyBarChart data={monthlyChartData} />
        <TopCompaniesCard data={topCompaniesData} />
      </div>

      {/* Breakdown row */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-4 h-4 text-elitte-gold" />
              <h3 className="text-white font-semibold text-sm">Tipos de Curso</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Formação',   val: stats.studentsWithFormation,  color: 'bg-elitte-red' },
                { label: 'Reciclagem', val: stats.studentsWithReciclagem, color: 'bg-elitte-gold' },
              ].map(({ label, val, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{label}</span>
                    <span className="text-white font-medium">{val}</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{ width: `${stats.totalStudents ? (val / stats.totalStudents) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-elitte-gold" />
              <h3 className="text-white font-semibold text-sm">Carga Horária Total</h3>
            </div>
            <p className="text-white text-3xl font-bold">{stats.totalWorkloadHours}h</p>
            <p className="text-gray-500 text-xs mt-1">de treinamento registrado</p>
          </div>

          <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
            <div className="flex items-center gap-2 mb-3">
              <GraduationCap className="w-4 h-4 text-elitte-gold" />
              <h3 className="text-white font-semibold text-sm">Cursos Realizados</h3>
            </div>
            <p className="text-white text-3xl font-bold">{stats.totalCourses}</p>
            <p className="text-gray-500 text-xs mt-1">registros no banco de dados</p>
          </div>
        </div>
      )}

      {/* ── Extinguishers panel ── */}
      {extStats.total > 0 && (
        <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <FlameKindling className="w-4 h-4 text-orange-400" />
              <h3 className="text-white font-semibold text-sm">Extintores</h3>
              <span className="text-gray-600 text-xs ml-1">{extStats.total} cadastrados</span>
            </div>
            <button
              onClick={() => navigate('/extintores')}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-elitte-gold transition-colors"
            >
              Ver todos <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-8">
            {/* Ring chart */}
            <div className="flex-shrink-0">
              <ExtDonutChart stats={extStats} />
            </div>

            {/* Status breakdown */}
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <ExtMiniCard icon={ShieldCheck} label="Válidos" value={extStats.valid} color="emerald" />
              <ExtMiniCard icon={Clock} label="A vencer" value={extStats.expiring} color="yellow" />
              <ExtMiniCard icon={ShieldAlert} label="Urgente" value={extStats.urgent} color="orange" />
              <ExtMiniCard icon={ShieldX} label="Vencidos" value={extStats.expired} color="red" />
              <ExtMiniCard icon={Wrench} label="Manutenção" value={extStats.maintenance} color="rose" />
              <button
                onClick={() => navigate('/extintores')}
                className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-elitte-gold/20 hover:border-elitte-gold/40 text-gray-500 hover:text-elitte-gold text-xs transition-colors p-3"
              >
                <Plus className="w-3.5 h-3.5" /> Cadastrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Expiring certificates ── */}
      {expiringTurmas.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            <h2 className="text-white font-semibold">Certificados Vencendo</h2>
            <span className="text-[10px] bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 px-2 py-0.5 rounded-full font-bold">
              {expiringTurmas.length}
            </span>
          </div>
          <div className="space-y-2">
            {expiringTurmas.map(({ t, status, daysLeft }) => {
              const isExpired = status === 'expired';
              return (
                <button
                  key={t.id}
                  onClick={() => navigate(`/turma/${t.id}`)}
                  className={`w-full flex items-center justify-between px-5 py-3.5 rounded-xl border text-left transition-all hover:shadow-md group ${
                    isExpired
                      ? 'bg-red-900/10 border-red-900/30 hover:border-red-700/50'
                      : 'bg-yellow-900/10 border-yellow-900/30 hover:border-yellow-600/50'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isExpired ? 'bg-red-500' : 'bg-yellow-400 animate-pulse'}`} />
                    <div className="min-w-0">
                      <p className="text-white font-medium text-sm truncate">{t.companyName || 'Sem empresa'}</p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        {t.students.length} aluno{t.students.length !== 1 ? 's' : ''} ·{' '}
                        {t.courseData.city && `${t.courseData.city} · `}
                        {t.courseData.date && fmtDate(t.courseData.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                      isExpired
                        ? 'text-red-400 bg-red-400/10 border-red-400/20'
                        : 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
                    }`}>
                      {isExpired
                        ? `Venceu há ${Math.abs(daysLeft)}d`
                        : daysLeft === 0 ? 'Vence hoje' : `Vence em ${daysLeft}d`}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-300 transition-colors" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {turmas.length > 0 && expiringTurmas.length === 0 && (
        <div className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-emerald-900/10 border border-emerald-900/30">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <p className="text-emerald-400 text-sm font-medium">Todos os certificados estão dentro da validade.</p>
        </div>
      )}

      {/* Extinguisher critical alert */}
      {extStats.total > 0 && (extStats.expired > 0 || extStats.urgent > 0) && (
        <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-red-900/15 border border-red-500/25">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">
            <strong>Atenção:</strong>
            {extStats.expired > 0 && ` ${extStats.expired} extintor${extStats.expired !== 1 ? 'es' : ''} vencido${extStats.expired !== 1 ? 's' : ''}`}
            {extStats.expired > 0 && extStats.urgent > 0 && ' e'}
            {extStats.urgent > 0 && ` ${extStats.urgent} com recarga urgente`}.
            {' '}<button onClick={() => navigate('/extintores')} className="underline hover:text-white transition-colors">Regularizar</button>
          </p>
        </div>
      )}

      {/* Recent turmas */}
      {recent.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Turmas Recentes</h2>
            <button
              onClick={() => navigate('/turmas')}
              className="flex items-center gap-1 text-gray-500 hover:text-gray-300 text-xs transition-colors"
            >
              Ver todas <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {recent.map((turma) => (
              <button
                key={turma.id}
                onClick={() => navigate(`/turma/${turma.id}`)}
                className="bg-elitte-gray border border-elitte-gold/10 hover:border-elitte-gold/30 rounded-xl p-4 text-left transition-all hover:shadow-md"
              >
                <p className="text-white font-semibold text-sm truncate">
                  {turma.companyName || 'Sem empresa'}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-gray-500 text-xs">{fmtDate(turma.courseData.date)}</span>
                  <span className="text-gray-600 text-xs">·</span>
                  <span className="text-gray-500 text-xs">
                    {turma.students.length} aluno{turma.students.length !== 1 ? 's' : ''}
                  </span>
                  {turma.courseData.workload && (
                    <>
                      <span className="text-gray-600 text-xs">·</span>
                      <span className="text-gray-500 text-xs">{turma.courseData.workload}h</span>
                    </>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Extinguisher donut chart ──────────────────────────────────────────────────

function ExtDonutChart({ stats }: { stats: ExtinguisherStats }) {
  const size = 120;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { value: stats.valid,       color: '#34d399' },
    { value: stats.expiring,    color: '#facc15' },
    { value: stats.urgent,      color: '#fb923c' },
    { value: stats.expired,     color: '#f87171' },
    { value: stats.maintenance, color: '#e11d48' },
  ].filter(s => s.value > 0);

  const total = stats.total || 1;
  let offset = 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const dash = pct * circumference;
          const gap = circumference - dash;
          const currentOffset = offset;
          offset += dash;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-currentOffset}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-white text-2xl font-bold">{stats.total}</span>
        <span className="text-gray-500 text-[10px] uppercase tracking-wider">Total</span>
      </div>
    </div>
  );
}

function ExtMiniCard({ icon: Icon, label, value, color }: { icon: ElementType; label: string; value: number; color: string }) {
  const styles: Record<string, string> = {
    emerald: 'text-emerald-400 bg-emerald-400/8 border-emerald-400/15',
    yellow:  'text-yellow-400 bg-yellow-400/8 border-yellow-400/15',
    orange:  'text-orange-400 bg-orange-400/8 border-orange-400/15',
    red:     'text-red-400 bg-red-400/8 border-red-400/15',
    rose:    'text-rose-500 bg-rose-500/8 border-rose-500/15',
  };
  return (
    <div className={`flex items-center gap-3 rounded-lg border p-3 ${styles[color] ?? styles.emerald}`}>
      <Icon className="w-4 h-4 opacity-70 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-white text-lg font-bold leading-none">{value}</p>
        <p className="text-xs opacity-70 mt-0.5 truncate">{label}</p>
      </div>
    </div>
  );
}
