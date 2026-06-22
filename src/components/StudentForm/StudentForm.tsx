import { useState, useEffect } from 'react';
import { Student, CourseType } from '../../types/student';
import { Company } from '../../types/company';
import { formatCPF, validateCPF } from '../../utils/cpfValidator';
import { useStudentHistory } from '../../hooks/useStudentHistory';
import { UserPlus, Save, X, History, AlertTriangle } from 'lucide-react';

interface Props {
  onSubmit: (name: string, cpf: string, courseType: CourseType, companyId?: number | null) => string | null;
  onCancel?: () => void;
  editing?: Student | null;
  companies?: Company[];
}

export default function StudentForm({ onSubmit, onCancel, editing, companies = [] }: Props) {
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [courseType, setCourseType] = useState<CourseType>('Formação');
  const [companyId, setCompanyId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [cpfError, setCpfError] = useState<string | null>(null);
  const { result: history, lookup, clear } = useStudentHistory();

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setCpf(editing.cpf);
      setCourseType(editing.courseType);
      setCompanyId(editing.companyId ? String(editing.companyId) : '');
    } else {
      setName('');
      setCpf('');
      setCourseType('Formação');
      setCompanyId('');
    }
    setError(null);
    setCpfError(null);
    clear();
  }, [editing, clear]);

  const handleCpfChange = (raw: string) => {
    const formatted = formatCPF(raw);
    setCpf(formatted);
    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 11) {
      setCpfError(validateCPF(formatted) ? null : 'CPF inválido.');
      if (validateCPF(formatted)) lookup(formatted); else clear();
    } else {
      setCpfError(null);
      clear();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Nome é obrigatório.'); return; }
    if (cpfError) { setError(cpfError); return; }
    const result = onSubmit(name, cpf, courseType, companyId ? Number(companyId) : null);
    if (result) {
      setError(result);
    } else {
      setName('');
      setCpf('');
      setCourseType('Formação');
      setCompanyId('');
      setError(null);
      setCpfError(null);
      clear();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
      <div className="flex items-center gap-2 mb-6">
        <UserPlus className="w-5 h-5 text-elitte-gold" />
        <h2 className="text-white font-semibold text-base">
          {editing ? 'Editar Aluno' : 'Adicionar Aluno'}
        </h2>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-500/40 rounded-lg text-red-300 text-sm flex items-center gap-2">
          <X className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Name */}
        <div className="md:col-span-1">
          <label className="block text-gray-400 text-sm mb-1">Nome Completo *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(null); }}
            placeholder="Nome completo do aluno"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
            required
          />
        </div>

        {/* CPF */}
        <div>
          <label className="block text-gray-400 text-sm mb-1">CPF *</label>
          <input
            type="text"
            value={cpf}
            onChange={(e) => { handleCpfChange(e.target.value); setError(null); }}
            placeholder="000.000.000-00"
            maxLength={14}
            className={`w-full bg-[#111] border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none transition-colors ${
              cpfError ? 'border-red-500/60 focus:border-red-500' : 'border-elitte-gold/20 focus:border-elitte-gold/60'
            }`}
            required
          />
          {cpfError && <p className="text-red-400 text-xs mt-1">{cpfError}</p>}
        </div>

        {/* Type */}
        <div>
          <label className="block text-gray-400 text-sm mb-1">Tipo do Curso *</label>
          <select
            value={courseType}
            onChange={(e) => setCourseType(e.target.value as CourseType)}
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          >
            <option value="Formação">Formação</option>
            <option value="Reciclagem">Reciclagem</option>
          </select>
        </div>

        {/* Company */}
        <div>
          <label className="block text-gray-400 text-sm mb-1">Empresa</label>
          <select
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          >
            <option value="">Sem empresa vinculada</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* CPF history / Formação-Reciclagem suggestion */}
      {history && (
        <div className="mt-4 px-4 py-3 bg-[#111] border border-elitte-gold/10 rounded-lg">
          {history.hasFormation && (
            <p className="flex items-center gap-2 text-amber-400 text-xs font-medium mb-2">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              Este aluno já possui Formação registrada. Sugestão: cadastrar como Reciclagem.
            </p>
          )}
          <p className="flex items-center gap-2 text-gray-400 text-xs mb-2">
            <History className="w-3.5 h-3.5 flex-shrink-0" />
            Histórico encontrado:
          </p>
          <div className="space-y-1">
            {history.history.slice(0, 5).map((rec) => (
              <p key={rec.id} className="text-gray-500 text-xs font-mono">
                {rec.course_date} — {rec.course_type} — {rec.company_name || 'Sem empresa'} — {rec.workload}h
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg transition-colors shadow-md shadow-elitte-red/20"
        >
          <Save className="w-4 h-4" />
          {editing ? 'Salvar Alterações' : 'Adicionar Aluno'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
