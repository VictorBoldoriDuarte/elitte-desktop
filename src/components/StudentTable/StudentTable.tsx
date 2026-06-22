import { useState } from 'react';
import { Student, CourseType } from '../../types/student';
import { Pencil, Trash2, Shield, RefreshCw, Download, ArrowUpDown, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Props {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
  generatedIds?: Set<string>;
  exportName?: string;
}

type SortDir = 'none' | 'asc' | 'desc';

export default function StudentTable({ students, onEdit, onDelete, generatedIds, exportName = 'alunos' }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [sort, setSort] = useState<SortDir>('none');

  const sorted = sort === 'none'
    ? students
    : [...students].sort((a, b) =>
        sort === 'asc'
          ? a.name.localeCompare(b.name, 'pt-BR')
          : b.name.localeCompare(a.name, 'pt-BR')
      );

  const cycleSort = () => setSort((s) => s === 'none' ? 'asc' : s === 'asc' ? 'desc' : 'none');

  const handleExport = () => {
    const rows = sorted.map((s, i) => ({
      'Nº':   i + 1,
      'Nome': s.name,
      'CPF':  s.cpf || '—',
      'Tipo': s.courseType,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 4 }, { wch: 40 }, { wch: 16 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Alunos');
    XLSX.writeFile(wb, `${exportName}.xlsx`);
  };

  const handleDelete = (id: string) => {
    if (confirmId === id) {
      onDelete(id);
      setConfirmId(null);
    } else {
      setConfirmId(id);
      setTimeout(() => setConfirmId(null), 3000);
    }
  };

  if (students.length === 0) {
    return (
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-12 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-elitte-red/10 border border-elitte-gold/20 flex items-center justify-center">
            <Shield className="w-7 h-7 text-gray-600" />
          </div>
        </div>
        <p className="text-gray-500 text-sm">Nenhum aluno cadastrado ainda.</p>
        <p className="text-gray-600 text-xs mt-1">Use o formulário acima para adicionar alunos.</p>
      </div>
    );
  }

  return (
    <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 overflow-hidden">
      <div className="px-6 py-4 border-b border-elitte-gold/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-white font-semibold text-sm">Alunos Cadastrados</span>
          <span className="bg-elitte-red/20 text-elitte-red-light text-xs font-bold px-2.5 py-1 rounded-full">
            {students.length} {students.length === 1 ? 'aluno' : 'alunos'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={cycleSort}
            title={sort === 'none' ? 'Ordenar A→Z' : sort === 'asc' ? 'Ordenar Z→A' : 'Remover ordem'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors border ${
              sort !== 'none'
                ? 'bg-elitte-gold/10 text-elitte-gold border-elitte-gold/20'
                : 'bg-white/5 text-gray-500 hover:text-gray-200 border-white/10 hover:border-white/20'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {sort === 'asc' ? 'A→Z' : sort === 'desc' ? 'Z→A' : 'Ordenar'}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white/5 text-gray-500 hover:text-gray-200 border border-white/10 hover:border-white/20 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Excel
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-elitte-gold/10">
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">#</th>
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Nome</th>
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">CPF</th>
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Tipo</th>
              <th className="text-right px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-elitte-gold/10">
            {sorted.map((student, index) => (
              <tr key={student.id} className="hover:bg-white/3 transition-colors">
                <td className="px-6 py-4 text-gray-600">{index + 1}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium">{student.name}</span>
                    {generatedIds?.has(student.id) && (
                      <span title="PDF gerado" className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-1.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5" /> PDF
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-400 font-mono">{student.cpf}</td>
                <td className="px-6 py-4">
                  <TypeBadge type={student.courseType} />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(student)}
                      className="p-2 rounded-lg text-gray-400 hover:text-elitte-gold hover:bg-elitte-gold/10 transition-colors"
                      title="Editar"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(student.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        confirmId === student.id
                          ? 'text-white bg-red-600 hover:bg-red-700'
                          : 'text-gray-400 hover:text-red-400 hover:bg-red-400/10'
                      }`}
                      title={confirmId === student.id ? 'Clique para confirmar exclusão' : 'Excluir'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TypeBadge({ type }: { type: CourseType }) {
  return type === 'Formação' ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-900/30 text-blue-300 text-xs font-medium rounded-full border border-blue-500/20">
      <Shield className="w-3 h-3" />
      Formação
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-900/30 text-amber-300 text-xs font-medium rounded-full border border-amber-500/20">
      <RefreshCw className="w-3 h-3" />
      Reciclagem
    </span>
  );
}
