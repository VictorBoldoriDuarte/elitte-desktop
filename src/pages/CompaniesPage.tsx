import { useState } from 'react';
import { Company } from '../types/company';
import CompanyForm from '../components/CompanyForm/CompanyForm';
import CompanyTable from '../components/CompanyTable/CompanyTable';
import { DatabaseBackup, Upload } from 'lucide-react';

interface Props {
  companies: Company[];
  onAdd: (data: Partial<Company>) => Promise<string | null>;
  onUpdate: (id: number, data: Partial<Company>) => Promise<string | null>;
  onDelete: (id: number) => void;
}

export default function CompaniesPage({ companies, onAdd, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState<Company | null>(null);
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const isElectron = !!window.electronAPI;

  const handleUpdate = (data: Partial<Company>) => {
    if (!editing) return Promise.resolve('Erro interno.');
    return onUpdate(editing.id, data).then((err) => {
      if (!err) setEditing(null);
      return err;
    });
  };

  const handleBackup = async () => {
    if (!window.electronAPI) return;
    const filePath = await window.electronAPI.db.backup();
    setBackupMsg(filePath ? `Backup salvo em: ${filePath}` : null);
    setTimeout(() => setBackupMsg(null), 5000);
  };

  const handleRestore = async () => {
    if (!window.electronAPI) return;
    if (!restoreConfirm) {
      setRestoreConfirm(true);
      setTimeout(() => setRestoreConfirm(false), 4000);
      return;
    }
    const ok = await window.electronAPI.db.restore();
    setRestoreConfirm(false);
    if (ok) {
      setBackupMsg('Backup restaurado com sucesso. Reinicie o aplicativo para garantir consistência.');
      setTimeout(() => setBackupMsg(null), 6000);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <p className="text-gray-500 text-sm">
        {companies.length > 0
          ? `${companies.length} empresa(s) cadastrada(s).`
          : 'Cadastre as empresas que contratam os cursos. Apenas o nome é obrigatório.'}
      </p>

      <CompanyForm
        onSubmit={editing ? handleUpdate : onAdd}
        onCancel={editing ? () => setEditing(null) : undefined}
        editing={editing}
      />

      <CompanyTable companies={companies} onEdit={setEditing} onDelete={onDelete} />

      {isElectron && (
        <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <DatabaseBackup className="w-5 h-5 text-elitte-gold" />
            <h2 className="text-white font-semibold text-base">Backup do Banco de Dados</h2>
          </div>
          <p className="text-gray-500 text-sm mb-4">
            Exporte o arquivo do banco local para guardar uma cópia de segurança, ou restaure
            a partir de um arquivo de backup salvo anteriormente.
          </p>
          {backupMsg && (
            <div className="mb-4 px-4 py-3 bg-green-900/30 border border-green-500/30 rounded-lg text-green-300 text-sm">
              {backupMsg}
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={handleBackup}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium rounded-lg transition-colors border border-white/10"
            >
              <DatabaseBackup className="w-3.5 h-3.5" />
              Exportar Backup
            </button>
            <button
              onClick={handleRestore}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors border ${
                restoreConfirm
                  ? 'bg-red-700 text-white border-red-600'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              {restoreConfirm ? 'Restaurar substituirá os dados atuais — clique para confirmar' : 'Restaurar Backup'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
