import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import CompanyForm from '../components/CompanyForm/CompanyForm';
import CompanyTable from '../components/CompanyTable/CompanyTable';
import TemplateSelector from '../components/TemplateSelector/TemplateSelector';
import TemplateEditor from '../components/TemplateEditor/TemplateEditor';
import { useCustomTemplates } from '../hooks/useCustomTemplates';
import { useSystemSettings } from '../hooks/useSystemSettings';
import { TEMPLATES } from '../types/certificate';
import { Building2, Layers, DatabaseBackup, Upload, Plus, Settings2, Check, FlaskConical, Loader2, RefreshCw, AlertTriangle, HelpCircle, Info, Download, ExternalLink, CheckCircle2 } from 'lucide-react';
import { resetTourState, triggerTourStart } from '../components/Tour/TourEngine';
import { Company } from '../types/company';

type Tab = 'modelos' | 'sistema' | 'backup' | 'sobre';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

// ── Empresas tab ───────────────────────────────────────────────────────────────
function EmpresasTab() {
  const { companies, addCompany, updateCompany, deleteCompany } = useCompaniesCtx();
  const [editing, setEditing] = useState<Company | null>(null);

  const handleUpdate = (data: Partial<Company>) => {
    if (editing) updateCompany(editing.id, data);
    setEditing(null);
    return Promise.resolve(null);
  };

  return (
    <div data-tour="config-empresas-content" className="space-y-5 max-w-5xl">
      <CompanyForm
        onSubmit={(data) => editing ? handleUpdate(data) : addCompany(data)}
        onCancel={editing ? () => setEditing(null) : undefined}
        editing={editing}
      />
      {companies.length > 0 && (
        <CompanyTable
          companies={companies}
          onEdit={setEditing}
          onDelete={deleteCompany}
        />
      )}
    </div>
  );
}

