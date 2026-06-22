/**
 * TourEngine — Interactive guided spotlight tour for Elitte Certificados.
 *
 * Visual: section chip + icon, progress bar, smart popover positioning,
 *         4-panel spotlight overlay (works inside overflow:hidden parents).
 *
 * Navigation: auto-navigates between routes as steps advance.
 *             '__turma__' route resolves to the first turma in localStorage.
 *
 * Persistence: SQLite via IPC (tour:*). Fallback to localStorage in dev.
 *
 * External trigger: window.dispatchEvent(new Event('elitte:tour:start'))
 * Reset state:      window.electronAPI.tour.reset() or localStorage.removeItem(LS_KEY)
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X, GraduationCap } from 'lucide-react';
import logo from '../../assets/elitte-logo.png';
import TOUR_STEPS from './tourSteps';

// ── Config ────────────────────────────────────────────────────────────────────

const LS_KEY        = 'elitte_tour_v2_done';
const POPOVER_W     = 420;
const POPOVER_H_EST = 300;   // estimated max height for positioning
const GAP           = 16;    // px between element edge and popover
const EDGE          = 12;    // min distance from viewport edge
const PAD           = 8;     // padding around highlighted element
const NAV_DELAY_MS  = 320;   // wait after navigate() before measuring

// ── Persistence helpers ────────────────────────────────────────────────────────

async function loadCompleted(): Promise<boolean> {
  try {
    if (window.electronAPI?.tour) return await window.electronAPI.tour.getCompleted();
  } catch { /* ignore */ }
  return localStorage.getItem(LS_KEY) === 'true';
}

async function saveCompleted(value: boolean) {
  try {
    if (window.electronAPI?.tour) { await window.electronAPI.tour.setCompleted(value); return; }
  } catch { /* ignore */ }
  localStorage.setItem(LS_KEY, String(value));
}

export async function resetTourState() {
  try {
    if (window.electronAPI?.tour) { await window.electronAPI.tour.reset(); return; }
  } catch { /* ignore */ }
  localStorage.removeItem(LS_KEY);
}

export function triggerTourStart() {
  window.dispatchEvent(new Event('elitte:tour:start'));
}

// ── Route helpers ─────────────────────────────────────────────────────────────

function getFirstTurmaRoute(): string | null {
  try {
    const raw = localStorage.getItem('elitte_turmas');
    if (!raw) return null;
    const arr = JSON.parse(raw) as Array<{ id: string; updatedAt?: string }>;
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const sorted = [...arr].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    return `/turma/${sorted[0].id}`;
  } catch { return null; }
}

function resolveRoute(raw?: string): string | null {
  if (!raw) return null;
  if (raw === '__turma__') return getFirstTurmaRoute();
  return raw;
}

// ── Positioning ───────────────────────────────────────────────────────────────

type Placement = 'right' | 'left' | 'bottom' | 'top';
interface PopoverPos { top: number; left: number; placement: Placement }

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

function computePos(rect: DOMRect): PopoverPos {
  const { top, left, right, bottom } = rect;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (right + GAP + POPOVER_W   <= vw - EDGE)
    return { left: right + GAP, top: clamp(top, EDGE, vh - POPOVER_H_EST - EDGE), placement: 'right' };
  if (left - GAP - POPOVER_W    >= EDGE)
    return { left: left - GAP - POPOVER_W, top: clamp(top, EDGE, vh - POPOVER_H_EST - EDGE), placement: 'left' };
  if (bottom + GAP + POPOVER_H_EST <= vh - EDGE)
    return { left: clamp(left, EDGE, vw - POPOVER_W - EDGE), top: bottom + GAP, placement: 'bottom' };
  return { left: clamp(left, EDGE, vw - POPOVER_W - EDGE), top: Math.max(EDGE, top - GAP - POPOVER_H_EST), placement: 'top' };
}

// ── Arrow SVG ─────────────────────────────────────────────────────────────────

