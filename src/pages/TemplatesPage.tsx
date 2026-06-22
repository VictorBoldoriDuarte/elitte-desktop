import { useState, useRef } from 'react';
import { CourseData } from '../types/course';
import TemplateSelector from '../components/TemplateSelector/TemplateSelector';
import TemplateEditor from '../components/TemplateEditor/TemplateEditor';
import { useCustomTemplates } from '../hooks/useCustomTemplates';
import { TEMPLATES } from '../types/certificate';
import { Link } from 'react-router-dom';
import { ChevronRight, Upload, Plus } from 'lucide-react';

interface Props {
  selected: string;
  onSelect: (id: string) => void;
  courseData: CourseData;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function TemplatesPage({ selected, onSelect }: Props) {
  const { customTemplates, hiddenIds, addTemplate, removeTemplate } = useCustomTemplates();

  const [newName,      setNewName]      = useState('');
  const [frontFile,    setFrontFile]    = useState<File | null>(null);
  const [backFile,     setBackFile]     = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [backPreview,  setBackPreview]  = useState<string | null>(null);
  const [error,        setError]        = useState<string | null>(null);
  const [adding,       setAdding]       = useState(false);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);

  const frontRef = useRef<HTMLInputElement>(null);
  const backRef  = useRef<HTMLInputElement>(null);

  const handleFront = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFrontFile(f); setFrontPreview(await fileToDataUrl(f)); setError(null);
  };

  const handleBack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setBackFile(f); setBackPreview(await fileToDataUrl(f)); setError(null);
  };

  const handleAdd = async () => {
    if (!newName.trim()) { setError('Informe o nome do modelo.'); return; }
    if (!frontFile)      { setError('Selecione a imagem da frente.'); return; }
    if (!backFile)       { setError('Selecione a imagem do verso.'); return; }
    setAdding(true);
    try {
      addTemplate({
        name: newName.trim(),
        description: 'Modelo personalizado',
        frontDataUrl: await fileToDataUrl(frontFile),
        backDataUrl:  await fileToDataUrl(backFile),
      });
      setNewName(''); setFrontFile(null); setBackFile(null);
      setFrontPreview(null); setBackPreview(null); setError(null);
      if (frontRef.current) frontRef.current.value = '';
      if (backRef.current)  backRef.current.value  = '';
    } finally { setAdding(false); }
  };

  // Resolve template name and data URLs for the editor
  const editorInfo = (() => {
    if (!editingId) return null;
    const staticTpl = TEMPLATES.find((t) => t.id === editingId);
    if (staticTpl) return { name: staticTpl.name, frontDataUrl: undefined, backDataUrl: undefined };
    const customTpl = customTemplates.find((t) => t.id === editingId);
    if (customTpl) return { name: customTpl.name, frontDataUrl: customTpl.frontDataUrl, backDataUrl: customTpl.backDataUrl };
    return null;
  })();

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">
          Escolha o layout visual que será aplicado na frente e no verso de todos os certificados.
          Passe o mouse sobre um modelo e clique em <strong className="text-gray-300">Personalizar</strong> para ajustar textos.
        </p>
        <Link
          to="/preview"
          className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg transition-colors shadow shadow-elitte-red/20"
        >
          Ver Pré-visualização
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <TemplateSelector
        selected={selected}
        onSelect={onSelect}
        customTemplates={customTemplates}
        hiddenIds={hiddenIds}
        onDelete={removeTemplate}
        onPersonalize={setEditingId}
      />

      {/* Adicionar novo modelo */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Adicionar Novo Modelo</h3>
        </div>

        <div>
          <label className="block text-gray-400 text-sm mb-1">Nome do Modelo *</label>
          <input
            type="text"
            value={newName}
            onChange={(e) => { setNewName(e.target.value); setError(null); }}
            placeholder="Ex: Modelo Corporativo"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-400 text-sm mb-2">Frente do Certificado *</label>
            <button
              type="button"
              onClick={() => frontRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-dashed border-elitte-gold/30 hover:border-elitte-gold/60 rounded-lg text-gray-400 hover:text-gray-200 text-sm transition-colors"
            >
              <Upload className="w-4 h-4" />
              {frontFile ? frontFile.name : 'Selecionar frente.png'}
            </button>
            <input ref={frontRef} type="file" accept="image/*" className="hidden" onChange={handleFront} />
            {frontPreview && (
              <img src={frontPreview} alt="Frente" className="mt-2 w-full rounded-lg border border-elitte-gold/10 object-cover" style={{ maxHeight: 90 }} />
            )}
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-2">Verso do Certificado *</label>
            <button
              type="button"
              onClick={() => backRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-dashed border-elitte-gold/30 hover:border-elitte-gold/60 rounded-lg text-gray-400 hover:text-gray-200 text-sm transition-colors"
            >
              <Upload className="w-4 h-4" />
              {backFile ? backFile.name : 'Selecionar verso.png'}
            </button>
            <input ref={backRef} type="file" accept="image/*" className="hidden" onChange={handleBack} />
            {backPreview && (
              <img src={backPreview} alt="Verso" className="mt-2 w-full rounded-lg border border-elitte-gold/10 object-cover" style={{ maxHeight: 90 }} />
            )}
          </div>
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="button"
          onClick={handleAdd}
          disabled={adding}
          className="flex items-center gap-2 px-5 py-2.5 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-50 text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30"
        >
          <Plus className="w-4 h-4" />
          {adding ? 'Salvando...' : 'Adicionar Modelo'}
        </button>
      </div>

      {/* Editor modal */}
      {editingId && editorInfo && (
        <TemplateEditor
          templateId={editingId}
          templateName={editorInfo.name}
          frontDataUrl={editorInfo.frontDataUrl}
          backDataUrl={editorInfo.backDataUrl}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
