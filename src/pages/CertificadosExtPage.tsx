import { useState, useEffect, useCallback } from 'react';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import { useSignatories } from '../hooks/useSignatories';
import { useExtinguishers } from '../hooks/useExtinguishers';
import { generateExtCertificate, generateExtReport } from '../utils/extinguisherPdf';
import { canIssueCertificate } from '../utils/extinguisherStatus';
import { createPortal } from 'react-dom';
import {
  Award, FileText, Trash2, X, AlertTriangle, RefreshCw,
  Calendar, Building2, Search, Download, Plus, Eye,
  CheckSquare, Square, PenTool, ChevronRight,
} from 'lucide-react';

interface ExtDocument {
  id: number;
  company_id: number;
  company_name: string | null;
  company_display: string | null;
  document_type: string;
  title: string | null;
  status_summary: string | null;
  signatory_ids: string | null;
  ext_count: number;
  notes: string | null;
  issued_at: string;
}

export default function CertificadosExtPage() {
  const { companies } = useCompaniesCtx();
  const { signatories: allSignatories } = useSignatories(true);
  const { extinguishers } = useExtinguishers();
  const [documents, setDocuments] = useState<ExtDocument[]>([]);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<ExtDocument | null>(null);
  const [showNewCert, setShowNewCert] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [newCompanyId, setNewCompanyId] = useState<number | ''>('');
  const [selectedSigs, setSelectedSigs] = useState<number[]>([]);
  const [certError, setCertError] = useState('');

  const refresh = useCallback(async () => {
    if (!window.electronAPI) return;
    setDocuments(await window.electronAPI.db.getExtDocuments());
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  // Only companies that have extinguishers
  const companiesWithExt = companies.filter(c => extinguishers.some(e => e.company_id === c.id));

  const fmtDate = (iso: string) => {
    try { return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return iso; }
  };

  const handleDelete = async () => {
    if (!confirmDelete || !window.electronAPI) return;
    await window.electronAPI.db.deleteExtDocument(confirmDelete.id);
    setConfirmDelete(null);
    await refresh();
  };

  const handlePreview = async (doc: ExtDocument) => {
    const company = companies.find(c => c.id === doc.company_id);
    if (!company) return;
    const list = extinguishers.filter(e => e.company_id === doc.company_id);
    const { ok } = canIssueCertificate(list);
    if (!ok) { alert('Existem pendências nesta empresa. Corrija antes de visualizar.'); return; }
    const sigIds: number[] = doc.signatory_ids ? JSON.parse(doc.signatory_ids) : [];
    const sigs = allSignatories.filter(s => sigIds.includes(s.id));
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = await generateExtCertificate(list, company, sigs, true);
    if (url) setPreviewUrl(url as string);
  };

  const handleReissue = async (doc: ExtDocument) => {
    const company = companies.find(c => c.id === doc.company_id);
    if (!company) return;
    const list = extinguishers.filter(e => e.company_id === doc.company_id);
    const { ok } = canIssueCertificate(list);
    if (!ok) {
      alert('Não é possível reimprimir — existem extintores com pendências nesta empresa. Corrija antes de reimprimir.');
      return;
    }
    const sigIds: number[] = doc.signatory_ids ? JSON.parse(doc.signatory_ids) : [];
    const sigs = allSignatories.filter(s => sigIds.includes(s.id));
    await generateExtCertificate(list, company, sigs);
  };

  const handleNewCert = async () => {
    if (!newCompanyId) { setCertError('Selecione uma empresa.'); return; }
    const company = companies.find(c => c.id === newCompanyId);
    if (!company) return;
    const list = extinguishers.filter(e => e.company_id === newCompanyId);
    const { ok, issues } = canIssueCertificate(list);
    if (!ok) { setCertError(issues.join('\n')); return; }

    const sigs = allSignatories.filter(s => selectedSigs.includes(s.id));
    await generateExtCertificate(list, company, sigs);

    if (window.electronAPI) {
      await window.electronAPI.db.createExtDocument({
        company_id: company.id,
        document_type: 'certificado',
        title: `Certificado de Extintores — ${company.name}`,
        status_summary: `${list.length} extintores — Todos conformes`,
        signatory_ids: JSON.stringify(selectedSigs),
        ext_count: list.length,
        company_name: company.name,
      });
      await refresh();
    }
    setShowNewCert(false);
    setNewCompanyId('');
    setCertError('');
  };

  const filtered = documents.filter(d => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (d.company_name ?? '').toLowerCase().includes(q) ||
           (d.title ?? '').toLowerCase().includes(q) ||
           (d.status_summary ?? '').toLowerCase().includes(q);
  });

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-elitte-gold/15 border border-elitte-gold/20 flex items-center justify-center">
            <Award className="w-5 h-5 text-elitte-gold" />
          </div>
          <div>
            <h1 className="text-white text-xl font-bold">Certificados de Extintores</h1>
            <p className="text-gray-500 text-xs">{documents.length} certificado{documents.length !== 1 ? 's' : ''} emitido{documents.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button onClick={() => { setShowNewCert(true); setSelectedSigs(allSignatories.map(s => s.id)); setCertError(''); }}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg shadow-md shadow-elitte-red/20 transition-colors">
          <Plus className="w-4 h-4" /> Novo Certificado
        </button>
      </div>

      {/* Search */}
      {documents.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por empresa..."
            className="w-full pl-10 pr-3 py-2 bg-white/[0.04] border border-elitte-gold/10 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-elitte-gold/30 transition-colors" />
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Award className="w-12 h-12 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">{documents.length === 0 ? 'Nenhum certificado emitido ainda.' : 'Nenhum resultado.'}</p>
          {documents.length === 0 && (
            <button onClick={() => { setShowNewCert(true); setSelectedSigs(allSignatories.map(s => s.id)); }}
              className="text-elitte-red text-sm mt-2 hover:underline">Emitir primeiro certificado</button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(doc => (
            <div key={doc.id} className="bg-elitte-gray rounded-xl border border-elitte-gold/10 hover:border-elitte-gold/25 p-5 transition-all group">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-elitte-gold/10 border border-elitte-gold/15 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-elitte-gold" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-white font-semibold text-sm truncate">{doc.title || 'Certificado de Extintores'}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {doc.company_name || doc.company_display || '—'}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {fmtDate(doc.issued_at)}</span>
                      <span>{doc.ext_count} extintor{doc.ext_count !== 1 ? 'es' : ''}</span>
                    </div>
                    {doc.status_summary && <p className="text-emerald-400/70 text-xs mt-1">{doc.status_summary}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                  {(() => {
                    const list = extinguishers.filter(e => e.company_id === doc.company_id);
                    const { ok } = canIssueCertificate(list);
                    return !ok ? (
                      <span className="text-[10px] text-red-400 flex items-center gap-1 px-2 py-1 bg-red-400/10 rounded-full border border-red-400/20">
                        <AlertTriangle className="w-3 h-3" /> Pendências
                      </span>
                    ) : null;
                  })()}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handlePreview(doc)} title="Pré-visualizar"
                    className="p-2 text-gray-600 hover:text-elitte-gold rounded-lg hover:bg-white/5 transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleReissue(doc)} title="Baixar PDF"
                    className="p-2 text-gray-600 hover:text-emerald-400 rounded-lg hover:bg-white/5 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                  <button onClick={() => setConfirmDelete(doc)} title="Excluir"
                    className="p-2 text-gray-600 hover:text-red-400 rounded-lg hover:bg-white/5 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New certificate modal */}
      {showNewCert && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm modal-backdrop" onClick={() => setShowNewCert(false)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-lg modal-content">
            <div className="px-6 py-4 border-b border-elitte-gold/10 flex items-center justify-between">
              <h3 className="text-white font-bold text-sm">Emitir Certificado de Extintores</h3>
              <button onClick={() => setShowNewCert(false)} className="text-gray-600 hover:text-gray-300"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {certError && (
                <div className="bg-red-900/20 border border-red-500/25 rounded-lg p-3">
                  <p className="text-red-400 text-xs flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {certError}</p>
                </div>
              )}

              {/* Company */}
              <div>
                <label className="block text-gray-400 text-xs mb-1">Empresa *</label>
                <select value={newCompanyId} onChange={e => { setNewCompanyId(e.target.value ? Number(e.target.value) : ''); setCertError(''); }}
                  className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-elitte-gold/50">
                  <option value="">Selecione...</option>
                  {companiesWithExt.map(c => <option key={c.id} value={c.id}>{c.name} ({extinguishers.filter(e => e.company_id === c.id).length} ext.)</option>)}
                </select>
              </div>

              {/* Info about extinguishers */}
              {newCompanyId && (
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-3">
                  <p className="text-gray-400 text-xs">
                    {extinguishers.filter(e => e.company_id === newCompanyId).length} extintor(es) desta empresa serão incluídos.
                  </p>
                </div>
              )}

              {/* Signatories */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <PenTool className="w-4 h-4 text-elitte-gold" />
                  <h4 className="text-white font-semibold text-sm">Assinantes</h4>
                </div>
                {allSignatories.length === 0 ? (
                  <p className="text-gray-500 text-xs">Cadastre assinantes no menu Assinantes.</p>
                ) : (
                  <div className="space-y-2">
                    {allSignatories.map(sig => {
                      const checked = selectedSigs.includes(sig.id);
                      return (
                        <button key={sig.id} type="button"
                          onClick={() => setSelectedSigs(prev => checked ? prev.filter(x => x !== sig.id) : [...prev, sig.id])}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${
                            checked ? 'bg-elitte-red/10 border-elitte-red/30' : 'bg-[#111] border-elitte-gold/10 hover:border-elitte-gold/20'
                          }`}>
                          {checked ? <CheckSquare className="w-4 h-4 text-elitte-red flex-shrink-0" /> : <Square className="w-4 h-4 text-gray-600 flex-shrink-0" />}
                          <div className="min-w-0">
                            <p className="text-white text-xs font-medium">{sig.name}</p>
                            <p className="text-gray-500 text-[10px]">{sig.role}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-elitte-gold/10 flex gap-3">
              <button onClick={() => setShowNewCert(false)} className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
              <button onClick={handleNewCert} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20">
                <Award className="w-4 h-4" /> Emitir Certificado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview modal */}
      {previewUrl && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-4xl" style={{ height: '90vh' }}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-elitte-gold/10">
              <h3 className="text-white font-bold text-sm">Pré-visualização do Certificado</h3>
              <button onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe src={previewUrl} className="w-full" style={{ height: 'calc(90vh - 52px)', borderRadius: '0 0 16px 16px' }} />
          </div>
        </div>,
        document.body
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
                <h3 className="text-white font-bold text-sm">Excluir Certificado</h3>
                <p className="text-gray-500 text-xs">{confirmDelete.company_name} — {fmtDate(confirmDelete.issued_at)}</p>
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
