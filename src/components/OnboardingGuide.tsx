import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings, GraduationCap, Users, FileText,
  BarChart2, FlaskConical, ChevronRight, ChevronLeft,
  AlertTriangle, Download,
} from 'lucide-react';
import logo from '../assets/elitte-logo.png';

// ── Persistence ───────────────────────────────────────────────────────────────

const ONBOARDING_KEY = 'elitte_onboarding_done';

export function hasSeenOnboarding(): boolean {
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

function markSeen() {
  localStorage.setItem(ONBOARDING_KEY, 'true');
}

// ── Step data ─────────────────────────────────────────────────────────────────

interface FeatureStep {
  id: string;
  Icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  ringColor: string;
  gradientFrom: string;
  title: string;
  desc: string;
  tip: string;
  actionLabel?: string;
  actionTo?: string;
}

const FEATURE_STEPS: FeatureStep[] = [
  {
    id: 'configuracoes',
    Icon: Settings,
    iconColor: 'text-elitte-gold',
    ringColor: 'border-elitte-gold/30',
    gradientFrom: 'from-elitte-gold/10',
    title: 'Configure seu perfil',
    desc: 'Antes de criar turmas, vá em Configurações e preencha o nome do instrutor, empresa, cidade padrão e carga horária. Essas informações aparecem em todos os certificados emitidos.',
    tip: 'Configure primeiro — os dados preenchidos aqui são usados automaticamente ao gerar os certificados.',
    actionLabel: 'Ir para Configurações',
    actionTo: '/configuracoes',
  },
  {
    id: 'turma',
    Icon: GraduationCap,
    iconColor: 'text-elitte-red',
    ringColor: 'border-elitte-red/30',
    gradientFrom: 'from-elitte-red/10',
    title: 'Crie uma turma',
    desc: 'Clique em Nova Turma para registrar um treinamento. Informe a empresa contratante, data do curso, validade dos certificados (em meses) e o tipo: Formação ou Reciclagem.',
    tip: 'O sistema sugere automaticamente Formação ou Reciclagem com base no histórico do CPF do aluno.',
    actionLabel: 'Nova Turma',
    actionTo: '/turma/nova',
  },
  {
    id: 'alunos',
    Icon: Users,
    iconColor: 'text-blue-400',
    ringColor: 'border-blue-400/30',
    gradientFrom: 'from-blue-400/10',
    title: 'Adicione os alunos',
    desc: 'Dentro da turma, adicione os participantes pelo nome e CPF. Alunos já cadastrados no banco de dados são reconhecidos e vinculados automaticamente ao histórico de cursos.',
    tip: 'Use o botão Importar para carregar uma planilha Excel ou CSV com vários alunos de uma vez.',
  },
  {
    id: 'certificados',
    Icon: FileText,
    iconColor: 'text-emerald-400',
    ringColor: 'border-emerald-400/30',
    gradientFrom: 'from-emerald-400/10',
    title: 'Gere os certificados',
    desc: 'Com a turma configurada e alunos adicionados, gere certificados individuais em PDF ou baixe todos de uma vez em um arquivo ZIP. Cada certificado tem QR Code de validação.',
    tip: 'O botão "Gerar Todos" no topo da turma cria os PDFs de todos os alunos em sequência e empacota em ZIP.',
  },
  {
    id: 'vencimentos',
    Icon: AlertTriangle,
    iconColor: 'text-yellow-400',
    ringColor: 'border-yellow-400/30',
    gradientFrom: 'from-yellow-400/10',
    title: 'Acompanhe os vencimentos',
    desc: 'O sistema calcula automaticamente quando cada certificado vence. Turmas próximas do prazo aparecem com badge amarelo na sidebar e no painel de Turmas.',
    tip: 'Turmas vencidas ficam com badge vermelho. Use o Dashboard para ver todas as estatísticas em tempo real.',
  },
  {
    id: 'seed',
    Icon: FlaskConical,
    iconColor: 'text-purple-400',
    ringColor: 'border-purple-400/30',
    gradientFrom: 'from-purple-400/10',
    title: 'Explore com dados de teste',
    desc: 'Quer ver o sistema funcionando antes de inserir seus dados reais? Em Configurações › Sistema existe um botão para carregar dados de demonstração com empresas, alunos e turmas reais.',
    tip: 'Os dados de teste podem ser apagados a qualquer momento com o botão "Recriar dados de teste".',
    actionLabel: 'Ver Configurações',
    actionTo: '/configuracoes',
  },
];

const TOTAL = FEATURE_STEPS.length + 2; // welcome + features + final

// ── Sub-components ────────────────────────────────────────────────────────────

function ProgressBar({ step }: { step: number }) {
  const pct = Math.round((step / (TOTAL - 1)) * 100);
  return (
    <div className="h-0.5 bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-elitte-red to-elitte-gold rounded-full transition-all duration-500 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function Dots({ current, total, onGoTo }: { current: number; total: number; onGoTo: (i: number) => void }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          onClick={() => onGoTo(i)}
          className={`rounded-full transition-all duration-200 ${
            i === current
              ? 'w-4 h-1.5 bg-elitte-red'
              : 'w-1.5 h-1.5 bg-white/15 hover:bg-white/30'
          }`}
        />
      ))}
    </div>
  );
}

