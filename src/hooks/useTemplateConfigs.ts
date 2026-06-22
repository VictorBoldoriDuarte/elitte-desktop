import { useCallback } from 'react';
import {
  FrontTextConfig, BackTextConfig,
  DEFAULT_FRONT, DEFAULT_BACK_OFICIAL,
  DEFAULT_BACK_BASICO01, DEFAULT_BACK_BASICO02, DEFAULT_BACK_CUSTOM,
} from '../types/templateConfig';

const PREFIX = 'elitte_tpl_cfg_';

interface SavedConfig {
  front?: Partial<FrontTextConfig>;
  back?: Partial<BackTextConfig>;
}

function readRaw(id: string): SavedConfig {
  try { return JSON.parse(localStorage.getItem(PREFIX + id) || '{}'); } catch { return {}; }
}

function defaultBack(id: string): BackTextConfig {
  if (id === 'modelo-oficial')   return DEFAULT_BACK_OFICIAL;
  if (id === 'modelo-basico-01') return DEFAULT_BACK_BASICO01;
  if (id === 'modelo-basico-02') return DEFAULT_BACK_BASICO02;
  return DEFAULT_BACK_CUSTOM;
}

export function readFrontConfig(id: string): FrontTextConfig {
  const saved = readRaw(id).front ?? {};
  return { ...DEFAULT_FRONT, ...saved };
}

export function readBackConfig(id: string): BackTextConfig {
  const saved = readRaw(id).back ?? {};
  return { ...defaultBack(id), ...saved };
}

export function hasSavedConfig(id: string): boolean {
  const raw = readRaw(id);
  return !!(raw.front || raw.back);
}

export function useTemplateConfigs() {
  const save = useCallback((id: string, front: FrontTextConfig, back: BackTextConfig) => {
    const data: SavedConfig = { front, back };
    localStorage.setItem(PREFIX + id, JSON.stringify(data));
  }, []);

  const reset = useCallback((id: string) => {
    localStorage.removeItem(PREFIX + id);
  }, []);

  return { save, reset, readFrontConfig, readBackConfig };
}
