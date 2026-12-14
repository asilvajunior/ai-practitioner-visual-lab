import type { ReactNode } from 'react';
import { useAutoSteps } from '../lib/useAutoSteps';
import { PlayControls } from './PlayControls';
import { LogConsole, stepLog } from './LogConsole';

/** Hook + controles para uma demo baseada numa lista de passos rotulados. */
export function useStepDemo(labels: string[], interval = 1600) {
  const auto = useAutoSteps({ total: labels.length, interval });
  const controls = (
    <PlayControls
      playing={auto.playing}
      onPlay={auto.play}
      onPause={auto.pause}
      onReset={auto.reset}
      onNext={auto.next}
      onPrev={auto.prev}
      status={`Passo ${auto.step + 1}/${labels.length}`}
    />
  );
  const log = (title?: string, height = 'h-44') => (
    <LogConsole title={title} lines={auto.step === 0 && !auto.playing ? [] : stepLog(labels, auto.step)} height={height} />
  );
  return { ...auto, controls, log, label: labels[auto.step] };
}

/** Legenda do passo atual em destaque, abaixo do palco. */
export function StepCaption({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 rounded-xl accent-soft px-4 py-3 text-center text-sm font-medium accent-text">{children}</div>
  );
}

/** Caixa de texto estilo "prompt" / "resposta" (bloco de código claro). */
export function TextBox({
  title,
  children,
  tone = 'neutral',
  mono = false,
}: {
  title: ReactNode;
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'good' | 'bad' | 'warn';
  mono?: boolean;
}) {
  const tones = {
    neutral: 'border-slate-200 bg-white',
    accent: 'accent-border accent-soft',
    good: 'border-emerald-300 bg-emerald-50',
    bad: 'border-rose-300 bg-rose-50',
    warn: 'border-amber-300 bg-amber-50',
  } as const;
  return (
    <div className={`rounded-xl border-2 ${tones[tone]} p-3`}>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <div className={`text-sm leading-relaxed text-slate-800 ${mono ? 'font-mono text-[13px] whitespace-pre-wrap' : ''}`}>{children}</div>
    </div>
  );
}

/** Bloco "Para a prova" com as palavras-chave do exame AIF-C01. */
export function ExamTip({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#D6B656] bg-[#FFF2CC] px-4 py-3 text-sm leading-relaxed text-[#5C4A00]">
      <span className="font-bold">🎯 Para a prova: </span>
      {children}
    </div>
  );
}
