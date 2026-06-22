import { useLocation } from 'react-router-dom';
import { Flame } from 'lucide-react';

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/curso': 'Dados Gerais do Curso',
  '/alunos': 'Cadastro de Alunos',
  '/modelos': 'Modelos de Certificado',
  '/preview': 'Pré-visualização & Geração de PDF',
};

export default function Header() {
  const { pathname } = useLocation();
  const title = titles[pathname] ?? 'Elitte Extintores';

  return (
    <header className="h-16 bg-elitte-dark border-b border-elitte-gold/20 flex items-center px-6 gap-4">
      <div className="flex items-center gap-2">
        <Flame className="w-5 h-5 text-elitte-red" />
        <h1 className="text-white font-semibold text-lg">{title}</h1>
      </div>
      <div className="flex-1" />
      <span className="text-xs text-gray-500 uppercase tracking-widest">
        Sistema de Certificados
      </span>
    </header>
  );
}