// ── Welcome step ──────────────────────────────────────────────────────────────

function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-col items-center text-center px-10 py-12 onboard-slide">
      <div
        className="w-28 h-28 rounded-2xl flex items-center justify-center mb-6 relative"
        style={{ background: 'linear-gradient(135deg, rgba(204,0,0,0.15) 0%, rgba(201,168,76,0.10) 100%)' }}
      >
        <img src={logo} alt="Elitte" className="w-24 h-24 object-contain drop-shadow-lg" />
        <div className="absolute inset-0 rounded-2xl ring-1 ring-elitte-gold/20" />
      </div>

      <h1 className="font-cinzel text-3xl font-bold text-white tracking-wide mb-2">
        Bem-vindo ao
      </h1>
      <h1 className="font-cinzel text-3xl font-bold tracking-wide mb-4"
        style={{ background: 'linear-gradient(90deg, #CC0000, #C9A84C)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
      >
        Elitte Certificados
      </h1>
      <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-2">
        Sistema de gestão de turmas e emissão de certificados de brigada de incêndio.
      </p>
      <p className="text-gray-600 text-xs mb-10">
        Este guia leva menos de 2 minutos — vamos mostrar como tudo funciona.
      </p>

      <button
        onClick={onNext}
        className="btn-shimmer flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-sm text-white
          bg-gradient-to-r from-elitte-red to-elitte-red/80 hover:from-elitte-red hover:to-red-700
          shadow-lg shadow-elitte-red/20 transition-all hover:shadow-elitte-red/30 hover:-translate-y-0.5"
      >
        Começar guia
        <ChevronRight className="w-4 h-4" />
      </button>

      <p className="text-gray-700 text-[11px] mt-4">
        {FEATURE_STEPS.length} funcionalidades • ~2 min
      </p>
    </div>
  );
}

// ── Feature step ──────────────────────────────────────────────────────────────

