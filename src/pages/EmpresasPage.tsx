import { useState } from 'react';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import CompanyForm from '../components/CompanyForm/CompanyForm';
import { Company } from '../types/company';
import { CLIENT_TYPES } from '../types/extinguisher';
import {
  Building2, Search, Pencil, Trash2, X, AlertTriangle,
  Phone, Mail, MapPin, ChevronDown, Plus,
} from 'lucide-react';

export default function EmpresasPage() {
  const { companies, addCompany, updateCompany, deleteCompany } = useCompaniesCtx();
  const [editing, setEditing] = useState<Company | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Company | null>(null);

  const handleSubmit = async (data: Partial<Company>) => {
    if (editing) {
      await updateCompany(editing.id, data);
      setEditing(null);
      setShowForm(false);
      return null;
    }
    const err = await addCompany(data);
    if (!err) setShowForm(false);
    return err;
  };

  const handleEdit = (c: Company) => {
    setEditing(c);
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (confirmDelete) {
      await deleteCompany(confirmDelete.id);
      setConfirmDelete(null);
    }
  };

  const filtered = companies.filter(c => {
    if (filterType && c.client_type !== filterType) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.cnpj ?? '').toLowerCase().includes(q) ||
        (c.responsible_name ?? '').toLowerCase().includes(q) ||
        (c.city ?? '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/20 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h1 className="text-white text-xl font-bold">Empresas</h1>
            <p className="text-gray-500 text-xs">{companies.length} empresa{companies.length !== 1 ? 's' : ''} cadastrada{companies.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg shadow-md shadow-elitte-red/20 transition-colors"
        >
          <Plus className="w-4 h-4" /> Nova Empresa
        </button>
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar empresa, CNPJ, responsável..."
            className="w-full pl-10 pr-3 py-2 bg-white/[0.04] border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none transition-colors"
          />
        </div>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-elitte-gold/40"
        >
          <option value="">Todos os tipos</option>
          {CLIENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Companies grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Building2 className="w-12 h-12 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">
            {companies.length === 0 ? 'Nenhuma empresa cadastrada.' : 'Nenhum resultado para os filtros aplicados.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(c => (
            <div key={c.id} className="bg-elitte-gray rounded-xl border border-elitte-gold/10 hover:border-elitte-gold/25 p-5 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-white font-semibold text-sm truncate">{c.name}</h3>
                  {c.client_type && (
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-sky-400/10 text-sky-400 border border-sky-400/20">
                      {c.client_type}
                    </span>
                  )}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(c)} title="Editar" className="p-1.5 text-gray-600 hover:text-elitte-gold rounded transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setConfirmDelete(c)} title="Excluir" className="p-1.5 text-gray-600 hover:text-red-400 rounded transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500">
                {c.cnpj && <p className="font-mono text-gray-400">{c.cnpj}</p>}
                {c.responsible_name && (
                  <p className="truncate">{c.responsible_name}</p>
                )}
                {(c.city || c.state) && (
                  <p className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {[c.city, c.state].filter(Boolean).join(' / ')}
                  </p>
                )}
                {c.phone && (
                  <p className="flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {c.phone}
                  </p>
                )}
                {c.email && (
                  <p className="flex items-center gap-1 truncate">
                    <Mail className="w-3 h-3" /> {c.email}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => { setShowForm(false); setEditing(null); }} />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CompanyForm
              onSubmit={handleSubmit}
              onCancel={() => { setShowForm(false); setEditing(null); }}
              editing={editing}
            />
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-elitte-dark border border-red-900/40 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-700/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Excluir Empresa</h3>
                <p className="text-gray-500 text-xs">{confirmDelete.name}</p>
              </div>
            </div>
            <p className="text-gray-400 text-xs mb-4">Esta ação não pode ser desfeita. Turmas e extintores vinculados não serão excluídos.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
              <button onClick={handleDelete} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-semibold transition-colors">
                <Trash2 className="w-3.5 h-3.5" /> Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
