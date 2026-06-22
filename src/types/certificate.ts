export interface CertificateTemplate {
  id: string;
  name: string;
  description: string;
}

export const TEMPLATES: CertificateTemplate[] = [
  {
    id: 'modelo-oficial',
    name: 'Modelo Oficial Elitte',
    description: 'Arte oficial da empresa — fundo com logos, brasão, ornamentos e assinaturas já impressas',
  },
  {
    id: 'modelo-basico-01',
    name: 'Modelo Básico 01',
    description: 'Primeiro modelo alternativo de certificado',
  },
  {
    id: 'modelo-basico-02',
    name: 'Modelo Básico 02',
    description: 'Segundo modelo alternativo de certificado',
  },
];
