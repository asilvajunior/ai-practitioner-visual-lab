import type { ReactNode } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  Lightbulb,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

/** Container padrão de cartão. */
export function Panel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`panel p-5 sm:p-6 ${className}`}>{children}</div>;
}

/** Título de seção com um pequeno traço colorido. */
export function SectionTitle({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="mb-4">
      <h3 className="flex items-center gap-2.5 text-lg font-semibold text-ink">
        <span className="h-5 w-1 rounded-full accent-text" style={{ background: 'var(--accent)' }} />
        {children}
      </h3>
      {hint && <p className="mt-1 pl-3.5 text-sm text-slate-500">{hint}</p>}
    </div>
  );
}

type Tone = 'info' | 'success' | 'warn' | 'danger' | 'tip';

const toneMap: Record<Tone, { icon: LucideIcon; ring: string; text: string; bg: string }> = {
  info: { icon: Info, ring: 'border-sky-500/30', text: 'text-sky-700', bg: 'bg-sky-500/10' },
  success: { icon: CheckCircle2, ring: 'border-emerald-500/30', text: 'text-emerald-700', bg: 'bg-emerald-500/10' },
  warn: { icon: AlertTriangle, ring: 'border-amber-500/30', text: 'text-amber-700', bg: 'bg-amber-500/10' },
  danger: { icon: XCircle, ring: 'border-rose-500/30', text: 'text-rose-700', bg: 'bg-rose-500/10' },
  tip: { icon: Lightbulb, ring: 'border-violet-500/30', text: 'text-violet-700', bg: 'bg-violet-500/10' },
};

/** Caixa de destaque colorida (info/sucesso/aviso/perigo/dica). */
export function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: Tone;
  title?: ReactNode;
  children: ReactNode;
}) {
  const t = toneMap[tone];
  const Icon = t.icon;
  return (
    <div className={`rounded-xl border ${t.ring} ${t.bg} p-4`}>
      <div className="flex gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${t.text}`} />
        <div className="text-sm leading-relaxed text-slate-700">
          {title && <p className={`mb-1 font-semibold ${t.text}`}>{title}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

/** Etiqueta pequena. */
export function Chip({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warn' | 'danger';
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-slate-50 text-slate-700 border border-slate-200',
    accent: 'accent-soft accent-text',
    success: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
    warn: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
    danger: 'bg-rose-500/10 text-rose-700 border border-rose-500/20',
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}

/** Item de legenda (bolinha colorida + texto). */
export function LegendItem({ color, label }: { color: string; label: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-slate-500">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
