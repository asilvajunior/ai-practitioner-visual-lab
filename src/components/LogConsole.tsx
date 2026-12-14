import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';

export type LogTone = 'muted' | 'info' | 'success' | 'warn' | 'error' | 'accent';

export interface LogLine {
  text: string;
  tone?: LogTone;
}

const toneClass: Record<LogTone, string> = {
  muted: 'text-slate-400',
  info: 'text-slate-200',
  success: 'text-emerald-400',
  warn: 'text-amber-300',
  error: 'text-rose-400 font-semibold',
  accent: 'accent-text',
};

/** Infere a cor da linha a partir do conteúdo (para logs simples). */
export function inferTone(text: string): LogTone {
  if (/RACE|DEADLOCK|STARVATION|⛔|429|perdid|falh|erro|ROLLBACK|💥|MISS|403|401|hot partition/i.test(text)) return 'error';
  if (/⚠|lag|stale|espera|aguard|throttl|retry|DLQ|async/i.test(text)) return 'warn';
  if (/✓|OK|commit|confirm|conclu|sucesso|HIT|202|201|200|autoriz/i.test(text)) return 'success';
  if (/^(#|\/\/|Valor inicial|Início|>)/.test(text)) return 'muted';
  return 'info';
}

/** Transforma uma lista de rótulos de passos no log cumulativo até o passo atual. */
export function stepLog(labels: string[], step: number): LogLine[] {
  return labels.slice(0, step + 1).map((t) => ({ text: t, tone: inferTone(t) }));
}

/** Console estilo terminal que mostra "o que acontece nos bastidores" da animação. */
export function LogConsole({
  title = 'Log de operações · nos bastidores',
  lines,
  height = 'h-52',
}: {
  title?: string;
  lines: LogLine[];
  height?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines.length]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-[#0F172A] shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-700 bg-[#1E293B] px-4 py-2">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
        </span>
        <Terminal className="ml-1 h-3.5 w-3.5 text-slate-500" />
        <span className="text-xs font-medium text-slate-300">{title}</span>
      </div>
      <div ref={ref} className={`${height} overflow-y-auto p-4 font-mono text-[13px] leading-relaxed`}>
        <AnimatePresence initial={false}>
          {lines.length === 0 ? (
            <span className="text-slate-500">// clique em iniciar para ver o que ocorre por trás da cena…</span>
          ) : (
            lines.map((l, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className={toneClass[l.tone ?? 'info']}
              >
                <span className="mr-2 select-none text-slate-600">{String(i + 1).padStart(2, '0')}</span>
                {l.text}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