function FeatureStepView({
  step, index, total, direction, onAction,
}: {
  step: FeatureStep;
  index: number;
  total: number;
  direction: 'forward' | 'back';
  onAction: (to: string) => void;
}) {
  const { Icon, iconColor, ringColor, gradientFrom, title, desc, tip, actionLabel, actionTo } = step;

  return (
    <div className={direction === 'forward' ? 'onboard-slide' : 'onboard-slide-back'}>
      {/* Illustration panel */}
      <div
        className={`relative flex flex-col items-center justify-center py-8 bg-gradient-to-b ${gradientFrom} to-transparent`}
      >
        {/* Decorative rings */}
        <div className={`absolute w-40 h-40 rounded-full border ${ringColor} opacity-20`} />
        <div className={`absolute w-28 h-28 rounded-full border ${ringColor} opacity-30`} />

        <div className={`relative w-20 h-20 rounded-2xl border ${ringColor} bg-black/20 flex items-center justify-center`}>
          <Icon className={`w-9 h-9 ${iconColor}`} />
          <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-elitte-dark border border-white/10 flex items-center justify-center text-[10px] text-gray-500 font-bold">
            {index}
          </span>
        </div>
      </div>

      {/* Text content */}
      <div className="px-8 pt-5 pb-6">
        <h2 className="font-cinzel text-xl font-bold text-white tracking-wide mb-3">{title}</h2>
        <p className="text-gray-400 text-sm leading-relaxed mb-4">{desc}</p>

        {/* Tip */}
        <div className="flex items-start gap-2 bg-white/[0.03] border border-white/5 rounded-lg px-3 py-2.5 mb-4">
          <span className="text-elitte-gold text-xs mt-0.5 flex-shrink-0">💡</span>
          <p className="text-gray-500 text-xs leading-relaxed">{tip}</p>
        </div>

        {/* Action */}
        {actionLabel && actionTo && (
          <button
            onClick={() => onAction(actionTo)}
            className="flex items-center gap-1.5 text-xs text-elitte-gold hover:text-yellow-300 transition-colors"
          >
            <ChevronRight className="w-3 h-3" />
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Final step ────────────────────────────────────────────────────────────────

function FinalStep({ onClose, onGoTo }: { onClose: () => void; onGoTo: (path: string) => void }) {
  return (
    <div className="flex flex-col items-center text-center px-10 py-12 onboard-slide">
      {/* Animated checkmark */}
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full bg-emerald-500/10 border border-emerald-500/30" />
        <div className="absolute inset-2 rounded-full bg-emerald-500/5" />
        <svg viewBox="0 0 60 60" className="absolute inset-0 w-full h-full" fill="none">
          <path
            d="M16 30 L25 40 L44 20"
            stroke="#34d399"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="check-draw"
          />
        </svg>
      </div>

      <h2 className="font-cinzel text-2xl font-bold text-white tracking-wide mb-2">
        Tudo pronto!
      </h2>
      <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-8">
        Você conhece as principais funcionalidades do sistema.
        Comece pelas <span className="text-white">Configurações</span> para personalizar seus certificados.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          onClick={() => onGoTo('/configuracoes')}
          className="btn-shimmer flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl
            bg-gradient-to-r from-elitte-red to-elitte-red/80 text-white text-sm font-semibold
            shadow-lg shadow-elitte-red/20 hover:shadow-elitte-red/30 hover:-translate-y-0.5 transition-all"
        >
          <Settings className="w-3.5 h-3.5" />
          Configurações
        </button>
        <button
          onClick={() => onGoTo('/')}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl
            bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-semibold
            border border-white/10 transition-all"
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Ver Turmas
        </button>
      </div>

      <button onClick={onClose} className="mt-5 text-gray-700 hover:text-gray-500 text-xs transition-colors">
        Fechar guia
      </button>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function OnboardingGuide() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(() => !hasSeenOnboarding());
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  const close = useCallback(() => {
    markSeen();
    setVisible(false);
  }, []);

  const goTo = useCallback((target: number) => {
    setDirection(target > step ? 'forward' : 'back');
    setStep(target);
  }, [step]);

  const next = useCallback(() => {
    if (step < TOTAL - 1) goTo(step + 1);
  }, [step, goTo]);

  const prev = useCallback(() => {
    if (step > 0) goTo(step - 1);
  }, [step, goTo]);

  const handleAction = useCallback((to: string) => {
    markSeen();
    setVisible(false);
    navigate(to);
  }, [navigate]);

  if (!visible) return null;

  const isWelcome = step === 0;
  const isFinal = step === TOTAL - 1;
  const featureIndex = step - 1; // 0-based index into FEATURE_STEPS
  const featureStep = !isWelcome && !isFinal ? FEATURE_STEPS[featureIndex] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
      {/* Card */}
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: 'linear-gradient(180deg, #1e1e1e 0%, #1a1a1a 100%)', border: '1px solid rgba(201,168,76,0.15)' }}
      >
        {/* Progress bar at very top */}
        <div className="px-4 pt-4">
          <ProgressBar step={step} />
        </div>

        {/* Skip button (top-right) — not on welcome/final */}
        {!isWelcome && !isFinal && (
          <button
            onClick={close}
            className="absolute top-3 right-4 text-gray-700 hover:text-gray-400 text-xs transition-colors z-10"
          >
            Pular guia
          </button>
        )}

        {/* Content */}
        <div className="min-h-[420px] flex flex-col">
          {isWelcome && <WelcomeStep onNext={next} />}
          {isFinal && <FinalStep onClose={close} onGoTo={handleAction} />}
          {featureStep && (
            <FeatureStepView
              step={featureStep}
              index={featureIndex + 1}
              total={FEATURE_STEPS.length}
              direction={direction}
              onAction={handleAction}
            />
          )}
        </div>

        {/* Navigation footer (feature steps only) */}
        {!isWelcome && !isFinal && (
          <div className="flex items-center justify-between px-6 pb-5 pt-2 border-t border-white/5">
            <button
              onClick={prev}
              disabled={step <= 1}
              className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-300 disabled:opacity-0 transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Anterior
            </button>

            <Dots
              current={step}
              total={TOTAL}
              onGoTo={goTo}
            />

            <button
              onClick={next}
              className="flex items-center gap-1 text-xs text-gray-300 hover:text-white font-medium transition-all"
            >
              {step === TOTAL - 2 ? 'Concluir' : 'Próximo'}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Welcome footer: just dots */}
        {isWelcome && (
          <div className="flex justify-center pb-5 pt-2">
            <Dots current={step} total={TOTAL} onGoTo={goTo} />
          </div>
        )}
      </div>
    </div>
  );
}
