import { createContext, useContext, useState, type ReactNode } from 'react';

interface SpeedCtx {
  /** Multiplicador de velocidade das animações (1 = normal). */
  speed: number;
  setSpeed: (n: number) => void;
}

const SpeedContext = createContext<SpeedCtx>({ speed: 1, setSpeed: () => {} });

/** Velocidade global das animações — lida por useAutoSteps e demos com timer próprio. */
export function useSpeed() {
  return useContext(SpeedContext);
}

export function SpeedProvider({ children }: { children: ReactNode }) {
  const [speed, setSpeed] = useState(1);
  return <SpeedContext.Provider value={{ speed, setSpeed }}>{children}</SpeedContext.Provider>;
}
