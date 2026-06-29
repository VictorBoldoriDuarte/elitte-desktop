import { useState } from 'react';
import { useSignatories } from '../hooks/useSignatories';
import { Signatory, SIGNATORY_CATEGORIES } from '../types/signatory';
import {
  PenTool, Plus, Pencil, Trash2, X, AlertTriangle, Check,
  Phone, Mail, Shield, UserCheck,
} from 'lucide-react';

const inputCls = 'w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-elitte-gold/50 transition-colors';

const EMPTY = { name: '', role: '', category: 'instrutor', registration: '', cpf: '', srte: '', phone: '', email: '', notes: '' };

function maskCPF(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
}

export default function AssinantesPage() {
  const { signatories, add, update, remove } = useSignatories();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Signatory | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Signatory | null>(null);

  const openNew = () => { setEditing(null); setForm(EMPTY); setError(''); setShowForm(true); };
  const openEdit = (s: Signatory) => {
    setEditing(s);
    setForm({
      name: s.name, role: s.role, category: s.category,
      registration: s.registration ?? '', cpf: s.cpf ?? '', srte: s.srte ?? '',
      phone: s.phone ?? '', email: s.email ?? '', notes: s.notes ?? '',
    });
    setError('');
    setShowForm(true);
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Nome é obrigatório.'); return; }
    if (!form.role.trim()) { setError('Cargo/função é obrigatório.'); return; }
    if (editing) {
      await update(editing.id, form);
    } else {
      await add(form);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async () => {
    if (confirmDelete) { await remove(confirmDelete.id); setConfirmDelete(null); }
  };

  const handleToggleActive = async (s: Signatory) => {
    await update(s.id, { active: s.active ? 0 : 1 } as any);
  };

  const getCatLabel = (cat: string) => SIGNATORY_CATEGORIES.find(c => c.value === cat)?.label ?? cat;
  const getCatColor = (cat: string) => {
    if (cat === 'tecnico') return 'bg-sky-400/10 text-sky-400 border-sky-400/20';
    if (cat === 'instrutor') return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20';
    if (cat === 'empresa') return 'bg-elitte-gold/10 text-elitte-gold border-elitte-gold/20';
    if (cat === 'diretor') return 'bg-purple-400/10 text-purple-400 border-purple-400/20';
    if (cat === 'responsavel') return 'bg-orange-400/10 text-orange-400 border-orange-400/20';
    return 'bg-white/5 text-gray-400 border-white/10';
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center">
            <PenTool className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-white text-xl font-bold">Assinantes</h1>
            <p className="text-gray-500 text-xs">Técnicos, instrutores e responsáveis</p>
          </div>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg shadow-md shadow-elitte-red/20 transition-colors">
          <Plus className="w-4 h-4" /> Novo Assinante
        </button>
      </div>

      {/* Cards grid */}
      {signatories.length === 0 ? (
        <div className="text-center py-16">
          <PenTool className="w-12 h-12 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Nenhum assinante cadastrado.</p>
          <button onClick={openNew} className="text-elitte-red text-sm mt-2 hover:underline">Cadastrar primeiro</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {signatories.map(s => (
            <div key={s.id} className={`bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5 transition-all group ${!s.active ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm truncate">{s.name}</h3>
                  <p className="text-gray-400 text-xs mt-0.5">{s.role}</p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleToggleActive(s)} title={s.active ? 'Desativar' : 'Ativar'}
                    className={`p-1.5 rounded transition-colors ${s.active ? 'text-emerald-400 hover:text-yellow-400' : 'text-gray-600 hover:text-emerald-400'}`}>
                    <UserCheck className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => openEdit(s)} title="Editar" className="p-1.5 text-gray-600 hover:text-elitte-gold rounded transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setConfirmDelete(s)} title="Excluir" className="p-1.5 text-gray-600 hover:text-red-400 rounded transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border mb-3 ${getCatColor(s.category)}`}>
                {getCatLabel(s.category)}
              </span>

              <div className="space-y-1 text-xs text-gray-500">
                {s.registration && <p className="flex items-center gap-1.5"><Shield className="w-3 h-3" /> {s.registration}</p>}
                {s.cpf && <p className="font-mono">CPF: {s.cpf}</p>}
                {s.srte && <p>{s.srte}</p>}
                {s.phone && <p className="flex items-center gap-1.5"><Phone className="w-3 h-3" /> {s.phone}</p>}
                {s.email && <p className="flex items-center gap-1.5 truncate"><Mail className="w-3 h-3" /> {s.email}</p>}
              </div>

              {!s.active && (
                <p className="text-yellow-500/60 text-[10px] mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Inativo
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 z-10 bg-elitte-dark border-b border-elitte-gold/10 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-white font-bold text-sm">{editing ? 'Editar Assinante' : 'Novo Assinante'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-600 hover:text-gray-300"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              {error && (
                <div className="px-4 py-3 bg-red-900/30 border border-red-500/30 rounded-lg text-red-300 text-xs flex items-center gap-2">
                  <X className="w-4 h-4" /> {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-gray-400 text-xs mb-1">Nome completo *</label>
                  <input value={form.name} onChange={set('name')} placeholder="Nome do assinante" className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Cargo / Função *</label>
                  <input value={form.role} onChange={set('role')} placeholder="TÉC. SEG. DO TRABALHO" className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Categoria</label>
                  <select value={form.category} onChange={set('category')} className={inputCls}>
                    {SIGNATORY_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Registro (CBMS etc.)</label>
                  <input value={form.registration} onChange={set('registration')} placeholder="REG. CBMS - 31/..." className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">CPF</label>
                  <input value={form.cpf} onChange={e => setForm(f => ({ ...f, cpf: maskCPF(e.target.value) }))} placeholder="000.000.000-00" inputMode="numeric" className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">SRTE</label>
                  <input value={form.srte} onChange={set('srte')} placeholder="SRTÊ 0000000/UF" className={inputCls} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Telefone</label>
                  <input value={form.phone} onChange={set('phone')} placeholder="(00) 00000-0000" className={inputCls} />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-400 text-xs mb-1">E-mail</label>
                  <input value={form.email} onChange={set('email')} placeholder="email@exemplo.com" className={inputCls} />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-400 text-xs mb-1">Observações</label>
                  <textarea value={form.notes} onChange={set('notes')} rows={2} className={`${inputCls} resize-none`} />
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-elitte-dark border-t border-elitte-gold/10 px-6 py-4 flex gap-3 rounded-b-2xl">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
              <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20">
                <Check className="w-4 h-4" /> {editing ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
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
                <h3 className="text-white font-bold text-sm">Excluir Assinante</h3>
                <p className="text-gray-500 text-xs">{confirmDelete.name}</p>
              </div>
            </div>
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
