import { useState, useCallback } from 'react';
import {
  FrontTextConfig, BackTextConfig,
  FONT_OPTIONS,
} from '../../types/templateConfig';
import { readFrontConfig, readBackConfig, useTemplateConfigs } from '../../hooks/useTemplateConfigs';
import TemplateGenericFront from '../Certificates/TemplateGenericFront';
import TemplateGenericBack from '../Certificates/TemplateGenericBack';
import { Student } from '../../types/student';
import { CourseData, DEFAULT_LEGAL_TEXT } from '../../types/course';
import { X, Save, RotateCcw, ChevronDown } from 'lucide-react';

import frontOficial  from '../../assets/certificates/modelo-oficial/front.png';
import frontBasico01 from '../../assets/certificates/modelo-basico-01/front.png';
import frontBasico02 from '../../assets/certificates/modelo-basico-02/front.png';
import backOficial   from '../../assets/certificates/modelo-oficial/back.png';
import backBasico01  from '../../assets/certificates/modelo-basico-01/back.png';
import backBasico02  from '../../assets/certificates/modelo-basico-02/back.png';

const STATIC_FRONTS: Record<string, string> = {
  'modelo-oficial': frontOficial, 'modelo-basico-01': frontBasico01, 'modelo-basico-02': frontBasico02,
};
const STATIC_BACKS: Record<string, string> = {
  'modelo-oficial': backOficial, 'modelo-basico-01': backBasico01, 'modelo-basico-02': backBasico02,
};

const CERT_W = 1122;
const CERT_H = 794;
const PREVIEW_W = 560;
const SCALE = PREVIEW_W / CERT_W;

const DEMO_STUDENT: Student = {
  id: 'preview', name: 'NOME DO ALUNO EXEMPLO', cpf: '000.000.000-00', courseType: 'Formação',
};

interface Props {
  templateId: string;
  templateName: string;
  frontDataUrl?: string;
  backDataUrl?: string;
  onClose: () => void;
}

type Tab = 'front' | 'back';

// ── Primitive controls ─────────────────────────────────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-gray-500 text-[11px] font-medium mb-1.5 uppercase tracking-wider">{children}</p>;
}

function SliderField({ label, value, min, max, step = 1, onChange }: {
  label: string; value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-gray-500 text-[11px] font-medium uppercase tracking-wider">{label}</span>
        <span className="text-elitte-gold text-xs font-bold tabular-nums">{value}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-elitte-red"
        style={{ background: `linear-gradient(to right, #c0392b ${((value - min) / (max - min)) * 100}%, #333 0%)` }}
      />
    </div>
  );
}

