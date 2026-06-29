export interface Company {
  id: number;
  name: string;
  cnpj: string | null;
  responsible_name: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  client_type: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
}
