export interface CertificateModel {
  id: string;
  name: string;
  description: string;
  frontImage: string;
  backImage: string;
}

export const CERTIFICATE_MODELS: CertificateModel[] = [];

export function getModelById(id: string): CertificateModel | undefined {
  return CERTIFICATE_MODELS.find((m) => m.id === id);
}

export const MODEL_IDS = CERTIFICATE_MODELS.map((m) => m.id);
