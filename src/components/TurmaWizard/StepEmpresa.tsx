import { useState } from 'react';
import { Company } from '../../types/company';
import { Building2, Search, Check } from 'lucide-react';

interface Props {
  companies: Company[];
  selectedId: number | null;
  onSelect: (id: number | null, name: string | null) => void;
}

export default function StepEmpresa({ companies, selectedId, onSelect }: Props) {
  const [search, setSearch] = useState('');

  const filtered = companies.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.cnpj && c.cnpj.includes(search))
  );

  return (
    <div className="max-w-xl">
      <h2 className="text-white text-lg font-bold mb-1">Selecionar Empresa</h2>
      <p className="text-gray-500 text-sm mb-5">
        Escolha a empresa para esta turma. Você pode cadastrar novas empresas em Configurações.
      </p>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar empresa..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#111] border border-elitte-gold/20 rounded-lg text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {companies.length === 0
              ? 'Nenhuma empresa cadastrada. Acesse Configurações → Empresas para adicionar.'
              : 'Nenhuma empresa encontrada.'}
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
                  {(company.cnpj || company.city) && (
                    <p className="text-xs text-gray-600 truncate mt-0.5">
                      {company.cnpj && `CNPJ: ${company.cnpj}`}
                      {company.cnpj && company.city && ' · '}
                      {company.city && `${company.city}${company.state ? '/' + company.state : ''}`}
                    </p>
                  )}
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
