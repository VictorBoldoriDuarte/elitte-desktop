import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTurmasCtx } from '../contexts/TurmasContext';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import { ExtinguisherStats } from '../types/extinguisher';
import { Turma } from '../types/turma';
import {
  GraduationCap, FlameKindling, Users, Building2, Plus,
  ChevronRight, Award, Shield, AlertTriangle, Clock,
  LayoutDashboard, ArrowRight, CheckCircle2, Calendar,
} from 'lucide-react';

function useCountUp(target: number, duration = 600): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target <= 0) { setCount(0); return; }
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return count;
}

function getTurmaStatus(t: Turma) {
  const date = t.courseData.date;
  const months = parseInt(t.courseData.validityMonths, 10);
  if (!date || !months) return null;
  const expiry = new Date(date + 'T12:00');
  expiry.setMonth(expiry.getMonth() + months);
  const days = Math.floor((expiry.getTime() - Date.now()) / 86_400_000);
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring';
  return 'valid';
}

function fmtDate(iso: string) {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

export default function HomePage() {
  const { turmas } = useTurmasCtx();
  const { companies } = useCompaniesCtx();
  const navigate = useNavigate();
  const [extStats, setExtStats] = useState<ExtinguisherStats>({ total: 0, valid: 0, expiring: 0, urgent: 0, expired: 0, maintenance: 0 });

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.db.getExtinguisherStats().then(setExtStats).catch(() => {});
    }
  }, []);

  const totalStudents = turmas.reduce((s, t) => s + t.students.length, 0);
  const turmaAlerts = turmas.filter(t => { const v = getTurmaStatus(t); return v === 'expired' || v === 'expiring'; }).length;
  const extAlerts = extStats.expired + extStats.urgent + extStats.maintenance;
  const allGood = turmaAlerts === 0 && extAlerts === 0 && (turmas.length > 0 || extStats.total > 0);

  const recent = [...turmas].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);

  const cTurmas = useCountUp(turmas.length);
  const cStudents = useCountUp(totalStudents);
  const cCompanies = useCountUp(companies.length);
  const cExt = useCountUp(extStats.total);

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold font-cinzel tracking-wide">Painel Geral</h1>
          <p className="text-gray-500 text-sm mt-0.5">Visão rápida do sistema</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/turma/nova')}
            className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg shadow-md shadow-elitte-red/20 transition-colors">
            <Plus className="w-4 h-4" /> Nova Turma
          </button>
          <button onClick={() => navigate('/extintores')}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 text-sm font-medium rounded-lg border border-orange-500/20 transition-colors">
            <Plus className="w-4 h-4" /> Cadastrar Extintor
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat icon={GraduationCap} value={cTurmas} label="Turmas" color="red" onClick={() => navigate('/turmas')} className="card-enter" />
        <MiniStat icon={Users} value={cStudents} label="Alunos" color="gold" onClick={() => navigate('/alunos')} className="card-enter" />
        <MiniStat icon={Building2} value={cCompanies} label="Empresas" color="blue" onClick={() => navigate('/empresas')} className="card-enter" />
        <MiniStat icon={FlameKindling} value={cExt} label="Extintores" color="orange" onClick={() => navigate('/extintores')} className="card-enter" />
      </div>

      {/* Status bar */}
      {allGood && (
        <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-emerald-900/10 border border-emerald-900/30">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <p className="text-emerald-400 text-sm font-medium">Tudo em dia — nenhuma pendência no sistema.</p>
        </div>
      )}

      {(turmaAlerts > 0 || extAlerts > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {turmaAlerts > 0 && (
            <button onClick={() => navigate('/turmas')}
              className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-yellow-900/10 border border-yellow-500/20 hover:border-yellow-500/40 text-left transition-colors">
              <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-yellow-300 text-sm font-medium">{turmaAlerts} certificado{turmaAlerts !== 1 ? 's' : ''} vencendo</p>
                <p className="text-gray-600 text-xs">Clique para ver turmas</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-700" />
            </button>
          )}
          {extAlerts > 0 && (
            <button onClick={() => navigate('/extintores')}
              className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-red-900/10 border border-red-500/20 hover:border-red-500/40 text-left transition-colors">
              <FlameKindling className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-300 text-sm font-medium">{extAlerts} extintor{extAlerts !== 1 ? 'es' : ''} com pendência</p>
                <p className="text-gray-600 text-xs">Clique para regularizar</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-700" />
            </button>
          )}
        </div>
      )}

      {/* Two modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Brigada */}
        <div className="bg-elitte-gray rounded-2xl border border-elitte-gold/10 overflow-hidden">
          <div className="p-5 pb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-elitte-red/15 border border-elitte-red/20 flex items-center justify-center">
                <GraduationCap className="w-4.5 h-4.5 text-elitte-red" />
              </div>
              <div className="flex-1">
                <h2 className="text-white font-bold text-sm">Brigada de Incêndio</h2>
                <p className="text-gray-600 text-xs">Turmas, alunos e certificados</p>
              </div>
              <button onClick={() => navigate('/turmas')} className="text-gray-600 hover:text-elitte-gold transition-colors">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {recent.length > 0 ? (
              <div className="space-y-2">
                {recent.map(t => {
                  const status = getTurmaStatus(t);
                  return (
                    <button key={t.id} onClick={() => navigate(`/turma/${t.id}`)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.05] border border-transparent hover:border-elitte-gold/10 text-left transition-all">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${status === 'expired' ? 'bg-red-400' : status === 'expiring' ? 'bg-yellow-400' : 'bg-emerald-400'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium truncate">{t.companyName || 'Sem empresa'}</p>
                        <p className="text-gray-600 text-[10px]">{t.students.length} alunos · {fmtDate(t.courseData.date)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-600 text-xs">Nenhuma turma criada</p>
                <button onClick={() => navigate('/turma/nova')} className="text-elitte-red text-xs mt-1 hover:underline">Criar primeira turma</button>
              </div>
            )}
          </div>
          <button onClick={() => navigate('/turmas')}
            className="w-full flex items-center justify-center gap-2 py-2.5 border-t border-white/[0.04] text-gray-500 hover:text-white hover:bg-white/[0.03] text-xs transition-colors">
            Ver todas as turmas <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Extintores */}
        <div className="bg-elitte-gray rounded-2xl border border-elitte-gold/10 overflow-hidden">
          <div className="p-5 pb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-orange-500/15 border border-orange-500/20 flex items-center justify-center">
                <FlameKindling className="w-4.5 h-4.5 text-orange-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-white font-bold text-sm">Extintores</h2>
                <p className="text-gray-600 text-xs">Controle, validade e certificados</p>
              </div>
              <button onClick={() => navigate('/extintores')} className="text-gray-600 hover:text-orange-400 transition-colors">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {extStats.total > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                <StatusPill label="Válidos" value={extStats.valid} color="emerald" />
                <StatusPill label="A vencer" value={extStats.expiring} color="yellow" />
                <StatusPill label="Urgente" value={extStats.urgent} color="orange" />
                <StatusPill label="Vencidos" value={extStats.expired} color="red" />
                <StatusPill label="Manutenção" value={extStats.maintenance} color="rose" />
                <div className="flex items-center justify-center rounded-lg border border-dashed border-elitte-gold/15 text-gray-600 text-[10px]">
                  {extStats.total} total
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-600 text-xs">Nenhum extintor cadastrado</p>
                <button onClick={() => navigate('/extintores')} className="text-orange-400 text-xs mt-1 hover:underline">Cadastrar primeiro</button>
              </div>
            )}
          </div>
          <button onClick={() => navigate('/extintores')}
            className="w-full flex items-center justify-center gap-2 py-2.5 border-t border-white/[0.04] text-gray-500 hover:text-white hover:bg-white/[0.03] text-xs transition-colors">
            Abrir controle de extintores <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick links */}
      <div className="flex flex-wrap gap-2">
        <QuickLink icon={LayoutDashboard} label="Dashboard completo" onClick={() => navigate('/dashboard')} />
        <QuickLink icon={Building2} label="Gerenciar empresas" onClick={() => navigate('/empresas')} />
        <QuickLink icon={Users} label="Consultar alunos" onClick={() => navigate('/alunos')} />
        <QuickLink icon={Award} label="Modelos de certificado" onClick={() => navigate('/configuracoes')} />
      </div>

      {/* Empty state */}
      {turmas.length === 0 && extStats.total === 0 && companies.length === 0 && (
        <div className="text-center py-8">
          <div className="w-14 h-14 rounded-2xl bg-elitte-gold/10 border border-elitte-gold/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-elitte-gold" />
          </div>
          <h3 className="text-white font-bold text-lg mb-1">Bem-vindo ao Elitte Extintores</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Comece cadastrando uma empresa, depois crie turmas de brigada ou registre extintores.
          </p>
        </div>
      )}
    </div>
  );
}

