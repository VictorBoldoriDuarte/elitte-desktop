import { useState, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Plus, GraduationCap, Calendar, Users, LayoutDashboard,
  Search, X, Settings, ChevronLeft, ChevronRight, FlameKindling,
  Home, Building2, PenTool, Award,
} from 'lucide-react';
import { useTurmasCtx } from '../../contexts/TurmasContext';
import { useExtinguisherStats } from '../../hooks/useExtinguisherStats';
import { useSystemSettings } from '../../hooks/useSystemSettings';
import { Turma } from '../../types/turma';
import logo from '../../assets/elitte-logo.png';

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtDate(iso: string): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso + 'T12:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
  } catch { return iso; }
}

function getAlertLevel(t: Turma): 'expired' | 'expiring' | null {
  const date = t.courseData.date;
  const months = parseInt(t.courseData.validityMonths, 10);
  if (!date || !months) return null;
  const expiry = new Date(date + 'T12:00');
  expiry.setMonth(expiry.getMonth() + months);
  const daysLeft = Math.floor((expiry.getTime() - Date.now()) / 86_400_000);
  if (daysLeft < 0) return 'expired';
  if (daysLeft <= 30) return 'expiring';
  return null;
}

const SIDEBAR_KEY = 'elitte_sidebar_collapsed';

// ── Component ─────────────────────────────────────────────────────────────────

