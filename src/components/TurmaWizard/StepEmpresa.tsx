import { useState } from 'react';
import { Company } from '../../types/company';
import { useCompaniesCtx } from '../../contexts/CompaniesContext';
import { Building2, Search, Check, Plus, X } from 'lucide-react';

interface Props {
  companies: Company[];
  selectedId: number | null;
  onSelect: (id: number | null, name: string | null) => void;
}

export default function StepEmpresa({ companies, selectedId, onSelect }: Props) {
  const { addCompany } = useCompaniesCtx();
  const [search, setSearch] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCnpj, setNewCnpj] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = companies.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.cnpj && c.cnpj.includes(search))
  );

  const handleCreateCompany = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    const err = await addCompany({ name: newName.trim(), cnpj: newCnpj.trim() || undefined });
    setSaving(false);
    if (!err) {
      setShowNewForm(false);
      setNewName('');
      setNewCnpj('');
    }
  };

  return (
    <div className="max-w-xl">
      <h2 className="text-white text-lg font-bold mb-1">Selecionar Empresa</h2>
      <p className="text-gray-500 text-sm mb-5">
        Escolha a empresa para esta turma ou cadastre uma nova.
      </p>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou CNPJ..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#111] border border-elitte-gold/20 rounded-lg text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm(v => !v)}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            showNewForm
              ? 'bg-white/10 text-white border border-white/20'
              : 'bg-elitte-red/15 text-elitte-red border border-elitte-red/25 hover:bg-elitte-red/25'
          }`}
        >
          {showNewForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showNewForm ? 'Cancelar' : 'Nova'}
        </button>
      </div>

      {/* Inline create form */}
      {showNewForm && (
        <div className="bg-[#111] border border-elitte-gold/20 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-white text-sm font-medium">Cadastro rápido de empresa</p>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Nome da empresa *"
              autoFocus
              className="bg-elitte-dark border border-elitte-gold/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-elitte-gold/50"
            />
            <input
              value={newCnpj}
              onChange={e => setNewCnpj(e.target.value)}
              placeholder="CNPJ (opcional)"
              className="bg-elitte-dark border border-elitte-gold/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-elitte-gold/50"
            />
          </div>
          <button
            type="button"
            onClick={handleCreateCompany}
            disabled={!newName.trim() || saving}
            className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" /> Criar e selecionar
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {companies.length === 0
              ? 'Nenhuma empresa cadastrada. Clique em "Nova" acima para criar.'
              : 'Nenhuma empresa encontrada para esta busca.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {filtered.map((company) => {
            const isSelected = selectedId === company.id;
            return (
              <button
                key={company.id}
                type="button"
                onClick={() => onSelect(company.id, company.name)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-elitte-red/10 border-elitte-red/40'
                    : 'bg-[#111] border-elitte-gold/10 hover:border-elitte-gold/30'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isSelected ? 'bg-elitte-red/20' : 'bg-white/5'
                }`}>
                  {isSelected
                    ? <Check className="w-4 h-4 text-elitte-red" />
                    : <Building2 className="w-4 h-4 text-gray-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                    {company.name}
                  </p>
                  <p className="text-xs text-gray-600 truncate mt-0.5">
                    {[
                      company.cnpj ? `CNPJ: ${company.cnpj}` : null,
                      company.city ? `${company.city}${company.state ? '/' + company.state : ''}` : null,
                      company.client_type,
                    ].filter(Boolean).join(' · ') || 'Sem dados adicionais'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => onSelect(null, null)}
        className={`mt-4 text-xs transition-colors ${
          selectedId === null ? 'text-elitte-gold' : 'text-gray-700 hover:text-gray-500'
        }`}
      >
        {selectedId === null ? '✓ ' : ''}Pular — treinamento sem empresa vinculada
      </button>
    </div>
  );
}
