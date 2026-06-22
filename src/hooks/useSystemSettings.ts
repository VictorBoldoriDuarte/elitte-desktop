import { useState, useCallback } from 'react';

export interface SystemSettings {
  instructorName: string;
  companyDisplay: string;
  defaultCity: string;
  defaultState: string;
  defaultWorkload: string;
}

const KEY = 'elitte_system_settings';

const DEFAULTS: SystemSettings = {
  instructorName: '',
  companyDisplay: 'Elitte Extintores',
  defaultCity: '',
  defaultState: 'SP',
  defaultWorkload: '',
};

function load(): SystemSettings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}

export function useSystemSettings() {
  const [settings, setSettings] = useState<SystemSettings>(load);

  const saveSettings = useCallback((patch: Partial<SystemSettings>) => {
    const updated = { ...load(), ...patch };
    localStorage.setItem(KEY, JSON.stringify(updated));
    setSettings(updated);
  }, []);

  return { settings, saveSettings };
}
