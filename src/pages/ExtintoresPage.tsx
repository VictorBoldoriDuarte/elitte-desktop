import { useState, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useExtinguishers } from '../hooks/useExtinguishers';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import { useSignatories } from '../hooks/useSignatories';
import { calculateExtStatus, statusColor, canIssueCertificate } from '../utils/extinguisherStatus';
import { FireExtinguisher, EXTINGUISHER_TYPES } from '../types/extinguisher';
import { Signatory } from '../types/signatory';
import {
  FlameKindling, Plus, Search, FileText, Award, Filter, Building2,
  Pencil, Trash2, X, AlertTriangle, ChevronDown, ChevronUp,
  Shield, ShieldAlert, ShieldCheck, ShieldX, Clock, Wrench, Download,
  CheckSquare, Square, PenTool,
} from 'lucide-react';
import { generateExtReport, generateExtCertificate } from '../utils/extinguisherPdf';
import ExtinguisherFormModal from '../components/ExtinguisherForm/ExtinguisherFormModal';

type QuickFilter = 'todos' | 'validos' | 'a_vencer' | 'recarga_urgente' | 'vencidos' | 'pendencias';
type SortKey = 'internal_number' | 'company_name' | 'expiration_date' | 'extinguisher_type' | 'serial_number';
type SortDir = 'asc' | 'desc';

