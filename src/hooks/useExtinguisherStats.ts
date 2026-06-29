import { useState, useEffect } from 'react';
import { ExtinguisherStats } from '../types/extinguisher';

const EMPTY: ExtinguisherStats = { total: 0, valid: 0, expiring: 0, urgent: 0, expired: 0, maintenance: 0 };

export function useExtinguisherStats() {
  const [stats, setStats] = useState<ExtinguisherStats>(EMPTY);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.db.getExtinguisherStats().then(setStats).catch(() => {});
    }
  }, []);

  return stats;
}
