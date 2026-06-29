import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FireExtinguisher, EXTINGUISHER_TYPES, CAPACITIES, OPERATIONAL_STATUSES, FIRE_CLASSES } from '../../types/extinguisher';
import { Company } from '../../types/company';
import { FlameKindling, X, Save } from 'lucide-react';

interface Props {
  editing: FireExtinguisher | null;
  companies: Company[];
  onSave: (data: Partial<FireExtinguisher>) => Promise<void>;
  onCancel: () => void;
  getNextNumber: (companyId: number) => Promise<string>;
}

const inputCls = 'w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-elitte-gold/50 transition-colors';

const STATES = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'];

export default function ExtinguisherFormModal({ editing, companies, onSave, onCancel, getNextNumber }: Props) {
  const [form, setForm] = useState({
    company_id: editing?.company_id ?? (companies[0]?.id ?? 0),
    internal_number: editing?.internal_number ?? '',
    serial_number: editing?.serial_number ?? '',
    extinguisher_type: editing?.extinguisher_type ?? 'Pó químico ABC',
    capacity: editing?.capacity ?? '6 kg',
    location: editing?.location ?? '',
    last_recharge_date: editing?.last_recharge_date ?? '',
    expiration_date: editing?.expiration_date ?? '',
    next_inspection_date: editing?.next_inspection_date ?? '',
    hydrostatic_test_date: editing?.hydrostatic_test_date ?? '',
    manufacture_date: editing?.manufacture_date ?? '',
    manufacturer: editing?.manufacturer ?? '',
    inmetro_seal: editing?.inmetro_seal ?? '',
    seal_number: editing?.seal_number ?? '',
    operational_status: editing?.operational_status ?? 'normal',
    fire_class: editing?.fire_class ?? 'ABC',
    environment_type: editing?.environment_type ?? '',
    responsible_tech: editing?.responsible_tech ?? '',
    notes: editing?.notes ?? '',
  });
  const [error, setError] = useState('');
  const [customType, setCustomType] = useState('');
  const [customCap, setCustomCap] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing && form.company_id) {
      getNextNumber(form.company_id).then(n => setForm(f => ({ ...f, internal_number: n })));
    }
  }, [form.company_id, editing]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async () => {
    setError('');
    if (!form.company_id) { setError('Selecione uma empresa.'); return; }
    if (!form.internal_number.trim()) { setError('Número interno é obrigatório.'); return; }
    if (!form.serial_number.trim()) { setError('Número de série é obrigatório.'); return; }
    if (!form.extinguisher_type) { setError('Tipo de extintor é obrigatório.'); return; }
    if (form.extinguisher_type === 'Outro' && !customType.trim()) { setError('Descreva o tipo do extintor.'); return; }
    if (!form.expiration_date) { setError('Data de validade é obrigatória.'); return; }

    if (form.last_recharge_date && form.expiration_date && form.last_recharge_date > form.expiration_date) {
      setError('A data de validade não pode ser anterior à data da última recarga.'); return;
    }
    if (form.manufacture_date && form.last_recharge_date && form.manufacture_date > form.last_recharge_date) {
      setError('A data de fabricação não pode ser posterior à data de recarga.'); return;
    }

    const data: any = { ...form };
    if (form.extinguisher_type === 'Outro') data.extinguisher_type = customType.trim();
    if (form.capacity === 'Outro') data.capacity = customCap.trim() || 'Outro';

    setSaving(true);
    try {
      await onSave(data);
    } catch (err: any) {
      const msg = err?.message ?? String(err);
      if (msg.includes('UNIQUE')) setError('Já existe um extintor com este número interno nesta empresa.');
      else setError('Erro ao salvar: ' + msg);
      setSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" style={{ position: 'fixed' }}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm modal-backdrop" onClick={onCancel} />
      <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto modal-content">
        <div className="sticky top-0 z-10 bg-elitte-dark border-b border-elitte-gold/10 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-orange-500/15 border border-orange-500/20 flex items-center justify-center">
              <FlameKindling className="w-4 h-4 text-orange-400" />
            </div>
            <h2 className="text-white font-bold text-sm">{editing ? 'Editar Extintor' : 'Cadastrar Extintor'}</h2>
          </div>
          <button onClick={onCancel} className="text-gray-600 hover:text-gray-300 transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="px-4 py-3 bg-red-900/30 border border-red-500/30 rounded-lg text-red-300 text-xs flex items-center gap-2">
              <X className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}

          {/* Company + internal number */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs mb-1">Empresa *</label>
              <select value={form.company_id} onChange={e => setForm(f => ({ ...f, company_id: Number(e.target.value) }))} className={inputCls}>
                <option value="">Selecione...</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Nº Interno *</label>
              <input value={form.internal_number} onChange={set('internal_number')} placeholder="001" className={inputCls} />
            </div>
          </div>

          {/* Serial + Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs mb-1">Nº de Série *</label>
              <input value={form.serial_number} onChange={set('serial_number')} placeholder="ABC123456" className={inputCls} />
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Tipo *</label>
              <select value={form.extinguisher_type} onChange={set('extinguisher_type')} className={inputCls}>
                {EXTINGUISHER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {form.extinguisher_type === 'Outro' && (
                <input value={customType} onChange={e => setCustomType(e.target.value)} placeholder="Descreva..." className={`${inputCls} mt-2`} />
              )}
            </div>
          </div>

          {/* Capacity + Fire class */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-400 text-xs mb-1">Capacidade</label>
              <select value={form.capacity ?? ''} onChange={set('capacity')} className={inputCls}>
                {CAPACITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {form.capacity === 'Outro' && (
                <input value={customCap} onChange={e => setCustomCap(e.target.value)} placeholder="Ex: 75 kg" className={`${inputCls} mt-2`} />
              )}
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Classe de fogo</label>
              <select value={form.fire_class ?? ''} onChange={set('fire_class')} className={inputCls}>
                <option value="">—</option>
                {FIRE_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Status *</label>
              <select value={form.operational_status} onChange={set('operational_status')} className={inputCls}>
                {OPERATIONAL_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-gray-400 text-xs mb-1">Localização</label>
            <input value={form.location ?? ''} onChange={set('location')} placeholder="Ex: Recepção, Corredor 2, Almoxarifado..." className={inputCls} />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-gray-400 text-xs mb-1">Última recarga</label>
              <input type="date" value={form.last_recharge_date ?? ''} onChange={set('last_recharge_date')} className={inputCls} />
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Validade *</label>
              <input type="date" value={form.expiration_date} onChange={set('expiration_date')} className={inputCls} />
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Próx. inspeção</label>
              <input type="date" value={form.next_inspection_date ?? ''} onChange={set('next_inspection_date')} className={inputCls} />
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1">Teste hidrostático</label>
              <input type="date" value={form.hydrostatic_test_date ?? ''} onChange={set('hydrostatic_test_date')} className={inputCls} />
            </div>
          </div>

          {/* Optional fields */}
          <details className="group">
            <summary className="text-elitte-gold text-xs cursor-pointer hover:text-elitte-gold/80 transition-colors">
              Campos opcionais (fabricante, selo, responsável...)
            </summary>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Fabricante</label>
                  <input value={form.manufacturer ?? ''} onChange={set('manufacturer')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Data fabricação</label>
                  <input type="date" value={form.manufacture_date ?? ''} onChange={set('manufacture_date')} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Selo Inmetro</label>
                  <input value={form.inmetro_seal ?? ''} onChange={set('inmetro_seal')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Nº selo/lacre</label>
                  <input value={form.seal_number ?? ''} onChange={set('seal_number')} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Responsável técnico</label>
                  <input value={form.responsible_tech ?? ''} onChange={set('responsible_tech')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Tipo de ambiente</label>
                  <input value={form.environment_type ?? ''} onChange={set('environment_type')} placeholder="Comercial, Industrial..." className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1">Observações</label>
                <textarea value={form.notes ?? ''} onChange={set('notes')} rows={2} className={`${inputCls} resize-none`} />
              </div>
            </div>
          </details>
        </div>

        <div className="sticky bottom-0 bg-elitte-dark border-t border-elitte-gold/10 px-6 py-4 flex gap-3 rounded-b-2xl">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
          <button onClick={handleSubmit} disabled={saving} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-elitte-red hover:bg-elitte-red-light disabled:opacity-40 text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20">
            <Save className="w-4 h-4" /> {editing ? 'Salvar' : 'Cadastrar'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
