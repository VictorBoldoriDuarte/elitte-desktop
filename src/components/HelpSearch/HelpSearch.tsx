import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, Search, X, ArrowRight, Command } from 'lucide-react';
import ENTRIES, { searchEntries, groupByCategory, HelpEntry } from './helpEntries';

// ── Highlight matching text ───────────────────────────────────────────────────
function HL({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  try {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i} className="bg-elitte-gold/25 text-elitte-gold not-italic rounded-[2px] px-0.5">
              {part}
            </mark>
          ) : (
            part
          ),
        )}
      </>
    );
  } catch {
    return <>{text}</>;
  }
}

// ── Category label → color accent ─────────────────────────────────────────────
const CAT_COLORS: Record<string, string> = {
  'Ações Rápidas':          'text-elitte-gold',
  'Nova Turma':             'text-elitte-red',
  Turmas:                   'text-blue-400',
  'Aba Alunos (Turma)':     'text-cyan-400',
  'Configurações da Turma': 'text-violet-400',
  Certificados:             'text-purple-400',
  Alunos:                   'text-emerald-400',
  Empresas:                 'text-orange-400',
  'Modelos de Certificado': 'text-pink-400',
  Configurações:            'text-sky-400',
  Backup:                   'text-yellow-400',
  Dashboard:                'text-rose-400',
  Ajuda:                    'text-elitte-gold',
};

// ── Individual result row ─────────────────────────────────────────────────────
function ResultRow({
  entry,
  query,
  selected,
  onSelect,
  onHover,
}: {
  entry: HelpEntry;
  query: string;
  selected: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  return (
    <button
      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors rounded-lg mx-0
        ${selected ? 'bg-elitte-gold/10 ring-1 ring-elitte-gold/30' : 'hover:bg-white/5'}`}
      onClick={onSelect}
      onMouseEnter={onHover}
    >
      <span className="text-xl flex-shrink-0 w-7 text-center leading-none">{entry.icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-medium text-white truncate">
          <HL text={entry.title} query={query} />
        </span>
        <span className="block text-xs text-gray-400 truncate mt-0.5">
          <HL text={entry.description} query={query} />
        </span>
      </span>
      <ArrowRight
        className={`w-3.5 h-3.5 flex-shrink-0 transition-colors ${
          selected ? 'text-elitte-gold' : 'text-gray-600'
        }`}
      />
    </button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function HelpSearch() {
  const [open, setOpen]         = useState(false);
  const [query, setQuery]       = useState('');
  const [selectedIdx, setIdx]   = useState(0);
  const inputRef                = useRef<HTMLInputElement>(null);
  const listRef                 = useRef<HTMLDivElement>(null);
  const navigate                = useNavigate();

  // Ctrl+K (or Cmd+K) global shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when opened, reset state
  useEffect(() => {
    if (open) {
      setQuery('');
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const results: HelpEntry[] = query.trim() ? searchEntries(query) : ENTRIES.filter((e) => e.featured);
  const grouped              = groupByCategory(results);

  // Flat list for keyboard navigation
  const flat: HelpEntry[] = grouped.flatMap((g) => g.entries);

  // Clamp selection on results change
  useEffect(() => {
    setIdx((prev) => Math.min(prev, Math.max(flat.length - 1, 0)));
  }, [flat.length]);

  const activate = useCallback(
    (entry: HelpEntry) => {
      setOpen(false);
      if (entry.action) {
        entry.action();
      } else if (entry.route) {
        navigate(entry.route, entry.routeState ? { state: entry.routeState } : undefined);
      }
    },
    [navigate],
  );

  // Keyboard navigation inside modal
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIdx((i) => {
          const next = Math.min(i + 1, flat.length - 1);
          scrollResultIntoView(next);
          return next;
        });
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setIdx((i) => {
          const next = Math.max(i - 1, 0);
          scrollResultIntoView(next);
          return next;
        });
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (flat[selectedIdx]) activate(flat[selectedIdx]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, flat, selectedIdx, activate]);

  function scrollResultIntoView(idx: number) {
    const el = listRef.current?.querySelectorAll('[data-result]')[idx] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        title="Ajuda e busca rápida (Ctrl+K)"
        className="fixed bottom-6 right-6 z-[9998] group flex items-center gap-2
          pl-3 pr-3.5 h-10 rounded-full
          bg-[#1e1e22] border border-elitte-gold/25
          text-elitte-gold hover:bg-elitte-gold/10 hover:border-elitte-gold/50
          shadow-lg shadow-black/40 transition-all duration-200"
      >
        <HelpCircle className="w-4 h-4 flex-shrink-0" />
        <span className="text-xs font-semibold font-cinzel tracking-wide">Ajuda</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 ml-1 px-1.5 py-0.5 rounded
          bg-black/30 border border-white/10 text-[9px] text-gray-400 font-mono">
          Ctrl+K
        </kbd>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[10025] flex items-start justify-center pt-[12vh]"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl mx-4 flex flex-col rounded-2xl overflow-hidden"
        style={{
          background: '#1a1a1f',
          border: '1px solid rgba(201,168,76,0.22)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
          maxHeight: '72vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Search input ────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/8">
          <Search className="w-4.5 h-4.5 text-gray-400 flex-shrink-0" style={{ width: 18, height: 18 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIdx(0); }}
            placeholder="O que você precisa? Ex: gerar certificado, nova turma, backup..."
            className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-gray-500 hover:text-gray-300 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-300 transition-colors ml-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Results list ────────────────────────────────────────────── */}
        <div ref={listRef} className="flex-1 overflow-y-auto py-2 px-2 scroll-smooth">
          {flat.length === 0 && (
            <div className="text-center py-10">
              <p className="text-gray-400 text-sm">Nenhum resultado para &ldquo;{query}&rdquo;</p>
              <p className="text-gray-600 text-xs mt-1">
                Tente: turma, aluno, certificado, backup, empresa...
              </p>
            </div>
          )}

          {grouped.map(({ category, entries }) => {
            const catColor = CAT_COLORS[category] ?? 'text-gray-400';
            return (
              <div key={category} className="mb-1">
                {/* Category header */}
                <div className={`px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-widest ${catColor}`}>
                  {category}
                </div>
                {entries.map((entry) => {
                  const globalIdx = flat.indexOf(entry);
                  return (
                    <div key={entry.id} data-result="">
                      <ResultRow
                        entry={entry}
                        query={query}
                        selected={globalIdx === selectedIdx}
                        onSelect={() => activate(entry)}
                        onHover={() => setIdx(globalIdx)}
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* ── Footer hint ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/8 text-[10px] text-gray-500">
          <span className="flex items-center gap-3">
            <span>
              <kbd className="kbd-hint">↑</kbd>
              <kbd className="kbd-hint">↓</kbd> navegar
            </span>
            <span><kbd className="kbd-hint">Enter</kbd> abrir</span>
            <span><kbd className="kbd-hint">Esc</kbd> fechar</span>
          </span>
          <span className="flex items-center gap-1">
            <Command className="w-3 h-3" />
            <span>Ctrl+K para abrir sempre</span>
          </span>
        </div>
      </div>
    </div>
  );
}
