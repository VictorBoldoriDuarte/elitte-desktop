import { useState, useEffect } from 'react';
import { CourseData } from '../../types/course';
import { DEFAULT_CONTENTS } from '../../data/contents';
import { useCustomContents } from '../../hooks/useCustomContents';
import { useSignatories } from '../../hooks/useSignatories';
import { INSTRUCTORS } from '../../data/instructors';
import { BookOpen, CheckSquare, Square, Plus, X } from 'lucide-react';

interface Props {
  courseData: CourseData;
  onChange: (partial: Partial<CourseData>) => void;
}

export default function CourseForm({ courseData, onChange }: Props) {
  const { customContents, addContent, removeContent } = useCustomContents();
  const { signatories: dbSignatories } = useSignatories(true);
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
    addContent(newContentLabel);
    setNewContentLabel('');
  };

  const handleRemoveCustomContent = (id: string) => {
    removeContent(id);
    onChange({ contents: courseData.contents.filter((c) => c !== id) });
  };

  const toggleInstructor = (id: string) => {
    const next = courseData.instructors.includes(id)
      ? courseData.instructors.filter((i) => i !== id)
      : [...courseData.instructors, id];
    onChange({ instructors: next });
  };

  return (
    <div className="space-y-6">
      {/* Basic info */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
        <div className="flex items-center gap-2 mb-6">
          <BookOpen className="w-5 h-5 text-elitte-gold" />
          <h2 className="text-white font-semibold">Informações Gerais</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Field label="Cidade *">
            <input
              type="text"
              value={courseData.city}
              onChange={(e) => onChange({ city: e.target.value })}
              placeholder="Campo Grande"
              className={inputCls}
            />
          </Field>

          <Field label="Estado *">
            <select
              value={courseData.state}
              onChange={(e) => onChange({ state: e.target.value })}
              className={inputCls}
            >
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>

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
              placeholder="8"
              className={inputCls}
            />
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

        <div className="mt-5">
          <Field label="Texto Legal / Normativo">
            <textarea
              value={courseData.legalText}
              onChange={(e) => onChange({ legalText: e.target.value })}
              rows={2}
              className={`${inputCls} resize-none`}
            />
          </Field>
        </div>
      </div>

      {/* Contents */}
      <div data-tour="turma-conteudos" className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold">Conteúdos Ministrados</h2>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEFAULT_CONTENTS.map((item) => {
            const checked = courseData.contents.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleContent(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all duration-150 ${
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

          {/* Conteúdos personalizados */}
          {customContents.map((item) => {
            const checked = courseData.contents.includes(item.id);
            return (
              <div key={item.id} className="relative group">
                <button
                  type="button"
                  onClick={() => toggleContent(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all duration-150 pr-8 ${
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

        {/* Campo para adicionar novo conteúdo */}
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={newContentLabel}
            onChange={(e) => setNewContentLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddContent(); } }}
            placeholder="Novo conteúdo ministrado..."
            className="flex-1 bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
          <button
            type="button"
            onClick={handleAddContent}
            disabled={!newContentLabel.trim()}
            className="flex items-center gap-1.5 px-4 py-2 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-40 disabled:cursor-not-allowed text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30"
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

      {/* Signatories */}
      <div data-tour="turma-instrutores" className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
        <h2 className="text-white font-semibold mb-5">Assinantes / Responsáveis</h2>
        {dbSignatories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dbSignatories.map((sig) => {
              const checked = courseData.instructors.includes(String(sig.id));
              return (
                <button
                  key={sig.id}
                  type="button"
                  onClick={() => toggleInstructor(String(sig.id))}
                  className={`flex items-start gap-4 p-4 rounded-xl border text-left transition-all ${
                    checked
                      ? 'bg-elitte-red/10 border-elitte-red/40'
                      : 'bg-[#111] border-elitte-gold/10 hover:border-elitte-gold/20'
                  }`}
                >
                  <div className="mt-0.5">
                    {checked ? <CheckSquare className="w-5 h-5 text-elitte-red" /> : <Square className="w-5 h-5 text-gray-600" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-semibold text-sm">{sig.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{sig.role}</p>
                    {sig.registration && <p className="text-gray-500 text-xs">{sig.registration}</p>}
                    <p className="text-gray-500 text-xs">
                      {[sig.cpf ? `CPF: ${sig.cpf}` : null, sig.srte].filter(Boolean).join(' — ')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {INSTRUCTORS.map((inst) => {
              const checked = courseData.instructors.includes(inst.id);
              return (
                <button key={inst.id} type="button" onClick={() => toggleInstructor(inst.id)}
                  className={`flex items-start gap-4 p-4 rounded-xl border text-left transition-all ${
                    checked ? 'bg-elitte-red/10 border-elitte-red/40' : 'bg-[#111] border-elitte-gold/10 hover:border-elitte-gold/20'
                  }`}>
                  <div className="mt-0.5">{checked ? <CheckSquare className="w-5 h-5 text-elitte-red" /> : <Square className="w-5 h-5 text-gray-600" />}</div>
                  <div>
                    <p className="text-white font-semibold text-sm">{inst.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{inst.role}</p>
                    <p className="text-gray-500 text-xs">{inst.registration}</p>
                    <p className="text-gray-500 text-xs">{inst.cpf} — {inst.srte}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        <p className="text-gray-600 text-xs mt-3">
          {courseData.instructors.length} selecionado{courseData.instructors.length !== 1 ? 's' : ''}
          {dbSignatories.length === 0 && ' · Cadastre assinantes em Cadastros → Assinantes'}
        </p>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-gray-400 text-sm mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors';

const STATES = [
  'AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA',
  'PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO',
];