function ColorField({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="relative flex-shrink-0">
        <input
          type="color" value={value} onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-lg cursor-pointer border-0 p-0.5 bg-transparent"
          style={{ appearance: 'none' }}
        />
      </div>
      <div className="min-w-0">
        <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider">{label}</p>
        <p className="text-white text-xs font-mono mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function SelectField({ label, value, options, onChange }: {
  label: string; value: string; options: { label: string; value: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="mb-4">
      <FieldLabel>{label}</FieldLabel>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-2.5 pr-8 text-white text-sm focus:outline-none focus:border-elitte-gold/50 transition-colors cursor-pointer"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} style={{ background: '#1a1a1a', color: '#fff' }}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
      </div>
    </div>
  );
}

function Section({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 mt-5 mb-3 first:mt-0">
      <div className="w-1 h-3.5 rounded-full bg-elitte-red flex-shrink-0" />
      <p className="text-elitte-gold text-[10px] font-bold uppercase tracking-widest">{title}</p>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function TemplateEditor({ templateId, templateName, frontDataUrl, backDataUrl, onClose }: Props) {
  const { save, reset } = useTemplateConfigs();
  const [tab, setTab] = useState<Tab>('front');
  const [front, setFront] = useState<FrontTextConfig>(() => readFrontConfig(templateId));
  const [back,  setBack]  = useState<BackTextConfig>(() => readBackConfig(templateId));

  const resolvedFrontSrc = frontDataUrl ?? STATIC_FRONTS[templateId] ?? frontOficial;
  const resolvedBackSrc  = backDataUrl  ?? STATIC_BACKS[templateId]  ?? backOficial;

  const demoCourse: CourseData = {
    templateId, date: '2025-01-15', city: 'Campo Grande', state: 'MS',
    workload: '16', validityMonths: '12', legalText: DEFAULT_LEGAL_TEXT,
    contents: [], instructors: [],
  };

  const patchFront = useCallback(<K extends keyof FrontTextConfig>(k: K, v: FrontTextConfig[K]) => {
    setFront((prev) => ({ ...prev, [k]: v }));
  }, []);

  const patchBack = useCallback(<K extends keyof BackTextConfig>(k: K, v: BackTextConfig[K]) => {
    setBack((prev) => ({ ...prev, [k]: v }));
  }, []);

  const handleSave = () => { save(templateId, front, back); onClose(); };
  const handleReset = () => {
    reset(templateId);
    setFront(readFrontConfig(templateId));
    setBack(readBackConfig(templateId));
  };

  const fontStyleOpts = [
    { label: 'Normal', value: 'normal' },
    { label: 'Itálico', value: 'italic' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative flex flex-col bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl overflow-hidden"
           style={{ width: '96vw', maxWidth: 1160, maxHeight: '94vh' }}>

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-elitte-gold/10 flex-shrink-0 bg-[#111]">
          <div>
            <h2 className="text-white font-bold text-base tracking-wide">Personalizar Certificado</h2>
            <p className="text-gray-600 text-xs mt-0.5">{templateName} — ajuste posição, fonte, tamanho e cor</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-gray-200 text-xs transition-colors border border-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Redefinir
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20"
            >
              <Save className="w-3.5 h-3.5" />
              Salvar
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-gray-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 overflow-hidden min-h-0">

          {/* Controls panel */}
          <div className="w-72 flex-shrink-0 flex flex-col border-r border-elitte-gold/10 bg-[#0d0d0d]">
            {/* Tab switcher */}
            <div className="flex gap-0 px-4 pt-4 pb-3 flex-shrink-0">
              {(['front', 'back'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2 text-xs font-semibold transition-all rounded-lg ${
                    tab === t
                      ? 'bg-elitte-red text-white shadow-md shadow-elitte-red/20'
                      : 'text-gray-600 hover:text-gray-300 hover:bg-white/5'
                  }`}
                >
                  {t === 'front' ? 'Frente' : 'Verso'}
                </button>
              ))}
            </div>

            {/* Scrollable controls */}
            <div className="flex-1 overflow-y-auto px-4 pb-6">
              {tab === 'front' ? (
                <>
                  <Section title='Texto "Certificamos que"' />
                  <SliderField label="Posição Y" value={front.introY} min={100} max={600} onChange={(v) => patchFront('introY', v)} />
                  <SliderField label="Tamanho da fonte" value={front.introFontSize} min={10} max={60} onChange={(v) => patchFront('introFontSize', v)} />
                  <ColorField label="Cor" value={front.introColor} onChange={(v) => patchFront('introColor', v)} />
                  <SelectField label="Fonte" value={front.introFontFamily} options={FONT_OPTIONS} onChange={(v) => patchFront('introFontFamily', v)} />
                  <SelectField label="Estilo" value={front.introFontStyle} options={fontStyleOpts}
                    onChange={(v) => patchFront('introFontStyle', v as 'normal' | 'italic')} />

                  <Section title="Nome do aluno" />
                  <SliderField label="Posição Y" value={front.nameY} min={100} max={700} onChange={(v) => patchFront('nameY', v)} />
                  <SliderField label="Tamanho da fonte" value={front.nameFontSize} min={14} max={80} onChange={(v) => patchFront('nameFontSize', v)} />
                  <ColorField label="Cor" value={front.nameColor} onChange={(v) => patchFront('nameColor', v)} />
                  <SelectField label="Fonte" value={front.nameFontFamily} options={FONT_OPTIONS} onChange={(v) => patchFront('nameFontFamily', v)} />

                  <Section title="Texto do corpo" />
                  <SliderField label="Posição Y" value={front.bodyY} min={100} max={700} onChange={(v) => patchFront('bodyY', v)} />
                  <SliderField label="Tamanho da fonte" value={front.bodyFontSize} min={10} max={50} onChange={(v) => patchFront('bodyFontSize', v)} />
                  <SliderField label="Margem lateral X" value={front.bodyMarginX} min={0} max={400} onChange={(v) => patchFront('bodyMarginX', v)} />
                  <SliderField label="Espaçamento entre linhas" value={front.bodyLineHeight} min={1} max={3} step={0.05} onChange={(v) => patchFront('bodyLineHeight', v)} />
                  <ColorField label="Cor" value={front.bodyColor} onChange={(v) => patchFront('bodyColor', v)} />

                  <Section title="Cidade / Data" />
                  <SliderField label="Posição Y" value={front.locationY} min={100} max={750} onChange={(v) => patchFront('locationY', v)} />
                  <SliderField label="Tamanho da fonte" value={front.locationFontSize} min={10} max={50} onChange={(v) => patchFront('locationFontSize', v)} />
                  <ColorField label="Cor" value={front.locationColor} onChange={(v) => patchFront('locationColor', v)} />
                  <SelectField label="Fonte" value={front.locationFontFamily} options={FONT_OPTIONS} onChange={(v) => patchFront('locationFontFamily', v)} />
                </>
              ) : (
                <>
                  <Section title="Coluna esquerda" />
                  <SliderField label="Posição X" value={back.contentsLeftX} min={0} max={600} onChange={(v) => patchBack('contentsLeftX', v)} />

                  <Section title="Coluna direita" />
                  <SliderField label="Posição X" value={back.contentsRightX} min={200} max={900} onChange={(v) => patchBack('contentsRightX', v)} />

                  <Section title="Lista de conteúdos" />
                  <SliderField label="Posição Y topo" value={back.contentsTopY} min={0} max={600} onChange={(v) => patchBack('contentsTopY', v)} />
                  <SliderField label="Tamanho da fonte" value={back.fontSize} min={8} max={40} onChange={(v) => patchBack('fontSize', v)} />
                  <SliderField label="Espaçamento entre linhas" value={back.lineHeightRatio} min={1} max={4} step={0.05} onChange={(v) => patchBack('lineHeightRatio', v)} />
                  <ColorField label="Cor do texto" value={back.contentsColor} onChange={(v) => patchBack('contentsColor', v)} />

                  <Section title="Carga horária" />
                  <SliderField label="Posição Y" value={back.workloadY} min={0} max={780} onChange={(v) => patchBack('workloadY', v)} />
                  <SliderField label="Tamanho da fonte" value={back.workloadFontSize} min={8} max={50} onChange={(v) => patchBack('workloadFontSize', v)} />
                  <ColorField label="Cor" value={back.workloadColor} onChange={(v) => patchBack('workloadColor', v)} />
                </>
              )}
            </div>
          </div>

          {/* Preview area */}
          <div className="flex-1 overflow-auto bg-[#181818] flex items-start justify-center p-6 min-w-0">
            <div className="flex flex-col items-center gap-2">
              <p className="text-gray-600 text-[10px] uppercase tracking-widest mb-1">
                {tab === 'front' ? 'Frente' : 'Verso'}
              </p>
              {/* Clipping wrapper so transform doesn't break layout */}
              <div
                className="rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-elitte-gold/10"
                style={{ width: CERT_W * SCALE, height: CERT_H * SCALE, flexShrink: 0 }}
              >
                <div style={{ transformOrigin: 'top left', transform: `scale(${SCALE})`, width: CERT_W, height: CERT_H }}>
                  {tab === 'front' ? (
                    <TemplateGenericFront
                      student={DEMO_STUDENT}
                      courseData={demoCourse}
                      frontDataUrl={resolvedFrontSrc}
                      textConfig={front}
                    />
                  ) : (
                    <TemplateGenericBack
                      courseData={demoCourse}
                      backDataUrl={resolvedBackSrc}
                      config={back}
                    />
                  )}
                </div>
              </div>
              <p className="text-gray-700 text-[10px] mt-1">Pré-visualização em tempo real</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
