import { useState, useCallback } from 'react';

export interface CustomTemplate {
  id: string;
  name: string;
  description: string;
  frontDataUrl: string;
  backDataUrl: string;
}

const KEY         = 'elitte_custom_templates';
const HIDDEN_KEY  = 'elitte_hidden_templates';

export function readCustomTemplates(): CustomTemplate[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function readHiddenTemplates(): string[] {
  try { return JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]'); } catch { return []; }
}

function persistCustom(items: CustomTemplate[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

function persistHidden(ids: string[]) {
  localStorage.setItem(HIDDEN_KEY, JSON.stringify(ids));
}

export function useCustomTemplates() {
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>(readCustomTemplates);
  const [hiddenIds, setHiddenIds]             = useState<string[]>(readHiddenTemplates);

  const addTemplate = useCallback((tpl: Omit<CustomTemplate, 'id'>) => {
    const next = [...readCustomTemplates(), { ...tpl, id: `custom_${Date.now()}` }];
    persistCustom(next);
    setCustomTemplates(next);
  }, []);

  const removeTemplate = useCallback((id: string) => {
    if (id.startsWith('custom_')) {
      const next = readCustomTemplates().filter((t) => t.id !== id);
      persistCustom(next);
      setCustomTemplates(next);
    } else {
      const next = [...new Set([...readHiddenTemplates(), id])];
      persistHidden(next);
      setHiddenIds(next);
    }
  }, []);

  return { customTemplates, hiddenIds, addTemplate, removeTemplate };
}
