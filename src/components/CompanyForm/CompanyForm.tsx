import { useState, useEffect } from 'react';
import { Company } from '../../types/company';
import { CLIENT_TYPES } from '../../types/extinguisher';
import { Building2, Save, X } from 'lucide-react';

interface Props {
  onSubmit: (data: Partial<Company>) => Promise<string | null>;
  onCancel?: () => void;
  editing?: Company | null;
}

const EMPTY = {
  name: '', cnpj: '', responsible_name: '', phone: '', email: '',
  city: '', state: '', client_type: '', address: '', notes: '',
};

function maskCNPJ(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5');
}

function maskPhone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2)  return d.replace(/^(\d{1,2})/, '($1');
  if (d.length <= 6)  return d.replace(/^(\d{2})(\d+)/, '($1) $2');
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
  return d.replace(/^(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
}

function titleCase(v: string) {
  return v.replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function CompanyForm({ onSubmit, onCancel, editing }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        cnpj: editing.cnpj ?? '',
        responsible_name: editing.responsible_name ?? '',
        phone: editing.phone ?? '',
        email: editing.email ?? '',
        city: editing.city ?? '',
        state: editing.state ?? '',
        client_type: editing.client_type ?? '',
        address: editing.address ?? '',
        notes: editing.notes ?? '',
      });
    } else {
      setForm(EMPTY);
    }
    setError(null);
  }, [editing]);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const setCNPJ  = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, cnpj: maskCNPJ(e.target.value) }));
  const setPhone = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, phone: maskPhone(e.target.value) }));
  const setCity  = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, city: titleCase(e.target.value) }));
  const setState = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, state: e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = await onSubmit(form);
    if (err) {
      setError(err);
    } else {
      setForm(EMPTY);
      setError(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
      <div className="flex items-center gap-2 mb-6">
        <Building2 className="w-5 h-5 text-elitte-gold" />
        <h2 className="text-white font-semibold text-base">
          {editing ? 'Editar Empresa' : 'Adicionar Empresa'}
        </h2>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-500/40 rounded-lg text-red-300 text-sm flex items-center gap-2">
          <X className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <label className="block text-gray-400 text-sm mb-1">Nome da Empresa *</label>
          <input
            type="text"
            value={form.name}
            onChange={set('name')}
            placeholder="Nome da empresa"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
            required
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">CNPJ</label>
          <input
            type="text"
            value={form.cnpj}
            onChange={setCNPJ}
            placeholder="00.000.000/0000-00"
            inputMode="numeric"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">Responsável</label>
          <input
            type="text"
            value={form.responsible_name}
            onChange={set('responsible_name')}
            placeholder="Nome do responsável"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">Telefone</label>
          <input
            type="text"
            value={form.phone}
            onChange={setPhone}
            placeholder="(00) 00000-0000"
            inputMode="numeric"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">E-mail</label>
          <input
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="contato@empresa.com"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">Cidade</label>
          <input
            type="text"
            value={form.city}
            onChange={setCity}
            placeholder="Cidade"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">Estado</label>
          <input
            type="text"
            value={form.state}
            onChange={setState}
            placeholder="UF"
            maxLength={2}
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors uppercase"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">Tipo de Cliente</label>
          <select
            value={form.client_type}
            onChange={set('client_type')}
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          >
            <option value="">Selecione...</option>
            {CLIENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-gray-400 text-sm mb-1">Endereço</label>
          <input
            type="text"
            value={form.address}
            onChange={set('address')}
            placeholder="Rua, número, bairro"
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-gray-400 text-sm mb-1">Observações</label>
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={2}
            placeholder="Informações adicionais sobre o cliente..."
            className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors resize-none"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg transition-colors shadow-md shadow-elitte-red/20"
        >
          <Save className="w-4 h-4" />
          {editing ? 'Salvar Alterações' : 'Adicionar Empresa'}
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