export default function ExtintoresPage() {
  const { extinguishers, stats, loading, addExtinguisher, updateExtinguisher, deleteExtinguisher, getNextNumber, getHistory } = useExtinguishers();
  const { companies } = useCompaniesCtx();
  const [search, setSearch] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('todos');
  const [filterCompany, setFilterCompany] = useState<number | ''>('');
  const [filterType, setFilterType] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingExt, setEditingExt] = useState<FireExtinguisher | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<FireExtinguisher | null>(null);
  const [showHistory, setShowHistory] = useState<FireExtinguisher | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [certIssues, setCertIssues] = useState<string[]>([]);
  const [selectedSignatories, setSelectedSignatories] = useState<number[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { signatories: allSignatories } = useSignatories(true);
  const [sortKey, setSortKey] = useState<SortKey>('internal_number');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const toggleSort = useCallback((key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }, [sortKey]);

  const filtered = useMemo(() => {
    let list = extinguishers;

    if (filterCompany) list = list.filter(e => e.company_id === filterCompany);
    if (filterType) list = list.filter(e => e.extinguisher_type === filterType);

    if (quickFilter !== 'todos') {
      list = list.filter(e => {
        const s = calculateExtStatus(e);
        if (quickFilter === 'validos') return s.status === 'valido';
        if (quickFilter === 'a_vencer') return s.status === 'a_vencer';
        if (quickFilter === 'recarga_urgente') return s.status === 'recarga_urgente';
        if (quickFilter === 'vencidos') return s.status === 'vencido';
        if (quickFilter === 'pendencias') return s.status !== 'valido';
        return true;
      });
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        (e.company_name ?? '').toLowerCase().includes(q) ||
        e.internal_number.toLowerCase().includes(q) ||
        e.serial_number.toLowerCase().includes(q) ||
        (e.location ?? '').toLowerCase().includes(q) ||
        e.extinguisher_type.toLowerCase().includes(q) ||
        (e.responsible_tech ?? '').toLowerCase().includes(q)
      );
    }

    const sorted = [...list].sort((a, b) => {
      const va = (a as any)[sortKey] ?? '';
      const vb = (b as any)[sortKey] ?? '';
      const cmp = String(va).localeCompare(String(vb), 'pt-BR', { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [extinguishers, search, quickFilter, filterCompany, filterType, sortKey, sortDir]);

  const handleExportExcel = useCallback(() => {
    if (filtered.length === 0) return;
    const headers = ['Nº Interno', 'Empresa', 'Série', 'Tipo', 'Capacidade', 'Localização', 'Última Recarga', 'Validade', 'Status'];
    const rows = filtered.map(e => {
      const s = calculateExtStatus(e);
      return [e.internal_number, e.company_name ?? '', e.serial_number, e.extinguisher_type, e.capacity ?? '', e.location ?? '', e.last_recharge_date ?? '', e.expiration_date, s.label];
    });
    const csv = '﻿' + [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extintores_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered]);

  const handleEdit = (ext: FireExtinguisher) => { setEditingExt(ext); setShowForm(true); };
  const handleNew = () => { setEditingExt(null); setShowForm(true); };
  const handleDelete = async () => {
    if (confirmDelete) { await deleteExtinguisher(confirmDelete.id); setConfirmDelete(null); }
  };
  const handleShowHistory = async (ext: FireExtinguisher) => {
    setShowHistory(ext);
    setHistoryData(await getHistory(ext.id));
  };

  const handleGenerateReport = () => {
    const companyId = filterCompany || null;
    const list = companyId ? extinguishers.filter(e => e.company_id === companyId) : extinguishers;
    const company = companyId ? companies.find(c => c.id === companyId) : null;
    generateExtReport(list, company ?? null);
  };

  const handleOpenCertModal = () => {
    if (!filterCompany) return;
    const list = extinguishers.filter(e => e.company_id === filterCompany);
    const { ok, issues } = canIssueCertificate(list);
    setCertIssues(ok ? [] : issues);
    setSelectedSignatories(allSignatories.map(s => s.id));
    setShowCertModal(true);
  };

  const handleConfirmCert = async () => {
    if (!filterCompany) return;
    const list = extinguishers.filter(e => e.company_id === filterCompany);
    const company = companies.find(c => c.id === filterCompany) ?? null;
    const sigs = allSignatories.filter(s => selectedSignatories.includes(s.id));
    if (!company) return;

    await generateExtCertificate(list, company, sigs);

    // Save to history
    if (window.electronAPI) {
      await window.electronAPI.db.createExtDocument({
        company_id: company.id,
        document_type: 'certificado',
        title: `Certificado de Extintores — ${company.name}`,
        status_summary: `${list.length} extintores — Todos conformes`,
        signatory_ids: JSON.stringify(selectedSignatories),
        ext_count: list.length,
        company_name: company.name,
      });
    }

    setShowCertModal(false);
  };

  const toggleSignatory = (id: number) => {
    setSelectedSignatories(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handlePreviewCert = async () => {
    if (!filterCompany) return;
    const list = extinguishers.filter(e => e.company_id === filterCompany);
    const company = companies.find(c => c.id === filterCompany) ?? null;
    const sigs = allSignatories.filter(s => selectedSignatories.includes(s.id));
    if (!company) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = await generateExtCertificate(list, company, sigs, true);
    if (url) setPreviewUrl(url as string);
  };

  const fmtDate = (iso: string | null) => {
    if (!iso) return '—';
    try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
  };

  const QUICK_FILTERS: { key: QuickFilter; label: string; count: number }[] = [
    { key: 'todos', label: 'Todos', count: stats.total },
    { key: 'validos', label: 'Válidos', count: stats.valid },
    { key: 'a_vencer', label: 'A vencer', count: stats.expiring },
    { key: 'recarga_urgente', label: 'Urgente', count: stats.urgent },
    { key: 'vencidos', label: 'Vencidos', count: stats.expired },
    { key: 'pendencias', label: 'Pendências', count: stats.expired + stats.urgent + stats.maintenance },
  ];

  // Group by company for display
  const companiesWithExt = useMemo(() => {
    const map = new Map<number, { company: typeof companies[0]; items: typeof filtered }>();
    for (const ext of filtered) {
      if (!map.has(ext.company_id)) {
        const c = companies.find(co => co.id === ext.company_id);
        if (c) map.set(ext.company_id, { company: c, items: [] });
      }
      map.get(ext.company_id)?.items.push(ext);
    }
    return Array.from(map.values());
  }, [filtered, companies]);

  if (loading) return <div className="p-8 text-gray-500">Carregando extintores...</div>;

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/20 flex items-center justify-center">
            <FlameKindling className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <h1 className="text-white text-xl font-bold">Extintores</h1>
            <p className="text-gray-500 text-xs">Controle, validade e certificados</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportExcel} disabled={filtered.length === 0} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 text-gray-300 text-sm rounded-lg border border-white/10 transition-colors">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={handleGenerateReport} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-sm rounded-lg border border-white/10 transition-colors">
            <FileText className="w-4 h-4" /> Relatório
          </button>
          <button
            onClick={handleOpenCertModal}
            disabled={!filterCompany}
            title={!filterCompany ? 'Selecione uma empresa para gerar certificado' : ''}
            className="flex items-center gap-2 px-4 py-2 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-30 text-elitte-gold text-sm rounded-lg border border-elitte-gold/30 transition-colors"
          >
            <Award className="w-4 h-4" /> Certificado
          </button>
          <button onClick={handleNew} className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg shadow-md shadow-elitte-red/20 transition-colors">
            <Plus className="w-4 h-4" /> Cadastrar
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Shield} label="Total" value={stats.total} color="gray" cls="card-enter" />
        <StatCard icon={ShieldCheck} label="Válidos" value={stats.valid} color="green" cls="card-enter" />
        <StatCard icon={Clock} label="A vencer" value={stats.expiring} color="yellow" cls="card-enter" />
        <StatCard icon={ShieldAlert} label="Recarga urgente" value={stats.urgent} color="orange" cls="card-enter" />
        <StatCard icon={ShieldX} label="Vencidos" value={stats.expired} color="red" cls="card-enter" />
        <StatCard icon={Wrench} label="Manutenção" value={stats.maintenance} color="darkred" cls="card-enter" />
      </div>

      {/* Alert banner */}
      {(stats.expired > 0 || stats.urgent > 0) && (
        <div className="flex items-center gap-3 px-4 py-3 bg-red-900/25 border border-red-500/30 rounded-xl text-red-300 text-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400" />
          <span>
            <strong>Atenção:</strong> {stats.expired > 0 && `${stats.expired} extintor${stats.expired !== 1 ? 'es' : ''} vencido${stats.expired !== 1 ? 's' : ''}`}
            {stats.expired > 0 && stats.urgent > 0 && ' e '}
            {stats.urgent > 0 && `${stats.urgent} com recarga urgente`}.
          </span>
        </div>
      )}

      {/* Quick filters */}
      <div className="flex flex-wrap items-center gap-2">
        {QUICK_FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setQuickFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              quickFilter === f.key
                ? 'bg-elitte-red text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {f.label} <span className="ml-1 opacity-60">({f.count})</span>
          </button>
        ))}

        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setShowFilters(v => !v)} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 text-xs rounded-lg transition-colors">
            <Filter className="w-3.5 h-3.5" /> Filtros <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar extintor..."
              className="pl-9 pr-3 py-1.5 w-56 bg-white/[0.04] border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-lg text-white text-xs placeholder-gray-600 focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Advanced filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-3 bg-white/[0.02] border border-elitte-gold/10 rounded-xl p-4">
          <div>
            <label className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">Empresa</label>
            <select value={filterCompany} onChange={e => setFilterCompany(e.target.value ? Number(e.target.value) : '')}
              className="bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-elitte-gold/40 min-w-[160px]"
            >
              <option value="">Todas</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">Tipo</label>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-elitte-gold/40 min-w-[140px]"
            >
              <option value="">Todos</option>
              {EXTINGUISHER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          {(filterCompany || filterType) && (
            <button onClick={() => { setFilterCompany(''); setFilterType(''); }} className="self-end px-3 py-1.5 text-xs text-gray-500 hover:text-white transition-colors">
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {/* Tables grouped by company */}
      {filtered.length === 0 ? (
        <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-12 text-center text-gray-600">
          {extinguishers.length === 0 ? 'Nenhum extintor cadastrado.' : 'Nenhum resultado com os filtros aplicados.'}
        </div>
      ) : (
        <div className="space-y-4">
          {companiesWithExt.map(({ company, items }) => {
            const companyIssues = items.some(e => { const s = calculateExtStatus(e); return s.status !== 'valido' && s.status !== 'a_vencer'; });
            return (
              <div key={company.id} className="bg-elitte-gray rounded-xl border border-elitte-gold/10 overflow-hidden">
                {/* Company header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-elitte-gold/10 bg-white/[0.01]">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-elitte-gold" />
                    <div>
                      <p className="text-white font-semibold text-sm">{company.name}</p>
                      <p className="text-gray-600 text-xs">{items.length} extintor{items.length !== 1 ? 'es' : ''}{company.city ? ` · ${company.city}/${company.state}` : ''}</p>
                    </div>
                  </div>
                  {companyIssues && (
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-red-400/10 text-red-400 border border-red-400/20">
                      <AlertTriangle className="w-3 h-3" /> Pendências
                    </span>
                  )}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.04] text-left">
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Nº</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Série</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Tipo</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Cap.</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Local</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Recarga</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Validade</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Dias</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Status</th>
                        <th className="px-4 py-2 text-gray-600 text-[10px] font-medium">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map(ext => {
                        const s = calculateExtStatus(ext);
                        const c = statusColor(s.severity);
                        return (
                          <tr key={ext.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                            <td className="px-4 py-2.5 text-white font-mono text-xs">{ext.internal_number}</td>
                            <td className="px-4 py-2.5 text-gray-400 text-xs font-mono">{ext.serial_number}</td>
                            <td className="px-4 py-2.5 text-gray-300 text-xs">{ext.extinguisher_type}</td>
                            <td className="px-4 py-2.5 text-gray-400 text-xs">{ext.capacity || '—'}</td>
                            <td className="px-4 py-2.5 text-gray-400 text-xs max-w-[120px] truncate">{ext.location || '—'}</td>
                            <td className="px-4 py-2.5 text-gray-400 text-xs">{fmtDate(ext.last_recharge_date)}</td>
                            <td className="px-4 py-2.5 text-gray-300 text-xs">{fmtDate(ext.expiration_date)}</td>
                            <td className="px-4 py-2.5">
                              {s.days !== undefined && <span className={`text-xs font-semibold ${c.text}`}>{s.days < 0 ? `${Math.abs(s.days)}d` : `${s.days}d`}</span>}
                            </td>
                            <td className="px-4 py-2.5">
                              <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-full ${c.bg} ${c.text} border ${c.border}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} /> {s.label}
                              </span>
                            </td>
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleEdit(ext)} title="Editar" className="p-1.5 text-gray-600 hover:text-elitte-gold rounded transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleShowHistory(ext)} title="Histórico" className="p-1.5 text-gray-600 hover:text-blue-400 rounded transition-colors"><Clock className="w-3.5 h-3.5" /></button>
                                <button onClick={() => setConfirmDelete(ext)} title="Excluir" className="p-1.5 text-gray-600 hover:text-red-400 rounded transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
          <p className="text-gray-600 text-xs text-right">{filtered.length} extintor{filtered.length !== 1 ? 'es' : ''} em {companiesWithExt.length} empresa{companiesWithExt.length !== 1 ? 's' : ''}</p>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <ExtinguisherFormModal
          editing={editingExt}
          companies={companies}
          onSave={async (data) => {
            if (editingExt) await updateExtinguisher(editingExt.id, data);
            else await addExtinguisher(data);
            setShowForm(false);
            setEditingExt(null);
          }}
          onCancel={() => { setShowForm(false); setEditingExt(null); }}
          getNextNumber={getNextNumber}
        />
      )}

      {/* Delete confirmation */}
      {confirmDelete && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" style={{ position: 'fixed' }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-elitte-dark border border-red-900/40 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-700/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Excluir Extintor</h3>
                <p className="text-gray-500 text-xs">#{confirmDelete.internal_number} — {confirmDelete.serial_number}</p>
              </div>
            </div>
            <p className="text-gray-400 text-xs mb-4">Esta ação é irreversível. O histórico do extintor também será removido.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
              <button onClick={handleDelete} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-semibold transition-colors">
                <Trash2 className="w-3.5 h-3.5" /> Excluir
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* History modal */}
      {showHistory && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" style={{ position: 'fixed' }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowHistory(null)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
            <button onClick={() => setShowHistory(null)} className="absolute top-4 right-4 text-gray-600 hover:text-gray-300"><X className="w-4 h-4" /></button>
            <h3 className="text-white font-bold text-sm mb-1">Histórico — Extintor #{showHistory.internal_number}</h3>
            <p className="text-gray-500 text-xs mb-4">Série: {showHistory.serial_number}</p>
            {historyData.length === 0 ? (
              <p className="text-gray-600 text-xs py-4">Nenhum registro no histórico.</p>
            ) : (
              <div className="space-y-2">
                {historyData.map((h: any) => (
                  <div key={h.id} className="flex gap-3 bg-white/[0.02] rounded-lg px-3 py-2 border border-white/[0.04]">
                    <div className="w-1 rounded-full bg-elitte-gold/30 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-white text-xs font-medium capitalize">{(h.action ?? '').replace(/_/g, ' ')}</span>
                        <span className="text-gray-600 text-[10px]">{new Date(h.created_at).toLocaleString('pt-BR')}</span>
                      </div>
                      {h.description && <p className="text-gray-400 text-xs mt-0.5">{h.description}</p>}
                      {h.old_status && h.new_status && h.old_status !== h.new_status && (
                        <p className="text-gray-500 text-[10px] mt-0.5">{h.old_status} → {h.new_status}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Certificate modal */}
      {showCertModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" style={{ position: 'fixed' }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm modal-backdrop" onClick={() => setShowCertModal(false)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] overflow-y-auto modal-content">
            <div className="px-6 py-4 border-b border-elitte-gold/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-elitte-gold/15 border border-elitte-gold/20 flex items-center justify-center">
                  <Award className="w-4 h-4 text-elitte-gold" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Certificado de Extintores</h3>
                  <p className="text-gray-500 text-xs">{companies.find(c => c.id === filterCompany)?.name}</p>
                </div>
              </div>
              <button onClick={() => setShowCertModal(false)} className="text-gray-600 hover:text-gray-300"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Issues warning */}
              {certIssues.length > 0 && (
                <div className="bg-red-900/20 border border-red-500/25 rounded-xl p-4">
                  <p className="text-red-400 text-xs font-semibold flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4" /> Pendências encontradas
                  </p>
                  {certIssues.map((issue, i) => (
                    <p key={i} className="text-red-300/70 text-xs pl-6">• {issue}</p>
                  ))}
                  <p className="text-gray-500 text-xs mt-3">Corrija as pendências antes de emitir o certificado de conformidade.</p>
                </div>
              )}

              {/* Signatory selection */}
              {certIssues.length === 0 && (
                <>
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <PenTool className="w-4 h-4 text-elitte-gold" />
                      <h4 className="text-white font-semibold text-sm">Assinantes do certificado</h4>
                    </div>
                    {allSignatories.length === 0 ? (
                      <p className="text-gray-500 text-xs">Nenhum assinante cadastrado. Cadastre em Assinantes no menu lateral.</p>
                    ) : (
                      <div className="space-y-2">
                        {allSignatories.map(sig => {
                          const checked = selectedSignatories.includes(sig.id);
                          return (
                            <button
                              key={sig.id}
                              type="button"
                              onClick={() => toggleSignatory(sig.id)}
                              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${
                                checked ? 'bg-elitte-red/10 border-elitte-red/30' : 'bg-[#111] border-elitte-gold/10 hover:border-elitte-gold/20'
                              }`}
                            >
                              {checked ? <CheckSquare className="w-4 h-4 text-elitte-red flex-shrink-0" /> : <Square className="w-4 h-4 text-gray-600 flex-shrink-0" />}
                              <div className="min-w-0">
                                <p className="text-white text-xs font-medium">{sig.name}</p>
                                <p className="text-gray-500 text-[10px]">{sig.role}{sig.registration ? ` · ${sig.registration}` : ''}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="bg-emerald-900/10 border border-emerald-500/15 rounded-xl p-3">
                    <p className="text-emerald-400 text-xs">
                      {extinguishers.filter(e => e.company_id === filterCompany).length} extintor(es) serão incluídos no certificado.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Preview iframe */}
            {previewUrl && (
              <div className="px-6 pb-4">
                <iframe src={previewUrl} className="w-full rounded-lg border border-elitte-gold/10" style={{ height: 500 }} />
              </div>
            )}

            <div className="px-6 py-4 border-t border-elitte-gold/10 flex gap-3">
              <button onClick={() => { setShowCertModal(false); if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); } }} className="py-2.5 px-4 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white text-sm transition-colors">
                Cancelar
              </button>
              {certIssues.length === 0 ? (
                <>
                  <button onClick={handlePreviewCert} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-elitte-gold/15 hover:bg-elitte-gold/25 text-elitte-gold text-sm font-medium border border-elitte-gold/25 transition-colors">
                    <FileText className="w-4 h-4" /> {previewUrl ? 'Atualizar' : 'Pré-visualizar'}
                  </button>
                  <button onClick={() => { handleConfirmCert(); if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); } }} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20">
                    <Award className="w-4 h-4" /> Gerar e Salvar
                  </button>
                </>
              ) : (
                <button onClick={() => { setShowCertModal(false); handleGenerateReport(); }} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold transition-colors">
                  <FileText className="w-4 h-4" /> Gerar Relatório
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function SortTh({ label, sortKey: sk, current, dir, onSort }: { label: string; sortKey: SortKey; current: SortKey; dir: SortDir; onSort: (k: SortKey) => void }) {
  const active = current === sk;
  return (
    <th className="px-4 py-3">
      <button onClick={() => onSort(sk)} className={`flex items-center gap-1 text-xs font-medium transition-colors ${active ? 'text-elitte-gold' : 'text-gray-500 hover:text-gray-300'}`}>
        {label}
        {active ? (dir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />) : <ChevronDown className="w-3 h-3 opacity-30" />}
      </button>
    </th>
  );
}

function StatCard({ icon: Icon, label, value, color, cls = '' }: { icon: any; label: string; value: number; color: string; cls?: string }) {
  const colors: Record<string, string> = {
    gray:    'bg-white/5 border-white/10 text-gray-400',
    green:   'bg-emerald-400/8 border-emerald-400/15 text-emerald-400',
    yellow:  'bg-yellow-400/8 border-yellow-400/15 text-yellow-400',
    orange:  'bg-orange-400/8 border-orange-400/15 text-orange-400',
    red:     'bg-red-400/8 border-red-400/15 text-red-400',
    darkred: 'bg-red-600/10 border-red-600/20 text-red-500',
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color]} ${cls}`}>
      <div className="flex items-center justify-between mb-2">
        <Icon className="w-4 h-4 opacity-60" />
        <span className="text-2xl font-bold text-white">{value}</span>
      </div>
      <p className="text-xs opacity-80">{label}</p>
    </div>
  );
}
