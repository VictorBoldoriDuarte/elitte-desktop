export interface ContentItem {
  id: string;
  label: string;
}

const CUSTOM_CONTENTS_KEY = 'elitte_custom_contents';

export function readCustomContents(): ContentItem[] {
  try { return JSON.parse(localStorage.getItem(CUSTOM_CONTENTS_KEY) || '[]'); } catch { return []; }
}

export function saveCustomContents(items: ContentItem[]): void {
  localStorage.setItem(CUSTOM_CONTENTS_KEY, JSON.stringify(items));
}

export const DEFAULT_CONTENTS: ContentItem[] = [
  { id: 'avaliacao_inicial', label: 'Avaliação Inicial' },
  { id: 'exame_primario', label: 'Exame Primário' },
  { id: 'desobstrucao_vias', label: 'Desobstrução de Vias Aéreas' },
  { id: 'reanimacao_cardio', label: 'Reanimação Cardiopulmonar' },
  { id: 'hemorragias', label: 'Hemorragias e Ferimentos' },
  { id: 'emergencias_clinicas', label: 'Emergências Clínicas' },
  { id: 'teoria_fogo', label: 'Teoria do Fogo' },
  { id: 'classes_incendio', label: 'Classes de Incêndio' },
  { id: 'metodos_extincao', label: 'Métodos de Extinção' },
  { id: 'agentes_extintores', label: 'Agentes Extintores' },
  { id: 'epi', label: 'Equipamento de Proteção Individual' },
  { id: 'equipamento_combate', label: 'Equipamento de Combate a Incêndio' },
  { id: 'evacuacao', label: 'Evacuação de Emergência' },
];
