import { useState, useEffect, useCallback } from 'react';
import { Signatory } from '../types/signatory';

export function useSignatories(activeOnly = false) {
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!window.electronAPI) { setLoading(false); return; }
    setSignatories(await window.electronAPI.db.getSignatories(activeOnly));
    setLoading(false);
  }, [activeOnly]);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (data: Partial<Signatory>) => {
    if (!window.electronAPI) return null;
    const s = await window.electronAPI.db.createSignatory(data);
    await refresh();
    return s;
  }, [refresh]);

  const update = useCallback(async (id: number, data: Partial<Signatory>) => {
    if (!window.electronAPI) return null;
    const s = await window.electronAPI.db.updateSignatory(id, data);
    await refresh();
    return s;
  }, [refresh]);

  const remove = useCallback(async (id: number) => {
    if (!window.electronAPI) return;
    await window.electronAPI.db.deleteSignatory(id);
    await refresh();
  }, [refresh]);

  return { signatories, loading, refresh, add, update, remove };
}
