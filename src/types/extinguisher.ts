export interface FireExtinguisher {
  id: number;
  company_id: number;
  company_name?: string;
  internal_number: string;
  serial_number: string;
  extinguisher_type: string;
  capacity: string | null;
  location: string | null;
  last_recharge_date: string | null;
  expiration_date: string;
  next_inspection_date: string | null;
  hydrostatic_test_date: string | null;
  manufacture_date: string | null;
  manufacturer: string | null;
  inmetro_seal: string | null;
  seal_number: string | null;
  operational_status: string;
  fire_class: string | null;
  environment_type: string | null;
  responsible_tech: string | null;
  notes: string | null;
  photo_path: string | null;
  qr_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExtinguisherHistory {
  id: number;
  extinguisher_id: number;
  action: string;
  description: string | null;
  old_status: string | null;
  new_status: string | null;
  created_at: string;
}

export interface ExtinguisherStats {
  total: number;
  valid: number;
  expiring: number;
  urgent: number;
  expired: number;
  maintenance: number;
}

export type ExtStatusKey = 'valido' | 'a_vencer' | 'recarga_urgente' | 'vencido' | 'necessita_manutencao' | 'sem_validade';

export interface ExtStatus {
  status: ExtStatusKey;
  label: string;
  severity: 'success' | 'warning' | 'orange' | 'danger' | 'critical';
  days?: number;
}

export const EXTINGUISHER_TYPES = [
  'Água pressurizada',
  'Pó químico ABC',
  'Pó químico BC',
  'CO₂',
  'Espuma mecânica',
  'Classe K',
  'Outro',
] as const;

export const CAPACITIES = [
  '1 kg', '2 kg', '4 kg', '6 kg', '8 kg', '12 kg', '20 kg', '50 kg', '10 L', 'Outro',
] as const;

export const OPERATIONAL_STATUSES = [
  { value: 'normal', label: 'Normal' },
  { value: 'usado', label: 'Usado' },
  { value: 'descarregado', label: 'Descarregado' },
  { value: 'sem_pressao', label: 'Sem pressão' },
  { value: 'lacre_rompido', label: 'Lacre rompido' },
  { value: 'danificado', label: 'Danificado' },
  { value: 'ausente', label: 'Ausente' },
  { value: 'necessita_manutencao', label: 'Necessita manutenção' },
  { value: 'substituido', label: 'Substituído' },
] as const;

export const CLIENT_TYPES = [
  'Empresa', 'Escola', 'Comércio', 'Indústria', 'Condomínio',
  'Propriedade rural', 'Órgão público', 'Instituição', 'Outro',
] as const;

export const FIRE_CLASSES = [
  'A', 'B', 'C', 'D', 'K', 'ABC', 'BC',
] as const;
