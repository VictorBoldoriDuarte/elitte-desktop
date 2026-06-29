import { useState, useEffect, useCallback } from 'react';
import { FireExtinguisher, ExtinguisherStats, ExtinguisherHistory } from '../types/extinguisher';

export function useExtinguishers() {
  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);
  const [stats, setStats] = useState<ExtinguisherStats>({ total: 0, valid: 0, expiring: 0, urgent: 0, expired: 0, maintenance: 0 });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!window.electronAPI) return;
    const [all, s] = await Promise.all([
      window.electronAPI.db.getExtinguishers(),
      window.electronAPI.db.getExtinguisherStats(),
    ]);
    setExtinguishers(all);
    setStats(s);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addExtinguisher = useCallback(async (data: Partial<FireExtinguisher>) => {
    if (!window.electronAPI) return null;
    const ext = await window.electronAPI.db.createExtinguisher(data);
    await refresh();
    return ext;
  }, [refresh]);

  const updateExtinguisher = useCallback(async (id: number, data: Partial<FireExtinguisher>) => {
    if (!window.electronAPI) return null;
    const ext = await window.electronAPI.db.updateExtinguisher(id, data);
    await refresh();
    return ext;
  }, [refresh]);

  const deleteExtinguisher = useCallback(async (id: number) => {
    if (!window.electronAPI) return;
    await window.electronAPI.db.deleteExtinguisher(id);
    await refresh();
  }, [refresh]);

  const getNextNumber = useCallback(async (companyId: number): Promise<string> => {
    if (!window.electronAPI) return '001';
    return window.electronAPI.db.getNextInternalNumber(companyId);
  }, []);

  const getHistory = useCallback(async (extId: number): Promise<ExtinguisherHistory[]> => {
    if (!window.electronAPI) return [];
    return window.electronAPI.db.getExtHistory(extId);
  }, []);

  return { extinguishers, stats, loading, refresh, addExtinguisher, updateExtinguisher, deleteExtinguisher, getNextNumber, getHistory };
}
