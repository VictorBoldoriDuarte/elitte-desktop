import { createContext, useContext } from 'react';
import { useCompanies } from '../hooks/useCompanies';

type Ctx = ReturnType<typeof useCompanies>;
const CompaniesContext = createContext<Ctx | null>(null);

export function CompaniesProvider({ children }: { children: React.ReactNode }) {
  const value = useCompanies();
  return <CompaniesContext.Provider value={value}>{children}</CompaniesContext.Provider>;
}

export function useCompaniesCtx(): Ctx {
  const ctx = useContext(CompaniesContext);
  if (!ctx) throw new Error('useCompaniesCtx used outside CompaniesProvider');
  return ctx;
}
