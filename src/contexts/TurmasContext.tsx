import { createContext, useContext } from 'react';
import { useTurmas } from '../hooks/useTurmas';

type Ctx = ReturnType<typeof useTurmas>;
const TurmasContext = createContext<Ctx | null>(null);

export function TurmasProvider({ children }: { children: React.ReactNode }) {
  const value = useTurmas();
  return <TurmasContext.Provider value={value}>{children}</TurmasContext.Provider>;
}

export function useTurmasCtx(): Ctx {
  const ctx = useContext(TurmasContext);
  if (!ctx) throw new Error('useTurmasCtx used outside TurmasProvider');
  return ctx;
}
