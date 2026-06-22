import { useState } from 'react';
import { Turma } from '../types/turma';

const KEY = 'elitte_turmas';

function load(): Turma[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function useTurmas() {
  const [turmas, setTurmas] = useState<Turma[]>(load);

  const persist = (list: Turma[]) => {
    setTurmas(list);
    localStorage.setItem(KEY, JSON.stringify(list));
  };

  const addTurma = (data: Omit<Turma, 'id' | 'createdAt' | 'updatedAt'>): Turma => {
    const t: Turma = {
      ...data,
      id: `turma_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persist([...load(), t]);
    return t;
  };

  const updateTurma = (id: string, patch: Partial<Omit<Turma, 'id' | 'createdAt'>>) => {
    const updated = load().map(t =>
      t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
    );
    persist(updated);
  };

  const deleteTurma = (id: string) => {
    persist(load().filter(t => t.id !== id));
  };

  const getTurma = (id: string): Turma | undefined => load().find(t => t.id === id);

  return { turmas, addTurma, updateTurma, deleteTurma, getTurma };
}