// ── Modelos tab ────────────────────────────────────────────────────────────────
function ModelosTab() {
  const { customTemplates, hiddenIds, addTemplate, removeTemplate } = useCustomTemplates();
  const [selected, setSelected] = useState('modelo-oficial');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [backPreview, setBackPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const frontRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);

  const handleFront = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFrontFile(f); setFrontPreview(await fileToDataUrl(f)); setError(null);
  };
  const handleBack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setBackFile(f); setBackPreview(await fileToDataUrl(f)); setError(null);
  };

  const handleAdd = async () => {
    if (!newName.trim()) { setError('Informe o nome do modelo.'); return; }
    if (!frontFile) { setError('Selecione a imagem da frente.'); return; }
    if (!backFile) { setError('Selecione a imagem do verso.'); return; }
    setAdding(true);
    try {
      addTemplate({
        name: newName.trim(),
        description: 'Modelo personalizado',
        frontDataUrl: await fileToDataUrl(frontFile),
        backDataUrl: await fileToDataUrl(backFile),
      });
      setNewName(''); setFrontFile(null); setBackFile(null);
      setFrontPreview(null); setBackPreview(null); setError(null);
      if (frontRef.current) frontRef.current.value = '';
      if (backRef.current) backRef.current.value = '';
    } finally { setAdding(false); }
  };

  const editorInfo = (() => {
    if (!editingId) return null;
    const staticTpl = TEMPLATES.find((t) => t.id === editingId);
    if (staticTpl) return { name: staticTpl.name, frontDataUrl: undefined, backDataUrl: undefined };
    const customTpl = customTemplates.find((t) => t.id === editingId);
    if (customTpl) return { name: customTpl.name, frontDataUrl: customTpl.frontDataUrl, backDataUrl: customTpl.backDataUrl };
    return null;
  })();

  return (
    <div className="max-w-5xl space-y-6">
      <TemplateSelector
        selected={selected}
        onSelect={setSelected}
        customTemplates={customTemplates}
        hiddenIds={hiddenIds}
        onDelete={removeTemplate}
        onPersonalize={setEditingId}
      />

      {/* Add new model */}
      <div data-tour="config-modelos-add" className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Plus className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Adicionar Novo Modelo</h3>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-gray-400 text-sm mb-1">Nome do Modelo *</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => { setNewName(e.target.value); setError(null); }}
              placeholder="Ex: Modelo Corporativo"
              className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/60 transition-colors"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-sm mb-2">Frente *</label>
              <button type="button" onClick={() => frontRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-dashed border-elitte-gold/30 hover:border-elitte-gold/60 rounded-lg text-gray-400 hover:text-gray-200 text-sm transition-colors">
                <Upload className="w-4 h-4" />
                {frontFile ? frontFile.name : 'Selecionar frente.png'}
              </button>
              <input ref={frontRef} type="file" accept="image/*" className="hidden" onChange={handleFront} />
              {frontPreview && <img src={frontPreview} alt="Frente" className="mt-2 w-full rounded-lg object-cover" style={{ maxHeight: 80 }} />}
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-2">Verso *</label>
              <button type="button" onClick={() => backRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#111] border border-dashed border-elitte-gold/30 hover:border-elitte-gold/60 rounded-lg text-gray-400 hover:text-gray-200 text-sm transition-colors">
                <Upload className="w-4 h-4" />
                {backFile ? backFile.name : 'Selecionar verso.png'}
              </button>
              <input ref={backRef} type="file" accept="image/*" className="hidden" onChange={handleBack} />
              {backPreview && <img src={backPreview} alt="Verso" className="mt-2 w-full rounded-lg object-cover" style={{ maxHeight: 80 }} />}
            </div>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="button" onClick={handleAdd} disabled={adding}
            className="flex items-center gap-2 px-5 py-2.5 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-50 text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30">
            <Plus className="w-4 h-4" />
            {adding ? 'Salvando...' : 'Adicionar Modelo'}
          </button>
        </div>
      </div>

      {editingId && editorInfo && (
        <TemplateEditor
          templateId={editingId}
          templateName={editorInfo.name}
          frontDataUrl={editorInfo.frontDataUrl}
          backDataUrl={editorInfo.backDataUrl}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}

// ── Sistema tab ────────────────────────────────────────────────────────────────
function SeedSection() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [confirmForce, setConfirmForce] = useState(false);

  const runSeed = async (force: boolean) => {
    if (!window.electronAPI) return;
    setStatus('loading');
    setConfirmForce(false);
    try {
      const result = await window.electronAPI.db.seedTestData(force);
      if (result.skipped) {
        setMsg(result.message ?? 'Banco já tem dados.');
        setStatus('error');
        return;
      }
      // Apply localStorage data
      localStorage.setItem('elitte_turmas', JSON.stringify(result.turmas));
      localStorage.setItem('elitte_system_settings', JSON.stringify(result.systemSettings));
      setMsg(
        `✅ ${result.companies} empresas · ${result.students} alunos · ${result.records} registros · ${(result.turmas as unknown[]).length} turmas`
      );
      setStatus('done');
      // Reload after short delay so changes take effect
      setTimeout(() => window.location.reload(), 1800);
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : 'Erro desconhecido');
      setStatus('error');
    }
  };

  if (!window.electronAPI) return null;

  return (
    <div className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5">
      <div className="flex items-center gap-2 mb-1">
        <FlaskConical className="w-4 h-4 text-elitte-gold/70" />
        <h3 className="text-white font-semibold text-sm">Dados de Teste</h3>
        <span className="text-[10px] bg-elitte-gold/10 text-elitte-gold/70 border border-elitte-gold/15 px-2 py-0.5 rounded-full font-semibold">DEV</span>
      </div>
      <p className="text-gray-500 text-xs mb-4">
        Popula o banco com empresas, alunos e histórico de certificados para testar todas as funcionalidades.
        Também define as turmas no armazenamento local.
      </p>

      {status === 'done' && (
        <div className="flex items-center gap-2 text-emerald-400 text-xs bg-emerald-400/10 border border-emerald-400/20 rounded-lg px-3 py-2 mb-3">
          <Check className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{msg} — recarregando…</span>
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-start gap-2 text-yellow-400 text-xs bg-yellow-400/10 border border-yellow-400/20 rounded-lg px-3 py-2 mb-3">
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => runSeed(false)}
          disabled={status === 'loading' || status === 'done'}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-40 text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/20"
        >
          {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
          Inserir dados de teste
        </button>

        {!confirmForce ? (
          <button
            onClick={() => setConfirmForce(true)}
            disabled={status === 'loading' || status === 'done'}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-red-900/20 disabled:opacity-40 text-gray-500 hover:text-red-400 text-sm rounded-lg transition-colors border border-white/10 hover:border-red-900/40"
          >
            <RefreshCw className="w-4 h-4" />
            Recriar (apaga tudo)
          </button>
        ) : (
          <button
            onClick={() => runSeed(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <AlertTriangle className="w-4 h-4" />
            Confirmar — APAGAR E RECRIAR
          </button>
        )}
        {confirmForce && (
          <button onClick={() => setConfirmForce(false)} className="px-3 py-2 text-gray-500 hover:text-gray-300 text-sm transition-colors">
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}

// ── Tour restart section ───────────────────────────────────────────────────────
function TourRestartSection() {
  const [restarting, setRestarting] = useState(false);

  const handleRestart = async () => {
    setRestarting(true);
    await resetTourState();
    triggerTourStart();
    setTimeout(() => setRestarting(false), 800);
  };

  return (
    <div
      className="bg-elitte-gray rounded-xl border border-elitte-gold/10 p-5"
    >
      <div className="flex items-center gap-2 mb-1">
        <HelpCircle className="w-4 h-4 text-elitte-gold" />
        <h3 className="text-white font-semibold text-sm">Guia de Introdução</h3>
      </div>
      <p className="text-gray-500 text-xs mb-4">
        Exibe o tour passo a passo com destaque visual de cada funcionalidade do sistema.
        Útil para novos colaboradores ou para relembrar algum recurso.
      </p>
      <button
        data-tour="tour-restart-btn"
        onClick={handleRestart}
        disabled={restarting}
        className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all
          bg-elitte-gold/10 hover:bg-elitte-gold/20 border border-elitte-gold/20
          text-elitte-gold disabled:opacity-50"
      >
        <HelpCircle className="w-4 h-4" />
        {restarting ? 'Iniciando…' : 'Ver guia novamente'}
      </button>
    </div>
  );
}

function SistemaTab() {
  const { settings, saveSettings } = useSystemSettings();
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const field = (label: string, key: keyof typeof form, placeholder?: string) => (
    <div>
      <label className="block text-gray-400 text-sm mb-1.5">{label}</label>
      <input
        type="text"
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/50 transition-colors"
      />
    </div>
  );

  return (
    <div className="max-w-lg space-y-5">
      <div data-tour="config-sistema-form" className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Settings2 className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Dados Padrão do Sistema</h3>
        </div>
        <p className="text-gray-500 text-xs -mt-1">
          Esses valores são pré-preenchidos nos formulários e aparecem nos PDFs gerados.
        </p>
        {field('Nome da empresa (PDFs)', 'companyDisplay', 'Ex: Elitte Extintores')}
        {field('Nome do instrutor padrão', 'instructorName', 'Ex: João Silva')}
        {field('Cidade padrão', 'defaultCity', 'Ex: São Paulo')}
        {field('Estado padrão (UF)', 'defaultState', 'Ex: SP')}
        {field('Carga horária padrão (horas)', 'defaultWorkload', 'Ex: 8')}

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold rounded-lg transition-colors shadow-md shadow-elitte-red/20"
        >
          {saved ? <Check className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
          {saved ? 'Salvo!' : 'Salvar Configurações'}
        </button>
      </div>

      <SeedSection />
      <TourRestartSection />
    </div>
  );
}

// ── Backup tab ─────────────────────────────────────────────────────────────────
function BackupTab() {
  const [msg, setMsg] = useState<string | null>(null);
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const [backupEmail, setBackupEmail] = useState('');
  const [emailSaved, setEmailSaved] = useState(false);
  const [sending, setSending] = useState(false);
  const isElectron = !!window.electronAPI;

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getBackupEmail().then(e => setBackupEmail(e || ''));
    }
  }, []);

  const handleBackup = async () => {
    if (!window.electronAPI) return;
    const p = await window.electronAPI.db.backup();
    setMsg(p ? `Backup salvo em: ${p}` : 'Operação cancelada.');
  };

  const handleRestore = async () => {
    if (!window.electronAPI) return;
    const ok = await window.electronAPI.db.restore();
    setMsg(ok ? 'Banco restaurado. Reinicie o aplicativo.' : 'Restauração cancelada ou falhou.');
    setRestoreConfirm(false);
  };

  const handleSaveEmail = async () => {
    if (!window.electronAPI) return;
    await window.electronAPI.setBackupEmail(backupEmail.trim());
    setEmailSaved(true);
    setTimeout(() => setEmailSaved(false), 2000);
  };

  const handleSendNow = async () => {
    if (!window.electronAPI || !backupEmail.trim()) return;
    setSending(true);
    await window.electronAPI.sendBackupNow(backupEmail.trim());
    setSending(false);
    setMsg('Cliente de email aberto com o backup. Envie manualmente.');
  };

  if (!isElectron) {
    return (
      <div className="text-center py-12 text-gray-600">
        <DatabaseBackup className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Backup disponível apenas na versão desktop.</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-5">
      {/* Manual backup */}
      <div data-tour="config-backup-section" className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <DatabaseBackup className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Backup do Banco de Dados</h3>
        </div>

        {msg && (
          <div className="px-4 py-3 bg-elitte-gold/10 border border-elitte-gold/20 rounded-lg text-elitte-gold text-sm">
            {msg}
          </div>
        )}

        <button onClick={handleBackup}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-elitte-gold/10 hover:bg-elitte-gold/20 text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30">
          <DatabaseBackup className="w-4 h-4" />
          Criar Backup Manual
        </button>

        <div className="border-t border-elitte-gold/10 pt-4">
          <p className="text-gray-500 text-xs mb-3">Restaurar substituirá todos os dados atuais.</p>
          {!restoreConfirm ? (
            <button onClick={() => setRestoreConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-400 text-sm rounded-lg transition-colors">
              <Upload className="w-4 h-4" /> Restaurar Backup
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleRestore} className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-sm rounded-lg transition-colors">Confirmar</button>
              <button onClick={() => setRestoreConfirm(false)} className="px-4 py-2 bg-white/5 text-gray-400 text-sm rounded-lg transition-colors">Cancelar</button>
            </div>
          )}
        </div>
      </div>

      {/* Email backup */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <HelpCircle className="w-4 h-4 text-elitte-gold" />
          <h3 className="text-white font-semibold text-sm">Backup Automático por Email</h3>
        </div>
        <p className="text-gray-500 text-xs">
          Configure um email para receber o backup automaticamente ao fechar o sistema.
          O backup também é salvo localmente todos os dias.
        </p>

        <div>
          <label className="block text-gray-400 text-xs mb-1">Email para backup</label>
          <div className="flex gap-2">
            <input
              type="email"
              value={backupEmail}
              onChange={e => { setBackupEmail(e.target.value); setEmailSaved(false); }}
              placeholder="seu@email.com"
              className="flex-1 bg-[#111] border border-elitte-gold/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-elitte-gold/50 transition-colors"
            />
            <button onClick={handleSaveEmail}
              className="flex items-center gap-2 px-4 py-2.5 bg-elitte-red/15 hover:bg-elitte-red/25 text-elitte-red text-sm font-medium rounded-lg border border-elitte-red/25 transition-colors">
              {emailSaved ? <Check className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
              {emailSaved ? 'Salvo!' : 'Salvar'}
            </button>
          </div>
        </div>

        {backupEmail.trim() && (
          <button onClick={handleSendNow} disabled={sending}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 disabled:opacity-40 text-gray-300 text-sm rounded-lg transition-colors border border-white/10">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Enviar Backup Agora
          </button>
        )}

        <div className="bg-white/[0.03] rounded-lg px-4 py-3 text-gray-600 text-xs space-y-1">
          <p>• Backup automático diário salvo localmente (últimos 10 dias)</p>
          <p>• Ao fechar o app, o backup é enviado para o email configurado</p>
          <p>• O envio abre seu cliente de email (Outlook, Gmail etc.) com o backup</p>
        </div>
      </div>
    </div>
  );
}

// ── Main SettingsPage ──────────────────────────────────────────────────────────
export default function SettingsPage() {
  const location   = useLocation();
  const stateTab   = (location.state as { tab?: string } | null)?.tab as Tab | undefined;
  const [tab, setTab] = useState<Tab>(stateTab ?? 'modelos');

  // If HelpSearch navigates here with a specific tab, switch to it
  useEffect(() => {
    if (stateTab) setTab(stateTab);
  }, [stateTab]);

  // Tour engine tab activation
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === 'settings:modelos') setTab('modelos');
      else if (detail === 'settings:sistema') setTab('sistema');
      else if (detail === 'settings:backup') setTab('backup');
    };
    window.addEventListener('elitte:tour:activate-tab', handler);
    return () => window.removeEventListener('elitte:tour:activate-tab', handler);
  }, []);

  const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'modelos', label: 'Modelos de Certificado', icon: Layers },
    { key: 'sistema', label: 'Sistema', icon: Settings2 },
    { key: 'backup', label: 'Backup', icon: DatabaseBackup },
    { key: 'sobre', label: 'Sobre', icon: Info },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-20 bg-elitte-dark border-b border-elitte-gold/20 px-8 py-5">
        <h1 className="text-white text-xl font-bold font-cinzel tracking-wide mb-4">Sistema</h1>
        <div data-tour="config-tabs" className="flex gap-0 border-b border-elitte-gold/10 -mb-px">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium border-b-2 transition-all ${
                tab === key
                  ? 'border-elitte-red text-white'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-8">
        {tab === 'modelos' && <ModelosTab />}
        {tab === 'sistema' && <SistemaTab />}
        {tab === 'backup' && <BackupTab />}
        {tab === 'sobre' && <SobreTab />}
      </div>
    </div>
  );
}

// ── About tab ────────────────────────────────────────────────────────────────
function SobreTab() {
  const [info, setInfo] = useState<any>(null);
  const [updateStatus, setUpdateStatus] = useState<any>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getAppInfo().then(setInfo).catch(() => {});
    }
  }, []);

  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0';
  const buildDate = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : null;

  const fmtBuildDate = buildDate
    ? new Date(buildDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

  const handleCheckUpdate = async () => {
    if (!window.electronAPI) return;
    setChecking(true);
    setUpdateStatus(null);
    try {
      const result = await window.electronAPI.checkUpdate();
      setUpdateStatus(result);
    } catch {
      setUpdateStatus({ hasUpdate: false, currentVersion: version, error: 'Erro ao verificar.' });
    }
    setChecking(false);
  };

  return (
    <div className="max-w-xl space-y-6">
      {/* Version card */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-elitte-red/15 border border-elitte-red/20 flex items-center justify-center mx-auto mb-4">
          <Info className="w-8 h-8 text-elitte-red" />
        </div>
        <h2 className="text-white font-bold text-lg font-cinzel">Elitte Extintores</h2>
        <p className="text-gray-500 text-sm mt-1">Sistema de Gestão Integrada</p>
        <p className="text-elitte-gold text-2xl font-bold mt-3 tabular-nums">v{version}</p>
        <p className="text-gray-600 text-xs mt-1">Build: {fmtBuildDate}</p>
      </div>

      {/* Update checker */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-sm">Atualizações</h3>
          <button
            onClick={handleCheckUpdate}
            disabled={checking}
            className="flex items-center gap-2 px-4 py-2 bg-elitte-red/15 hover:bg-elitte-red/25 disabled:opacity-40 text-elitte-red text-xs font-medium rounded-lg border border-elitte-red/25 transition-colors"
          >
            {checking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            {checking ? 'Verificando...' : 'Verificar agora'}
          </button>
        </div>

        {updateStatus && (
          <div className="space-y-3">
            {updateStatus.error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-yellow-900/15 border border-yellow-500/20 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                <p className="text-yellow-300 text-xs">{updateStatus.error}</p>
              </div>
            )}

            {updateStatus.hasUpdate && (
              <div className="bg-emerald-900/15 border border-emerald-500/20 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-emerald-400" />
                  <p className="text-emerald-400 text-sm font-medium">Nova versão disponível!</p>
                </div>
                <div className="space-y-1">
                  <p className="text-white text-sm">
                    <span className="text-gray-500">Atual:</span> v{updateStatus.currentVersion}
                    <span className="text-gray-600 mx-2">→</span>
                    <span className="text-emerald-400 font-bold">v{updateStatus.latestVersion}</span>
                  </p>
                  {updateStatus.releaseName && (
                    <p className="text-gray-400 text-xs">{updateStatus.releaseName}</p>
                  )}
                  {updateStatus.publishedAt && (
                    <p className="text-gray-600 text-xs">
                      Publicado em {new Date(updateStatus.publishedAt).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
                {updateStatus.downloadUrl && (
                  <button
                    onClick={() => window.electronAPI?.openUrl(updateStatus.downloadUrl)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-colors w-full justify-center"
                  >
                    <Download className="w-4 h-4" /> Baixar atualização
                  </button>
                )}
              </div>
            )}

            {!updateStatus.hasUpdate && !updateStatus.error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-emerald-900/10 border border-emerald-900/20 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <p className="text-emerald-400 text-xs font-medium">Você está na versão mais recente (v{updateStatus.currentVersion})</p>
              </div>
            )}
          </div>
        )}

        {!updateStatus && !checking && (
          <p className="text-gray-600 text-xs">Clique em "Verificar agora" para checar se há uma versão mais recente no GitHub.</p>
        )}
      </div>

      {/* Tech info */}
      {info && (
        <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
          <h3 className="text-white font-semibold text-sm mb-4">Informações Técnicas</h3>
          <div className="space-y-2">
            <InfoRow label="Versão do App" value={`v${info.version}`} />
            <InfoRow label="Electron" value={`v${info.electron}`} />
            <InfoRow label="Chromium" value={`v${info.chrome}`} />
            <InfoRow label="Node.js" value={`v${info.node}`} />
            <InfoRow label="Plataforma" value={`${info.platform} ${info.arch}`} />
            <InfoRow label="Data do Build" value={fmtBuildDate} />
          </div>
        </div>
      )}

      {/* Credits */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
        <h3 className="text-white font-semibold text-sm mb-3">Desenvolvido por</h3>
        <p className="text-gray-400 text-sm">Elitte Extintores LTDA</p>
        <p className="text-gray-600 text-xs mt-1">Prevenção e Combate a Incêndio — Treinamento e Capacitação</p>
        <p className="text-gray-700 text-xs mt-3">© {new Date().getFullYear()} Elitte Extintores. Todos os direitos reservados.</p>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-white/[0.04] last:border-0">
      <span className="text-gray-500 text-xs">{label}</span>
      <span className="text-white text-xs font-mono">{value}</span>
    </div>
  );
}
