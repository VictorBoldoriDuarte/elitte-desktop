import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Building2,
  Layers,
  Eye,
  Flame,
} from 'lucide-react';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/curso', icon: BookOpen, label: 'Dados do Curso' },
  { to: '/alunos', icon: Users, label: 'Alunos' },
  { to: '/empresas', icon: Building2, label: 'Empresas' },
  { to: '/modelos', icon: Layers, label: 'Modelos' },
  { to: '/preview', icon: Eye, label: 'Pré-visualização' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-elitte-dark border-r border-elitte-gold/20 flex flex-col min-h-screen">
      {/* Brand */}
      <div className="flex flex-col items-center py-8 px-4 border-b border-elitte-gold/20">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-elitte-red/10 border-2 border-elitte-gold mb-3">
          <Flame className="w-8 h-8 text-elitte-gold" />
        </div>
        <span className="text-elitte-gold font-display font-bold text-base leading-tight text-center">
          Elitte Extintores
        </span>
        <span className="text-gray-400 text-xs mt-1 tracking-widest uppercase">Certificados</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-elitte-red text-white shadow-lg shadow-elitte-red/30'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-elitte-gold/20">
        <p className="text-gray-600 text-xs text-center">
          Brigada de Incêndio &copy; {new Date().getFullYear()}
        </p>
      </div>
    </aside>
  );
}
