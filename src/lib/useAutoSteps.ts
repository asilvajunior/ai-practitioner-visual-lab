import { useCallback, useEffect, useRef, useState } from 'react';
import { useSpeed } from './SpeedContext';

interface UseAutoStepsOptions {
  /** Quantidade total de passos da animação. */
  total: number;
  /** Intervalo entre passos, em ms. */
  interval?: number;
  /** Se true, ao chegar no fim volta ao início. */
  loop?: boolean;
}

/**
 * Controla uma animação em passos com play/pause/reset e avanço manual.
 * Reutilizado por praticamente todas as demonstrações do laboratório.
 */
export function useAutoSteps({ total, interval = 1100, loop = false }: UseAutoStepsOptions) {
  const { speed } = useSpeed();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = () => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= total - 1) {
          if (loop) return 0;
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, interval / speed);
    return clear;
  }, [playing, total, interval, loop, speed]);

  const play = useCallback(() => {
    setStep((s) => (s >= total - 1 ? 0 : s));
    setPlaying(true);
  }, [total]);

  const pause = useCallback(() => setPlaying(false), []);
  const reset = useCallback(() => {
    setPlaying(false);
    setStep(0);
  }, []);
  const next = useCallback(() => setStep((s) => Math.min(s + 1, total - 1)), [total]);
  const prev = useCallback(() => setStep((s) => Math.max(s - 1, 0)), []);

  const done = step >= total - 1;

  return { step, playing, play, pause, reset, next, prev, done, setStep };
}
