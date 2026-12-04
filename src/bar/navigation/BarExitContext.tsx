import { createContext, useContext } from 'react';

export const BarExitContext = createContext<() => void>(() => undefined);

export function useBarExit() {
  return useContext(BarExitContext);
}
