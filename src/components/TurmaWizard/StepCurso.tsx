import { useState } from 'react';
import { CourseData } from '../../types/course';
import { TEMPLATES } from '../../types/certificate';
import { readCustomTemplates } from '../../hooks/useCustomTemplates';
import { DEFAULT_CONTENTS } from '../../data/contents';
import { useCustomContents } from '../../hooks/useCustomContents';
import { BookOpen, Check, Plus, X, ListChecks, CheckSquare, Square } from 'lucide-react';

import frontOficial  from '../../assets/certificates/modelo-oficial/front.png';
import frontBasico01 from '../../assets/certificates/modelo-basico-01/front.png';
import frontBasico02 from '../../assets/certificates/modelo-basico-02/front.png';

interface Props {
  courseData: CourseData;
  onChange: (partial: Partial<CourseData>) => void;
}

const inputCls =
  'w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors';

const STATES = [
  'AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA',
  'PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO',
];

const STATIC_FRONTS: Record<string, string> = {
  'modelo-oficial':   frontOficial,
  'modelo-basico-01': frontBasico01,
  'modelo-basico-02': frontBasico02,
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-gray-400 text-sm mb-1">{label}</label>
      {children}
    </div>
  );
}

export default function StepCurso({ courseData, onChange }: Props) {
  const customTpls = readCustomTemplates();
  const { customContents, addContent: addCustomContent, removeContent: removeCustomContent } = useCustomContents();
  const [newContentLabel, setNewContentLabel] = useState('');

  const allContents = [...DEFAULT_CONTENTS, ...customContents];

  const toggleContent = (id: string) => {
    const next = courseData.contents.includes(id)
      ? courseData.contents.filter((c) => c !== id)
      : [...courseData.contents, id];
    onChange({ contents: next });
  };

  const selectAllContents = () => {
    onChange({ contents: allContents.map((c) => c.id) });
  };

  const clearContents = () => {
    onChange({ contents: [] });
  };

  const handleAddContent = () => {
    if (!newContentLabel.trim()) return;
    addCustomContent(newContentLabel);
    setNewContentLabel('');
  };

  const handleRemoveCustomContent = (id: string) => {
    removeCustomContent(id);
    onChange({ contents: courseData.contents.filter((c) => c !== id) });
  };

  const allTemplates = [
    ...TEMPLATES.map((t) => ({ id: t.id, name: t.name, frontSrc: STATIC_FRONTS[t.id] ?? '' })),
    ...customTpls.map((t) => ({ id: t.id, name: t.name, frontSrc: t.frontDataUrl })),
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-white text-lg font-bold mb-1">Dados do Curso</h2>
      <p className="text-gray-500 text-sm mb-5">
        Preencha as informações do treinamento. Campos marcados com * são obrigatórios.
      </p>

      {/* Informações básicas */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Informações Gerais</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Data do Curso *">
            <input
              type="date"
              value={courseData.date}
              onChange={(e) => onChange({ date: e.target.value })}
              className={inputCls}
            />
          </Field>

          <Field label="Carga Horária (horas) *">
            <input
              type="number"
              min={1}
              value={courseData.workload}
              onChange={(e) => onChange({ workload: e.target.value })}
              placeholder="16"
              className={inputCls}
            />
          </Field>

          <Field label="Cidade *">
            <input
              type="text"
              value={courseData.city}
              onChange={(e) => onChange({ city: e.target.value })}
              placeholder="Campo Grande"
              className={inputCls}
            />
          </Field>

          <Field label="Estado">
            <select
              value={courseData.state}
              onChange={(e) => onChange({ state: e.target.value })}
              className={inputCls}
            >
              {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Validade (meses)">
            <input
              type="number"
              min={1}
              value={courseData.validityMonths}
              onChange={(e) => onChange({ validityMonths: e.target.value })}
              placeholder="12"
              className={inputCls}
            />
          </Field>
        </div>
      </div>

      {/* Conteúdo programático */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-elitte-gold" />
            <h3 className="text-white font-semibold text-sm">Conteúdo Programático</h3>
            <span className="text-gray-600 text-xs">· aparece no certificado</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={selectAllContents}
              className="text-xs px-3 py-1.5 bg-elitte-gold/10 hover:bg-elitte-gold/20 text-elitte-gold rounded-lg transition-colors"
            >
              Selecionar Todos
            </button>
            <button
              type="button"
              onClick={clearContents}
              className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-lg transition-colors"
            >
              Limpar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DEFAULT_CONTENTS.map((item) => {
            const checked = courseData.contents.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleContent(item.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left transition-all duration-150 ${
                  checked
                    ? 'bg-elitte-red/10 border-elitte-red/40 text-white'
                    : 'bg-[#111] border-elitte-gold/10 text-gray-500 hover:border-elitte-gold/20 hover:text-gray-300'
                }`}
              >
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-elitte-red flex-shrink-0" />
                ) : (
                  <Square className="w-4 h-4 flex-shrink-0" />
                )}
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}

          {customContents.map((item) => {
            const checked = courseData.contents.includes(item.id);
            return (
              <div key={item.id} className="relative group">
                <button
                  type="button"
                  onClick={() => toggleContent(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left transition-all duration-150 pr-8 ${
                    checked
                      ? 'bg-elitte-red/10 border-elitte-red/40 text-white'
                      : 'bg-[#111] border-elitte-gold/10 text-gray-500 hover:border-elitte-gold/20 hover:text-gray-300'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-elitte-red flex-shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span className="text-sm">{item.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveCustomContent(item.id)}
                  title="Remover conteúdo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Adicionar conteúdo personalizado */}
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={newContentLabel}
            onChange={(e) => setNewContentLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddContent(); } }}
            placeholder="Novo conteúdo personalizado..."
            className={`${inputCls} flex-1`}
          />
          <button
            type="button"
            onClick={handleAddContent}
            disabled={!newContentLabel.trim()}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-40 disabled:cursor-not-allowed text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30 flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            Adicionar
          </button>
        </div>

        <p className="text-gray-600 text-xs mt-3">
          {courseData.contents.length} de {allContents.length} conteúdos selecionados
          {customContents.length > 0 && ` (${customContents.length} personalizados)`}
        </p>
      </div>

      {/* Modelo do Certificado — preview visual */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <h3 className="text-white font-semibold text-sm mb-4">Modelo do Certificado</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {allTemplates.map((tpl) => {
            const isSelected = courseData.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ templateId: tpl.id })}
                className={`rounded-xl border overflow-hidden text-left transition-all focus:outline-none ${
                  isSelected
                    ? 'border-elitte-red/70 ring-2 ring-elitte-red/25 shadow-md shadow-elitte-red/10'
                    : 'border-elitte-gold/10 hover:border-elitte-gold/40'
                }`}
              >
                {/* Imagem preview da frente */}
                <div className="relative" style={{ aspectRatio: '1122 / 794', background: '#111' }}>
                  {tpl.frontSrc ? (
                    <img
                      src={tpl.frontSrc}
                      alt={tpl.name}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-gray-700 text-xs">Sem imagem</span>
                    </div>
                  )}
                  {isSelected && (
                    <div className="absolute inset-0 bg-elitte-red/10 flex items-start justify-end p-2">
                      <span className="w-5 h-5 rounded-full bg-elitte-red flex items-center justify-center shadow-sm">
                        <Check className="w-3 h-3 text-white" />
                      </span>
                    </div>
                  )}
                </div>

                {/* Nome */}
                <div className={`px-3 py-2 ${isSelected ? 'bg-elitte-red/10' : 'bg-[#111]'}`}>
                  <p className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                    {tpl.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
