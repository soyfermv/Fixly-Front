import { createContext, useContext } from 'react';
export const PlanContext = createContext(null);
export function usePlan() {
  const context = useContext(PlanContext);
  if (!context) throw new Error('usePlan debe usarse dentro de PlanProvider');
  return context;
}