function MiniStat({ icon: Icon, value, label, color, onClick, className = '' }: { icon: any; value: number; label: string; color: string; onClick: () => void; className?: string }) {
  const ring: Record<string, string> = {
    red:    'bg-elitte-red/12 border-elitte-red/20 text-elitte-red',
    gold:   'bg-elitte-gold/12 border-elitte-gold/20 text-elitte-gold',
    blue:   'bg-sky-400/12 border-sky-400/20 text-sky-400',
    orange: 'bg-orange-400/12 border-orange-400/20 text-orange-400',
  };
  const border: Record<string, string> = {
    red:    'border-elitte-red/10 hover:border-elitte-red/30',
    gold:   'border-elitte-gold/10 hover:border-elitte-gold/30',
    blue:   'border-sky-400/10 hover:border-sky-400/30',
    orange: 'border-orange-400/10 hover:border-orange-400/30',
  };
  return (
    <button onClick={onClick} className={`bg-elitte-gray rounded-xl border p-4 text-left transition-all hover:shadow-md ${border[color]} ${className}`}>
      <div className={`w-8 h-8 rounded-lg border flex items-center justify-center mb-3 ${ring[color]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-white text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-gray-500 text-xs mt-0.5">{label}</p>
    </button>
  );
}

function StatusPill({ label, value, color }: { label: string; value: number; color: string }) {
  const styles: Record<string, string> = {
    emerald: 'bg-emerald-400/8 border-emerald-400/15 text-emerald-400',
    yellow:  'bg-yellow-400/8 border-yellow-400/15 text-yellow-400',
    orange:  'bg-orange-400/8 border-orange-400/15 text-orange-400',
    red:     'bg-red-400/8 border-red-400/15 text-red-400',
    rose:    'bg-rose-500/8 border-rose-500/15 text-rose-500',
  };
  return (
    <div className={`flex items-center justify-between px-3 py-2 rounded-lg border ${styles[color]}`}>
      <span className="text-[10px] opacity-80">{label}</span>
      <span className="text-sm font-bold text-white">{value}</span>
    </div>
  );
}

function QuickLink({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:border-elitte-gold/20 hover:bg-white/[0.04] text-gray-500 hover:text-gray-300 text-xs transition-all">
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}
