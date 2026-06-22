import { useState, useCallback } from 'react';
import { ContentItem, readCustomContents, saveCustomContents } from '../data/contents';

export function useCustomContents() {
  const [customContents, setCustomContents] = useState<ContentItem[]>(readCustomContents);

  const addContent = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const next = [...readCustomContents(), { id: `custom_${Date.now()}`, label: trimmed }];
    saveCustomContents(next);
    setCustomContents(next);
  }, []);

  const removeContent = useCallback((id: string) => {
    const next = readCustomContents().filter((c) => c.id !== id);
    saveCustomContents(next);
    setCustomContents(next);
  }, []);

  return { customContents, addContent, removeContent };
}
