export interface Signatory {
  id: number;
  name: string;
  role: string;
  category: string;
  registration: string | null;
  cpf: string | null;
  srte: string | null;
  phone: string | null;
  email: string | null;
  active: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const SIGNATORY_CATEGORIES = [
  { value: 'tecnico', label: 'Técnico de Segurança' },
  { value: 'instrutor', label: 'Instrutor' },
  { value: 'empresa', label: 'Representante Elitte' },
  { value: 'diretor', label: 'Diretor / Sócio' },
  { value: 'responsavel', label: 'Responsável Técnico' },
  { value: 'outro', label: 'Outro' },
] as const;
