import { TEMPLATES } from '../../types/certificate';
import { CustomTemplate } from '../../hooks/useCustomTemplates';
import { Check, Trash2, Settings2 } from 'lucide-react';

import frontOficial   from '../../assets/certificates/modelo-oficial/front.png';
import frontBasico01  from '../../assets/certificates/modelo-basico-01/front.png';
import frontBasico02  from '../../assets/certificates/modelo-basico-02/front.png';

const STATIC_PREVIEWS: Record<string, string> = {
  'modelo-oficial':   frontOficial,
  'modelo-basico-01': frontBasico01,
  'modelo-basico-02': frontBasico02,
};

interface Props {
  selected: string;
  onSelect: (id: string) => void;
  customTemplates: CustomTemplate[];
  hiddenIds: string[];
  onDelete: (id: string) => void;
  onPersonalize: (id: string) => void;
}

export default function TemplateSelector({
  selected, onSelect, customTemplates, hiddenIds, onDelete, onPersonalize,
}: Props) {
  const staticTemplates = TEMPLATES.filter((t) => !hiddenIds.includes(t.id));

  const all = [
    ...staticTemplates.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      preview: STATIC_PREVIEWS[t.id] ?? null,
      deletable: t.id !== 'modelo-oficial',
    })),
    ...customTemplates.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      preview: t.frontDataUrl,
      deletable: true,
    })),
  ];

  if (all.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-500 text-sm">
        Nenhum modelo disponível. Adicione um abaixo.
      </div>
    );
  }

  return (
    <div data-tour="config-modelos-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {all.map((tpl) => {
        const isSelected = selected === tpl.id;
        return (
          <div key={tpl.id} className="relative group">
            <button
              type="button"
              onClick={() => onSelect(tpl.id)}
              className={`w-full relative rounded-xl overflow-hidden border-2 transition-all duration-200 text-left ${
                isSelected
                  ? 'border-elitte-red shadow-lg shadow-elitte-red/30 scale-105'
                  : 'border-elitte-gold/10 hover:border-elitte-gold/30 hover:scale-102'
              }`}
            >
              <div className="aspect-video overflow-hidden" style={{ minHeight: 110 }}>
                {tpl.preview ? (
                  <img src={tpl.preview} alt={tpl.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-700 flex items-center justify-center">
                    <span className="text-white/30 text-xs">{tpl.name}</span>
                  </div>
                )}
              </div>
              <div className="bg-elitte-gray px-4 py-3">
                <div className="flex items-center justify-between mb-1 gap-2">
                  <span className="text-white font-semibold text-sm truncate">{tpl.name}</span>
                  {isSelected && (
                    <span className="flex items-center justify-center w-5 h-5 bg-elitte-red rounded-full flex-shrink-0">
                      <Check className="w-3 h-3 text-white" />
                    </span>
                  )}
                </div>
                <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{tpl.description}</p>
              </div>
              {isSelected && (
                <div className="absolute inset-0 border-2 border-elitte-red rounded-xl pointer-events-none" />
              )}
            </button>

            {/* Botão Personalizar Textos */}
            <button
              type="button"
              onClick={() => onPersonalize(tpl.id)}
              title="Personalizar textos"
              className="absolute bottom-[52px] right-2 flex items-center gap-1 px-2 py-1 bg-black/70 hover:bg-elitte-gold/80 text-white rounded-md text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <Settings2 className="w-3 h-3" />
              Personalizar
            </button>

            {tpl.deletable && (
              <button
                type="button"
                onClick={() => {
                  if (isSelected) onSelect('modelo-oficial');
                  onDelete(tpl.id);
                }}
                title="Remover modelo"
                className="absolute top-2 right-2 w-7 h-7 bg-black/70 hover:bg-red-700 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
