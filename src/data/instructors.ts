export interface Instructor {
  id: string;
  name: string;
  role: string;
  registration: string;
  cpf: string;
  srte: string;
}

export const INSTRUCTORS: Instructor[] = [
  {
    id: 'marcio',
    name: 'MÁRCIO DE S. FIGUEIREDO',
    role: 'TÉC. SEG. DO TRABALHO',
    registration: 'REG. CBMS - 31/021040/2026',
    cpf: 'CPF: 799.762.391-49',
    srte: 'SRTÊ 0011376/MS',
  },
  {
    id: 'eliza',
    name: 'ELIZA LÚCIA BOLDORI',
    role: 'TÉC. SEG. DO TRABALHO',
    registration: 'REG. CBMS - 31/021032/2026',
    cpf: 'CPF: 609.303.141-15',
    srte: 'SRTÊ 0011374/MS',
  },
];
