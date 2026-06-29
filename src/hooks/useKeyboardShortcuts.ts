import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useKeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;

      const ctrl = e.ctrlKey || e.metaKey;

      if (ctrl && e.key === 'n') { e.preventDefault(); navigate('/turma/nova'); }
      if (ctrl && e.key === 'e') { e.preventDefault(); navigate('/extintores'); }
      if (ctrl && e.key === 'b') { e.preventDefault(); document.dispatchEvent(new CustomEvent('elitte:open-search')); }
      if (ctrl && e.key === 'd') { e.preventDefault(); navigate('/dashboard'); }
      if (e.key === 'F1') { e.preventDefault(); document.dispatchEvent(new CustomEvent('elitte:open-search')); }

      if (ctrl && e.key === '1') { e.preventDefault(); navigate('/'); }
      if (ctrl && e.key === '2') { e.preventDefault(); navigate('/turmas'); }
      if (ctrl && e.key === '3') { e.preventDefault(); navigate('/extintores'); }
      if (ctrl && e.key === '4') { e.preventDefault(); navigate('/empresas'); }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate]);
}