export default function AppSidebar() {
  const { turmas } = useTurmasCtx();
  const navigate = useNavigate();
  const { settings } = useSystemSettings();
  const companyDisplay = settings.companyDisplay || 'Elitte Extintores';
  const extStats = useExtinguisherStats();
  const extAlertCount = extStats.expired + extStats.urgent + extStats.maintenance;

  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === 'true');
  const [sidebarSearch, setSidebarSearch] = useState('');

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, String(next));
      return next;
    });
  };

  const sorted = useMemo(() => [...turmas].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [turmas]);
  const sidebarTurmas = useMemo(() => {
    if (!sidebarSearch.trim()) return sorted;
    const q = sidebarSearch.toLowerCase();
    return sorted.filter((t) =>
      (t.companyName ?? '').toLowerCase().includes(q) ||
      (t.courseData.city ?? '').toLowerCase().includes(q)
    );
  }, [sorted, sidebarSearch]);

  // Alert counts for badge
  const alertCount = turmas.filter((t) => getAlertLevel(t) !== null).length;
  const expiredCount = turmas.filter((t) => getAlertLevel(t) === 'expired').length;

  // Nav item class builder
  const navCls = (isActive: boolean) => [
    'flex items-center py-2 rounded-lg text-sm transition-all duration-150 group relative',
    collapsed ? 'justify-center px-2' : 'gap-2.5 px-3',
    isActive
      ? collapsed
        ? 'bg-elitte-red/20 text-white'
        : 'bg-elitte-red/15 text-white [box-shadow:inset_3px_0_0_#CC0000]'
      : 'text-gray-500 hover:bg-white/5 hover:text-gray-200',
  ].join(' ');

  const label = (text: string) => (
    <span
      className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${
        collapsed ? 'max-w-0 opacity-0' : 'max-w-[160px] opacity-100'
      }`}
    >
      {text}
    </span>
  );

  // Tooltip for collapsed mode (native title)
  const tip = (text: string) => (collapsed ? text : undefined);

  return (
    <aside
      className={`${
        collapsed ? 'w-[52px]' : 'w-56'
      } bg-elitte-dark border-r border-elitte-gold/20 flex flex-col h-full transition-all duration-200 ease-out overflow-hidden`}
    >
      {/* ── Brand ────────────────────────────────────────────────────────── */}
      <div
        data-tour="sidebar-brand"
        className="flex flex-col items-center px-2 pt-4 pb-3 flex-shrink-0 relative"
        style={{ background: 'linear-gradient(180deg, rgba(204,0,0,0.09) 0%, rgba(26,26,26,0) 100%)' }}
      >
        <img
          src={logo}
          alt="Elitte"
          draggable={false}
          className={`object-contain transition-all duration-200 ${
            collapsed ? 'w-8 h-8' : 'w-20 h-20'
          }`}
        />
        <div
          className={`overflow-hidden transition-all duration-200 text-center ${
            collapsed ? 'max-h-0 opacity-0' : 'max-h-16 opacity-100'
          }`}
        >
          <p className="text-elitte-gold font-bold text-sm leading-tight mt-2 tracking-wide font-cinzel">
            {companyDisplay}
          </p>
          <p className="text-gray-500 text-[10px] tracking-widest mt-0.5 uppercase">
            Sistema de Gestão
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-elitte-gold/30 to-transparent" />
      </div>

      {/* ── Navigation ─────────────────────────────────────────────────── */}
      <div className="px-2 pt-3 pb-1 flex-shrink-0 space-y-0.5">
        <NavLink to="/" end data-tour="nav-inicio" title={tip('Início')}
          className={({ isActive }) => navCls(isActive)}>
          <Home className="w-4 h-4 flex-shrink-0" />
          {label('Início')}
        </NavLink>
        <NavLink to="/dashboard" data-tour="nav-dashboard" title={tip('Dashboard')}
          className={({ isActive }) => navCls(isActive)}>
          <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
          {label('Dashboard')}
        </NavLink>
      </div>

      <div className="mx-3 my-1.5 h-px flex-shrink-0 bg-gradient-to-r from-elitte-gold/20 via-elitte-gold/8 to-transparent" />

      <div className="px-2 py-0.5 flex-shrink-0 space-y-0.5">
        <NavLink to="/turmas" data-tour="nav-turmas" title={tip('Turmas')}
          className={({ isActive }) => navCls(isActive)}>
          <GraduationCap className="w-4 h-4 flex-shrink-0" />
          {label('Turmas')}
          {alertCount > 0 && (
            <span className={`flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none
              ${expiredCount > 0 ? 'bg-red-400/20 text-red-400 border border-red-400/20' : 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/20'}
              ${collapsed ? 'absolute -top-0.5 -right-0.5' : 'ml-auto'}`}>
              {alertCount}
            </span>
          )}
        </NavLink>
        <NavLink to="/alunos" data-tour="nav-alunos" title={tip('Alunos')}
          className={({ isActive }) => navCls(isActive)}>
          <Users className="w-4 h-4 flex-shrink-0" />
          {label('Alunos')}
        </NavLink>
        <NavLink to="/empresas" data-tour="nav-empresas" title={tip('Empresas')}
          className={({ isActive }) => navCls(isActive)}>
          <Building2 className="w-4 h-4 flex-shrink-0" />
          {label('Empresas')}
        </NavLink>
        <NavLink to="/assinantes" data-tour="nav-assinantes" title={tip('Assinantes')}
          className={({ isActive }) => navCls(isActive)}>
          <PenTool className="w-4 h-4 flex-shrink-0" />
          {label('Assinantes')}
        </NavLink>
      </div>

      <div className="mx-3 my-1.5 h-px flex-shrink-0 bg-gradient-to-r from-orange-500/20 via-orange-500/5 to-transparent" />

      <div className="px-2 py-0.5 flex-shrink-0 space-y-0.5">
        <NavLink to="/extintores" data-tour="nav-extintores" title={tip('Extintores')}
          className={({ isActive }) => navCls(isActive)}>
          <FlameKindling className="w-4 h-4 flex-shrink-0" />
          {label('Extintores')}
          {extAlertCount > 0 && (
            <span className={`flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none bg-orange-400/20 text-orange-400 border border-orange-400/20 ${collapsed ? 'absolute -top-0.5 -right-0.5' : 'ml-auto'}`}>
              {extAlertCount}
            </span>
          )}
        </NavLink>
        <NavLink to="/certificados-ext" data-tour="nav-cert-ext" title={tip('Certificados')}
          className={({ isActive }) => navCls(isActive)}>
          <Award className="w-4 h-4 flex-shrink-0" />
          {label('Certificados')}
        </NavLink>
      </div>

      <div className="mx-3 my-1.5 h-px flex-shrink-0 bg-gradient-to-r from-white/8 via-white/3 to-transparent" />

      <div className="px-2 pb-1 flex-shrink-0">
        <NavLink to="/configuracoes" data-tour="nav-configuracoes" title={tip('Sistema')}
          className={({ isActive }) => navCls(isActive)}>
          <Settings className="w-4 h-4 flex-shrink-0" />
          {label('Sistema')}
        </NavLink>
      </div>

      {/* ── Gradient divider ─────────────────────────────────────────────── */}
      <div className="mx-2 my-1 h-px flex-shrink-0 bg-gradient-to-r from-transparent via-elitte-gold/10 to-transparent" />

      {/* ── Sidebar search + turma list (hidden when collapsed) ──────────── */}
      <div
        className={`flex flex-col min-h-0 flex-1 transition-all duration-200 overflow-hidden ${
          collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {sorted.length > 0 && (
          <div className="px-2 pb-1 flex-shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-600 pointer-events-none" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Filtrar turmas..."
                className="w-full pl-7 pr-6 py-1.5 bg-white/[0.04] border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-lg text-white text-[11px] placeholder-gray-700 focus:outline-none transition-colors"
              />
              {sidebarSearch && (
                <button
                  onClick={() => setSidebarSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-700 hover:text-gray-400"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <div data-tour="sidebar-turmas-list" className="flex-1 overflow-y-auto px-2 py-1 min-h-0">
          {sorted.length === 0 ? (
            <div className="text-center py-6">
              <GraduationCap className="w-5 h-5 text-gray-700 mx-auto mb-1" />
              <p className="text-gray-700 text-[10px]">Nenhuma turma</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {sidebarTurmas.length === 0 && sidebarSearch && (
                <p className="text-gray-700 text-[10px] text-center py-3">Nenhum resultado</p>
              )}
              {sidebarTurmas.map((turma) => {
                const alert = getAlertLevel(turma);
                return (
                  <NavLink
                    key={turma.id}
                    to={`/turma/${turma.id}`}
                    className={({ isActive }) =>
                      `block px-2.5 py-2 rounded-lg transition-all ${
                        isActive
                          ? 'bg-elitte-gold/10 border border-elitte-gold/20 text-white'
                          : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
                      }`
                    }
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <p className="text-xs font-medium truncate leading-tight flex-1 min-w-0">
                        {turma.companyName || 'Sem empresa'}
                      </p>
                      {alert === 'expired' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" title="Vencido" />
                      )}
                      {alert === 'expiring' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" title="Vencendo" />
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 mt-0.5">
                      <span className="text-[10px] text-gray-700 flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        {fmtDate(turma.courseData.date)}
                      </span>
                      <span className="text-[10px] text-gray-700 flex items-center gap-1">
                        <Users className="w-2.5 h-2.5" />
                        {turma.students.length}
                      </span>
                    </div>
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── When collapsed: spacer to push footer down ───────────────────── */}
      {collapsed && <div className="flex-1" />}

      {/* ── Gradient divider ─────────────────────────────────────────────── */}
      <div className="mx-2 my-1 h-px flex-shrink-0 bg-gradient-to-r from-transparent via-elitte-gold/12 to-transparent" />

      {/* ── Footer: collapse toggle + version ───────────────────────────── */}
      <div className={`px-2 pb-3 flex-shrink-0 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <p className="text-gray-800 text-[9px] tracking-wider uppercase">v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'}</p>
        )}
        <button
          onClick={toggle}
          title={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
          className="p-1.5 rounded-lg text-gray-700 hover:text-gray-400 hover:bg-white/5 transition-all"
        >
          {collapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </aside>
  );
}
