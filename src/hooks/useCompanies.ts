import { useState, useEffect, useCallback } from 'react';
import { Company } from '../types/company';

const FALLBACK_KEY = 'elitte_companies_fallback';

function loadFallback(): Company[] {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as Company[]) : [];
  } catch {
    return [];
  }
}

function saveFallback(companies: Company[]) {
  localStorage.setItem(FALLBACK_KEY, JSON.stringify(companies));
}

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const isElectron = !!window.electronAPI;

  const refresh = useCallback(async () => {
    if (isElectron) {
      setCompanies(await window.electronAPI!.db.getCompanies());
    } else {
      setCompanies(loadFallback());
    }
  }, [isElectron]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addCompany = useCallback(
    async (data: Partial<Company>): Promise<string | null> => {
      if (!data.name?.trim()) return 'Nome da empresa é obrigatório.';
      if (isElectron) {
        await window.electronAPI!.db.createCompany(data);
        await refresh();
      } else {
        const fallback = loadFallback();
        const created: Company = {
          id: Date.now(),
          name: data.name.trim(),
          cnpj: data.cnpj ?? null,
          responsible_name: data.responsible_name ?? null,
          phone: data.phone ?? null,
          email: data.email ?? null,
          city: data.city ?? null,
          state: data.state ?? null,
          client_type: data.client_type ?? null,
          address: data.address ?? null,
          notes: data.notes ?? null,
          created_at: new Date().toISOString(),
        };
        const updated = [...fallback, created];
        saveFallback(updated);
        setCompanies(updated);
      }
      return null;
    },
    [isElectron, refresh]
  );

  const updateCompany = useCallback(
    async (companyId: number, data: Partial<Company>): Promise<string | null> => {
      if (!data.name?.trim()) return 'Nome da empresa é obrigatório.';
      if (isElectron) {
        await window.electronAPI!.db.updateCompany(companyId, data);
        await refresh();
      } else {
        const updated = loadFallback().map((c) => (c.id === companyId ? { ...c, ...data } : c));
        saveFallback(updated);
        setCompanies(updated);
      }
      return null;
    },
    [isElectron, refresh]
  );

  const deleteCompany = useCallback(
    async (companyId: number) => {
      if (isElectron) {
        await window.electronAPI!.db.deleteCompany(companyId);
        await refresh();
      } else {
        const updated = loadFallback().filter((c) => c.id !== companyId);
        saveFallback(updated);
        setCompanies(updated);
      }
    },
    [isElectron, refresh]
  );

  return { companies, addCompany, updateCompany, deleteCompany, refresh };
}