function Arrow({ placement }: { placement: Placement }) {
  const size = 10;
  const style: React.CSSProperties = {
    position: 'absolute',
    width: size * 2,
    height: size * 2,
    overflow: 'visible',
    ...(placement === 'right'  && { left: -(size * 2 - 2), top: 20 }),
    ...(placement === 'left'   && { right: -(size * 2 - 2), top: 20 }),
    ...(placement === 'bottom' && { top: -(size * 2 - 2), left: 24 }),
    ...(placement === 'top'    && { bottom: -(size * 2 - 2), left: 24 }),
  };
  const pts: Record<Placement, string> = {
    right:  `${size * 2},${size} 0,0 0,${size * 2}`,
    left:   `0,${size} ${size * 2},0 ${size * 2},${size * 2}`,
    bottom: `${size},${size * 2} 0,0 ${size * 2},0`,
    top:    `${size},0 0,${size * 2} ${size * 2},${size * 2}`,
  };
  return (
    <svg style={style} viewBox={`0 0 ${size * 2} ${size * 2}`} aria-hidden>
      <polygon points={pts[placement]} fill="#222228" stroke="rgba(201,168,76,0.22)" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

// ── Popover ───────────────────────────────────────────────────────────────────

interface PopoverProps {
  step: (typeof TOUR_STEPS)[0];
  globalIndex: number;   // absolute index in TOUR_STEPS
  visibleIndex: number;  // position among currently-visible steps
  visibleTotal: number;
  pos: PopoverPos;
  isFirst: boolean;
  isLast: boolean;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
}

function Popover({ step, visibleIndex, visibleTotal, pos, isFirst, isLast, onNext, onPrev, onSkip }: PopoverProps) {
  const progressPct = Math.round(((visibleIndex + 1) / visibleTotal) * 100);

  return (
    <div
      className="fixed tour-popover"
      style={{ top: pos.top, left: pos.left, width: POPOVER_W, zIndex: 10052 }}
      role="dialog"
      aria-modal="true"
      aria-label={step.title}
    >
      <Arrow placement={pos.placement} />

      {/* Section chip + close */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-sm leading-none">{step.icon}</span>
          <span className="text-[10px] font-bold tracking-widest uppercase text-elitte-gold/70 leading-none">
            {step.section}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-gray-600 tabular-nums">
            {visibleIndex + 1} / {visibleTotal}
          </span>
          <button
            onClick={onSkip}
            aria-label="Fechar tour"
            className="p-1 text-gray-700 hover:text-gray-400 rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Title */}
      <h2 className="font-cinzel font-bold text-white text-[17px] leading-snug tracking-wide mb-2.5">
        {step.title}
      </h2>

      {/* Description */}
      <p className="text-gray-400 text-[13px] leading-relaxed mb-3">{step.description}</p>

      {/* Tip */}
      {step.tip && (
        <div className="flex items-start gap-2.5 bg-elitte-gold/[0.05] border border-elitte-gold/10 rounded-xl px-3.5 py-3 mb-4">
          <span className="text-sm flex-shrink-0 mt-px">💡</span>
          <p className="text-gray-500 text-[12px] leading-relaxed">{step.tip}</p>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-0.5 bg-white/5 rounded-full overflow-hidden mb-4">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%`, background: 'linear-gradient(90deg, #CC0000, #C9A84C)' }}
        />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onSkip}
          className="text-[11px] text-gray-700 hover:text-gray-500 transition-colors"
        >
          Pular tour
        </button>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onPrev}
            disabled={isFirst}
            aria-label="Passo anterior"
            className="flex items-center gap-1 px-3 py-2 rounded-lg text-[12px]
              text-gray-500 hover:text-gray-200 hover:bg-white/5
              disabled:opacity-0 disabled:pointer-events-none transition-all"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>
          <button
            onClick={onNext}
            aria-label={isLast ? 'Finalizar tour' : 'Próximo passo'}
            className="btn-shimmer flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px]
              font-semibold text-white transition-all
              bg-gradient-to-r from-elitte-red to-red-800 hover:from-elitte-red hover:to-red-700
              shadow-md shadow-elitte-red/20"
          >
            {isLast ? 'Concluir' : 'Próximo'}
            {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Welcome modal ─────────────────────────────────────────────────────────────

function WelcomeModal({ total, onStart, onSkip }: { total: number; onStart: () => void; onSkip: () => void }) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 10055, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl text-center"
        style={{ background: 'linear-gradient(160deg, #1e1e1e 0%, #191919 100%)', border: '1px solid rgba(201,168,76,0.20)' }}
      >
        {/* Gold top accent */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-elitte-gold/50 to-transparent" />

        {/* Red glow background */}
        <div className="absolute inset-x-0 top-0 h-32 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(204,0,0,0.12) 0%, transparent 70%)' }} />

        <div className="relative px-10 pt-10 pb-9">
          {/* Logo */}
          <div
            className="w-24 h-24 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,rgba(204,0,0,0.18),rgba(201,168,76,0.10))' }}
          >
            <img src={logo} alt="Elitte" className="w-20 h-20 object-contain" draggable={false} />
          </div>

          {/* Heading */}
          <p className="text-gray-500 text-[11px] tracking-widest uppercase font-semibold mb-2">Bem-vindo ao</p>
          <h1 className="font-cinzel text-[22px] font-bold mb-1"
            style={{ background: 'linear-gradient(90deg, #CC0000 20%, #C9A84C)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            Elitte Certificados
          </h1>
          <p className="text-gray-400 text-[13px] leading-relaxed mt-3 mb-2">
            Sistema de gestão de treinamentos de brigada de incêndio — emissão de certificados, controle de validades e histórico completo de alunos.
          </p>
          <p className="text-gray-600 text-[11px] mb-8">
            Vamos fazer um tour rápido com {total} passos para conhecer cada funcionalidade.
          </p>

          {/* CTA */}
          <button
            onClick={onStart}
            className="btn-shimmer w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl
              font-semibold text-sm text-white
              bg-gradient-to-r from-elitte-red to-red-800 hover:from-elitte-red hover:to-red-700
              shadow-lg shadow-elitte-red/25 transition-all hover:-translate-y-0.5 hover:shadow-elitte-red/35 mb-3"
          >
            <GraduationCap className="w-4 h-4" />
            Iniciar tour guiado
          </button>
          <button
            onClick={onSkip}
            className="w-full py-2.5 text-gray-600 hover:text-gray-400 text-[12px] transition-colors"
          >
            Pular e ir direto ao sistema
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Completion screen ─────────────────────────────────────────────────────────

function CompletionModal({ onClose, onGoTo }: { onClose: () => void; onGoTo: (path: string) => void }) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 10055, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl text-center"
        style={{ background: 'linear-gradient(160deg, #1e1e1e 0%, #191919 100%)', border: '1px solid rgba(201,168,76,0.18)' }}
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
        <div className="relative px-10 pt-10 pb-9">
          {/* Animated checkmark */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full bg-emerald-500/10 border border-emerald-500/20" />
            <div className="absolute inset-2 rounded-full bg-emerald-500/5" />
            <svg viewBox="0 0 60 60" className="absolute inset-0 w-full h-full" fill="none">
              <path d="M16 30 L25 40 L44 20" stroke="#34d399" strokeWidth="3.5"
                strokeLinecap="round" strokeLinejoin="round" className="check-draw" />
            </svg>
          </div>

          <h2 className="font-cinzel text-xl font-bold text-white tracking-wide mb-2">Tour concluído!</h2>
          <p className="text-gray-400 text-[13px] leading-relaxed mb-8">
            Você conhece todas as funcionalidades do sistema. Comece pelas{' '}
            <span className="text-white">Configurações</span> para definir os dados do instrutor e empresa antes de criar a primeira turma.
          </p>

          <div className="space-y-2.5">
            <button
              onClick={() => onGoTo('/configuracoes')}
              className="btn-shimmer w-full flex items-center justify-center gap-2 py-3 rounded-xl
                text-white text-sm font-semibold
                bg-gradient-to-r from-elitte-red to-red-800 hover:from-elitte-red hover:to-red-700
                shadow-lg shadow-elitte-red/20 transition-all"
            >
              Ir para Configurações
            </button>
            <button
              onClick={() => onGoTo('/')}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                text-gray-300 text-sm bg-white/5 hover:bg-white/8 border border-white/8 transition-all"
            >
              Ver Turmas
            </button>
            <button onClick={onClose} className="w-full py-2 text-gray-700 hover:text-gray-500 text-[11px] transition-colors">
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main TourEngine ───────────────────────────────────────────────────────────

type Phase = 'loading' | 'welcome' | 'active' | 'done' | 'idle';

export default function TourEngine() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const [phase,      setPhase]      = useState<Phase>('loading');
  const [stepIndex,  setStepIndex]  = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [popoverPos, setPopoverPos] = useState<PopoverPos>({ top: 100, left: 100, placement: 'right' });

  // Tracks whether we already triggered a navigation for the current step
  // to avoid re-navigating in an infinite loop when location changes.
  const navigationAttempted = useRef(false);
  const rafRef               = useRef(0);

  // ── Load initial state ────────────────────────────────────────────────────

  useEffect(() => {
    loadCompleted().then((done) => setPhase(done ? 'idle' : 'welcome'));
  }, []);

  // ── External start trigger ────────────────────────────────────────────────

  useEffect(() => {
    const handler = () => {
      navigationAttempted.current = false;
      setStepIndex(0);
      setTargetRect(null);
      setPhase('active');
    };
    window.addEventListener('elitte:tour:start', handler);
    return () => window.removeEventListener('elitte:tour:start', handler);
  }, []);

  // ── Keyboard navigation ───────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'active') return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape')                           { void markDone();  return; }
      if (e.key === 'ArrowRight' || e.key === 'Enter')  { goNext();         return; }
      if (e.key === 'ArrowLeft')                        { goPrev();         return; }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, stepIndex]);

  // ── Step activation: navigate if needed, then measure ────────────────────

  useEffect(() => {
    if (phase !== 'active') return;

    const step = TOUR_STEPS[stepIndex];
    if (!step) { void markDone(); return; }

    const targetRoute = resolveRoute(step.route);

    // If step requires a turma but none exist → skip turma section
    if (step.route === '__turma__' && targetRoute === null) {
      const next = findNextSkippingSection('__turma__', stepIndex + 1, 1);
      if (next !== null) { setStepIndex(next); } else { void markDone(); }
      return;
    }

    // Route navigation needed?
    if (targetRoute && location.pathname !== targetRoute) {
      if (!navigationAttempted.current) {
        navigationAttempted.current = true;
        navigate(targetRoute);
        // Measurement will happen in the location-change effect below
      }
      return;
    }

    // Same route (or no route constraint) → measure now
    scheduleMeasure(stepIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, stepIndex]);

  // ── After navigation: measure the step ───────────────────────────────────

  useEffect(() => {
    if (phase !== 'active') return;
    navigationAttempted.current = false;
    // Give the page time to mount its elements
    const timer = setTimeout(() => scheduleMeasure(stepIndex), NAV_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // ── Recalculate on resize ─────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'active') return;
    const onResize = () => scheduleMeasure(stepIndex);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [phase, stepIndex]);

  // ── Measure helpers ───────────────────────────────────────────────────────

  function doMeasureEl(idx: number) {
    const step = TOUR_STEPS[idx];
    if (!step) return;
    const el = document.querySelector<HTMLElement>(step.target);
    if (!el) {
      const next = findNextValid(idx + 1, 1);
      if (next !== null) { setStepIndex(next); } else { void markDone(); }
      return;
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    setTimeout(() => {
      const rect = el.getBoundingClientRect();
      setTargetRect(rect);
      setPopoverPos(computePos(rect));
    }, 80);
  }

  function scheduleMeasure(idx: number) {
    cancelAnimationFrame(rafRef.current);
    const step = TOUR_STEPS[idx];
    if (!step) return;

    if (step.activateTab) {
      // Dispatch tab-switch event, then wait for re-render before measuring
      window.dispatchEvent(new CustomEvent('elitte:tour:activate-tab', { detail: step.activateTab }));
      setTimeout(() => {
        rafRef.current = requestAnimationFrame(() => doMeasureEl(idx));
      }, 220);
      return;
    }

    rafRef.current = requestAnimationFrame(() => doMeasureEl(idx));
  }

  // ── Step skip logic ───────────────────────────────────────────────────────

  function findNextValid(from: number, dir: 1 | -1): number | null {
    const noTurmas = getFirstTurmaRoute() === null;
    let i = from;
    while (i >= 0 && i < TOUR_STEPS.length) {
      if (TOUR_STEPS[i].route === '__turma__' && noTurmas) { i += dir; continue; }
      return i;
    }
    return null;
  }

  function findNextSkippingSection(routeMarker: string, from: number, dir: 1 | -1): number | null {
    let i = from;
    while (i >= 0 && i < TOUR_STEPS.length) {
      if (TOUR_STEPS[i].route === routeMarker) { i += dir; continue; }
      return i;
    }
    return null;
  }

  // ── Navigation actions ────────────────────────────────────────────────────

  async function markDone() {
    cancelAnimationFrame(rafRef.current);
    await saveCompleted(true);
    setTargetRect(null);
    setPhase('done');
  }

  function goNext() {
    const next = findNextValid(stepIndex + 1, 1);
    if (next !== null) {
      navigationAttempted.current = false;
      setTargetRect(null);
      setStepIndex(next);
    } else {
      void markDone();
    }
  }

  function goPrev() {
    const prev = findNextValid(stepIndex - 1, -1);
    if (prev !== null) {
      navigationAttempted.current = false;
      setTargetRect(null);
      setStepIndex(prev);
    }
  }

  // ── Welcome handlers ──────────────────────────────────────────────────────

  function handleStart() {
    navigationAttempted.current = false;
    setStepIndex(0);
    setTargetRect(null);
    navigate('/dashboard');
    setTimeout(() => setPhase('active'), 200);
  }

  function handleSkipWelcome() {
    void saveCompleted(true);
    setPhase('idle');
  }

  function handleCompletionNav(path: string) {
    setPhase('idle');
    navigate(path);
  }

  // ── Visible steps (for progress calculation) ──────────────────────────────

  const noTurmas = getFirstTurmaRoute() === null;
  const visibleSteps = TOUR_STEPS.filter((s) => !(s.route === '__turma__' && noTurmas));
  const visibleIndex = visibleSteps.findIndex((_, i) => {
    const absIdx = TOUR_STEPS.indexOf(visibleSteps[i]);
    return absIdx === stepIndex;
  });
  const visibleTotal = visibleSteps.length;

  const isFirst = findNextValid(stepIndex - 1, -1) === null;
  const isLast  = findNextValid(stepIndex + 1, 1)  === null;

  // ── Render ────────────────────────────────────────────────────────────────

  if (phase === 'loading' || phase === 'idle') return null;

  if (phase === 'welcome') {
    return <WelcomeModal total={visibleTotal} onStart={handleStart} onSkip={handleSkipWelcome} />;
  }

  if (phase === 'done') {
    return <CompletionModal onClose={() => setPhase('idle')} onGoTo={handleCompletionNav} />;
  }

  // phase === 'active'
  if (!targetRect) return null;

  const { top, left, right, bottom, width, height } = targetRect;
  const topH    = Math.max(0, top - PAD);
  const botY    = bottom + PAD;
  const sideTop = top - PAD;
  const sideH   = height + PAD * 2;
  const sideL   = Math.max(0, left - PAD);
  const sideR   = right + PAD;

  const overlayBg = 'rgba(0,0,0,0.75)';

  return (
    <>
      {/* ── Four-panel spotlight overlay ─────────────────────────────────── */}
      <div className="fixed inset-0" style={{ zIndex: 10040 }} aria-hidden="true">
        {/* Top panel */}
        <div className="absolute inset-x-0 top-0" style={{ height: topH, background: overlayBg }} />
        {/* Bottom panel */}
        <div className="absolute inset-x-0 bottom-0" style={{ top: botY, background: overlayBg }} />
        {/* Left panel */}
        <div className="absolute left-0" style={{ top: sideTop, width: sideL, height: sideH, background: overlayBg }} />
        {/* Right panel */}
        <div className="absolute right-0" style={{ top: sideTop, left: sideR, height: sideH, background: overlayBg }} />
      </div>

      {/* ── Gold highlight ring ───────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        className="fixed pointer-events-none"
        style={{
          top:    top    - PAD,
          left:   left   - PAD,
          width:  width  + PAD * 2,
          height: height + PAD * 2,
          borderRadius: 12,
          outline:   '2px solid rgba(201,168,76,0.80)',
          boxShadow: '0 0 0 5px rgba(201,168,76,0.10), 0 0 32px rgba(201,168,76,0.28)',
          zIndex: 10041,
          transition: 'top .25s ease, left .25s ease, width .25s ease, height .25s ease',
        }}
      />

      {/* ── Popover ───────────────────────────────────────────────────────── */}
      <Popover
        step={TOUR_STEPS[stepIndex]}
        globalIndex={stepIndex}
        visibleIndex={Math.max(0, visibleIndex)}
        visibleTotal={visibleTotal}
        pos={popoverPos}
        isFirst={isFirst}
        isLast={isLast}
        onNext={goNext}
        onPrev={goPrev}
        onSkip={markDone}
      />
    </>
  );
}
