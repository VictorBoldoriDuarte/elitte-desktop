import { useState } from 'react';
import { Company } from '../../types/company';
import { Pencil, Trash2, Building2 } from 'lucide-react';

interface Props {
  companies: Company[];
  onEdit: (company: Company) => void;
  onDelete: (id: number) => void;
}

export default function CompanyTable({ companies, onEdit, onDelete }: Props) {
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    if (confirmId === id) {
      onDelete(id);
      setConfirmId(null);
    } else {
      setConfirmId(id);
      setTimeout(() => setConfirmId(null), 3000);
    }
  };

  if (companies.length === 0) {
    return (
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-12 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-elitte-red/10 border border-elitte-gold/20 flex items-center justify-center">
            <Building2 className="w-7 h-7 text-gray-600" />
          </div>
        </div>
        <p className="text-gray-500 text-sm">Nenhuma empresa cadastrada ainda.</p>
        <p className="text-gray-600 text-xs mt-1">Use o formulário acima para adicionar empresas.</p>
      </div>
    );
  }

  return (
    <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 overflow-hidden">
      <div className="px-6 py-4 border-b border-elitte-gold/20 flex items-center justify-between">
        <span className="text-white font-semibold text-sm">Empresas Cadastradas</span>
        <span className="bg-elitte-red/20 text-elitte-red-light text-xs font-bold px-2.5 py-1 rounded-full">
          {companies.length} {companies.length === 1 ? 'empresa' : 'empresas'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-elitte-gold/10">
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Nome</th>
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">CNPJ</th>
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Responsável</th>
              <th className="text-left px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Cidade/UF</th>
              <th className="text-right px-6 py-3 text-gray-500 font-medium text-xs uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-elitte-gold/10">
            {companies.map((company) => (
              <tr key={company.id} className="hover:bg-white/3 transition-colors">
                <td className="px-6 py-4 text-white font-medium">{company.name}</td>
                <td className="px-6 py-4 text-gray-400 font-mono">{company.cnpj || '—'}</td>
                <td className="px-6 py-4 text-gray-400">{company.responsible_name || '—'}</td>
                <td className="px-6 py-4 text-gray-400">
                  {company.city ? `${company.city}${company.state ? ` - ${company.state}` : ''}` : '—'}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(company)}
                      className="p-2 rounded-lg text-gray-400 hover:text-elitte-gold hover:bg-elitte-gold/10 transition-colors"
                      title="Editar"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(company.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        confirmId === company.id
                          ? 'text-white bg-red-600 hover:bg-red-700'
                          : 'text-gray-400 hover:text-red-400 hover:bg-red-400/10'
                      }`}
                      title={confirmId === company.id ? 'Clique para confirmar exclusão' : 'Excluir'}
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
