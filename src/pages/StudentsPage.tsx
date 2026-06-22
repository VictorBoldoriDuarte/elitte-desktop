import { useState, useRef } from 'react';
import { Student, CourseType } from '../types/student';
import { Company } from '../types/company';
import StudentForm from '../components/StudentForm/StudentForm';
import StudentTable from '../components/StudentTable/StudentTable';
import { Download, Upload, FileSpreadsheet, Trash2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  students: Student[];
  companies?: Company[];
  onAdd: (name: string, cpf: string, courseType: CourseType, companyId?: number | null) => string | null;
  onUpdate: (id: string, name: string, cpf: string, courseType: CourseType, companyId?: number | null) => string | null;
  onDelete: (id: string) => void;
  onClear: () => void;
  onExport: () => void;
  onImport: (file: File) => Promise<string | null>;
  onImportExcel: (file: File) => Promise<string | null>;
  onImportExcelElectron?: () => Promise<string | null>;
}

export default function StudentsPage({
  students, companies = [], onAdd, onUpdate, onDelete, onClear, onExport, onImport,
  onImportExcel, onImportExcelElectron,
}: Props) {
  const [editing, setEditing] = useState<Student | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const xlsxInputRef = useRef<HTMLInputElement>(null);

  const handleUpdate = (name: string, cpf: string, courseType: CourseType, companyId?: number | null): string | null => {
    if (!editing) return 'Erro interno.';
    const err = onUpdate(editing.id, name, cpf, courseType, companyId);
    if (!err) setEditing(null);
    return err;
  };

  const showFeedback = (err: string | null, prevCount: number) => {
    setImportError(err);
    if (!err) {
      const added = students.length - prevCount;
      setImportSuccess(added > 0 ? `${added} aluno(s) importado(s) com sucesso.` : null);
      setTimeout(() => setImportSuccess(null), 4000);
    }
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = await onImport(file);
    setImportError(err);
    e.target.value = '';
  };

  const handleImportXlsx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const prev = students.length;
    const err = await onImportExcel(file);
    showFeedback(err, prev);
    e.target.value = '';
  };

  const handleImportXlsxElectron = async () => {
    if (!onImportExcelElectron) return;
    const prev = students.length;
    const err = await onImportExcelElectron();
    showFeedback(err, prev);
  };

  const handleClear = () => {
    if (showClearConfirm) {
      onClear();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 3000);
    }
  };

  const isElectron = !!window.electronAPI;

  return (
    <div className="max-w-5xl space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-gray-500 text-sm">
          {students.length > 0
            ? `${students.length} aluno(s) cadastrado(s). CPF obrigatório e validado.`
            : 'Adicione os alunos que receberão certificados.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {/* Export JSON */}
          <button
            onClick={onExport}
            disabled={students.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed text-gray-300 text-xs font-medium rounded-lg transition-colors border border-white/10"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar JSON
          </button>

          {/* Import JSON */}
          <button
            onClick={() => jsonInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium rounded-lg transition-colors border border-white/10"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar JSON
          </button>
          <input ref={jsonInputRef} type="file" accept=".json" className="hidden" onChange={handleImportJSON} />

          {/* Import Excel/CSV — Electron usa dialog nativo, web usa file input */}
          {isElectron ? (
            <button
              onClick={handleImportXlsxElectron}
              className="flex items-center gap-2 px-4 py-2 bg-green-900/30 hover:bg-green-900/50 text-green-300 text-xs font-medium rounded-lg transition-colors border border-green-700/40"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Importar Excel / CSV
            </button>
          ) : (
            <>
              <button
                onClick={() => xlsxInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-green-900/30 hover:bg-green-900/50 text-green-300 text-xs font-medium rounded-lg transition-colors border border-green-700/40"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Importar Excel / CSV
              </button>
              <input
                ref={xlsxInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleImportXlsx}
              />
            </>
          )}

          {/* Clear */}
          <button
            onClick={handleClear}
            disabled={students.length === 0}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors border disabled:opacity-40 disabled:cursor-not-allowed ${
              showClearConfirm
                ? 'bg-red-700 text-white border-red-600'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {showClearConfirm ? 'Confirmar limpeza' : 'Limpar turma'}
          </button>

          {students.length > 0 && (
            <Link
              to="/preview"
              className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light text-white text-xs font-medium rounded-lg transition-colors shadow shadow-elitte-red/20"
            >
              Ver Pré-visualização
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Excel hint */}
      <div className="px-4 py-2 bg-green-950/30 border border-green-800/20 rounded-lg text-green-600 text-xs">
        Excel/CSV: use colunas <strong>nome</strong>, <strong>cpf</strong>, <strong>tipo</strong> (Formação ou Reciclagem)
      </div>

      {/* Feedback messages */}
      {importError && (
        <div className="px-4 py-3 bg-red-900/30 border border-red-500/30 rounded-lg text-red-300 text-sm whitespace-pre-line">
          {importError}
        </div>
      )}
      {importSuccess && (
        <div className="px-4 py-3 bg-green-900/30 border border-green-500/30 rounded-lg text-green-300 text-sm">
          {importSuccess}
        </div>
      )}

      <StudentForm
        onSubmit={editing ? handleUpdate : onAdd}
        onCancel={editing ? () => setEditing(null) : undefined}
        editing={editing}
        companies={companies}
      />

      <StudentTable students={students} onEdit={setEditing} onDelete={onDelete} />
    </div>
  );
}
