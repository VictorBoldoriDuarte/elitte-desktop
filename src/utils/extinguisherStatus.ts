import { FireExtinguisher, ExtStatus } from '../types/extinguisher';

const PROBLEM_STATUSES = [
  'usado', 'descarregado', 'sem_pressao', 'lacre_rompido',
  'danificado', 'ausente', 'necessita_manutencao',
];

export function calculateExtStatus(ext: FireExtinguisher): ExtStatus {
  if (PROBLEM_STATUSES.includes(ext.operational_status)) {
    return { status: 'necessita_manutencao', label: 'Necessita manutenção/recarga', severity: 'critical' };
  }

  if (!ext.expiration_date) {
    return { status: 'sem_validade', label: 'Sem data de validade', severity: 'warning' };
  }

  const today = new Date();
  const exp = new Date(ext.expiration_date + 'T12:00');
  const days = Math.ceil((exp.getTime() - today.getTime()) / 86400000);

  if (days < 0) return { status: 'vencido', label: 'Vencido', severity: 'danger', days };
  if (days <= 30) return { status: 'recarga_urgente', label: 'Recarga urgente', severity: 'orange', days };
  if (days <= 60) return { status: 'a_vencer', label: 'A vencer', severity: 'warning', days };
  return { status: 'valido', label: 'Dentro da validade', severity: 'success', days };
}

export function getDaysUntilExpiration(expirationDate: string): number {
  const exp = new Date(expirationDate + 'T12:00');
  return Math.ceil((exp.getTime() - Date.now()) / 86400000);
}

export function statusColor(severity: ExtStatus['severity']) {
  switch (severity) {
    case 'success': return { bg: 'bg-emerald-400/10', text: 'text-emerald-400', border: 'border-emerald-400/20', dot: 'bg-emerald-400' };
    case 'warning': return { bg: 'bg-yellow-400/10', text: 'text-yellow-400', border: 'border-yellow-400/20', dot: 'bg-yellow-400' };
    case 'orange':  return { bg: 'bg-orange-400/10', text: 'text-orange-400', border: 'border-orange-400/20', dot: 'bg-orange-400' };
    case 'danger':  return { bg: 'bg-red-400/10', text: 'text-red-400', border: 'border-red-400/20', dot: 'bg-red-400' };
    case 'critical': return { bg: 'bg-red-600/15', text: 'text-red-500', border: 'border-red-600/30', dot: 'bg-red-600' };
  }
}

export function canIssueCertificate(extinguishers: FireExtinguisher[]): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  if (extinguishers.length === 0) issues.push('Nenhum extintor cadastrado.');

  for (const ext of extinguishers) {
    const s = calculateExtStatus(ext);
    if (s.status === 'vencido') issues.push(`Extintor #${ext.internal_number} (${ext.serial_number}) está vencido.`);
    if (s.status === 'necessita_manutencao') issues.push(`Extintor #${ext.internal_number} (${ext.serial_number}) necessita manutenção.`);
    if (s.status === 'sem_validade') issues.push(`Extintor #${ext.internal_number} (${ext.serial_number}) sem data de validade.`);
  }

  return { ok: issues.length === 0, issues };
}
