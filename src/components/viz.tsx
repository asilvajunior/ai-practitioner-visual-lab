import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronRight, ChevronDown, type LucideIcon } from 'lucide-react';

export type NodeStatus = 'idle' | 'active' | 'done' | 'error' | 'waiting';

const statusStyles: Record<NodeStatus, { border: string; bg: string; glow: string }> = {
  idle: { border: 'border-slate-200', bg: 'bg-slate-50', glow: 'none' },
  active: { border: 'border-sky-400/60', bg: 'bg-sky-500/10', glow: '0 0 24px rgba(56,189,248,0.35)' },
  done: { border: 'border-emerald-400/60', bg: 'bg-emerald-500/10', glow: '0 0 20px rgba(16,185,129,0.25)' },
  error: { border: 'border-rose-400/60', bg: 'bg-rose-500/10', glow: '0 0 20px rgba(244,63,94,0.3)' },
  waiting: { border: 'border-amber-400/50', bg: 'bg-amber-500/10', glow: 'none' },
};

/** Caixa de "nó" (servidor, banco, réplica, worker...). */
export function NodeBox({
  Icon,
  label,
  sublabel,
  status = 'idle',
  size = 'md',
}: {
  Icon: LucideIcon;
  label: string;
  sublabel?: ReactNode;
  status?: NodeStatus;
  size?: 'sm' | 'md';
}) {
  const s = statusStyles[status];
  const box = size === 'sm' ? 'h-14 w-14' : 'h-20 w-20';
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <motion.div
        animate={{ boxShadow: s.glow === 'none' ? '0 0 0 rgba(0,0,0,0)' : s.glow }}
        className={`relative flex ${box} items-center justify-center rounded-2xl border ${s.border} ${s.bg} transition-colors`}
      >
        <Icon className={`h-8 w-8 ${status === 'idle' ? 'text-slate-500' : 'text-ink'}`} />
        {status === 'done' && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500"
          >
            <Check className="h-3 w-3 text-white" />
          </motion.span>
        )}
        {status === 'active' && (
          <span className="absolute inset-0 rounded-2xl border-2 border-sky-400/40 animate-pulse-ring" />
        )}
      </motion.div>
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {sublabel && <p className="text-xs text-slate-500">{sublabel}</p>}
      </div>
    </div>
  );
}

/** Barra de progresso animada com rótulo e porcentagem. */
export function Bar({
  label,
  value,
  color = 'var(--accent)',
  activeLabel,
}: {
  label: string;
  value: number; // 0..100
  color?: string;
  activeLabel?: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-slate-700">{label}</span>
        <span className="font-mono text-xs text-slate-500">{Math.round(value)}%</span>
      </div>
      <div className="relative h-6 overflow-hidden rounded-lg bg-slate-50">
        <motion.div
          className="flex h-full items-center justify-center rounded-lg"
          style={{ background: color }}
          animate={{ width: `${value}%` }}
          transition={{ ease: 'linear', duration: 0.3 }}
        >
          {activeLabel && value > 12 && (
            <span className="truncate px-2 text-[11px] font-medium text-white">{activeLabel}</span>
          )}
        </motion.div>
      </div>
    </div>
  );
}

/** Seta/linha de conexão entre nós, com opção de "ativa". */
export function ConnLine({ active = false, dashed = false }: { active?: boolean; dashed?: boolean }) {
  return (
    <div className="relative mx-1 h-0.5 flex-1 min-w-6 self-center">
      <div
        className={`absolute inset-0 rounded-full ${dashed ? 'border-t-2 border-dashed border-slate-300' : 'bg-slate-100'}`}
      />
      {active && !dashed && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: 'var(--accent)' }}
          initial={{ scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.4 }}
        />
      )}
    </div>
  );
}

/** "Pacote" que viaja numa animação (mensagem, request, dado). */
export function Packet({ label, color = 'var(--accent)' }: { label?: string; color?: string }) {
  return (
    <motion.div
      layout
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      className="flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[11px] font-semibold text-white shadow-lg"
      style={{ background: color }}
    >
      {label}
    </motion.div>
  );
}

/** Palco/moldura para as animações. */
export function Stage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8 ${className}`}
    >
      {children}
    </div>
  );
}

/* ===================== Diagrama de topologia (nós + linhas) ===================== */

export interface TopoNode {
  id: string;
  x: number;
  y: number;
  Icon: LucideIcon;
  label: string;
  sublabel?: string;
  status?: NodeStatus;
}

export interface TopoEdge {
  from: string;
  to: string;
  label?: string;
  active?: boolean;
  /** cor quando ativa (hex); default usa var(--accent) */
  color?: string;
  dashed?: boolean;
}

/**
 * Diagrama de topologia "de verdade": nós posicionados livremente no espaço,
 * ligados por linhas SVG com seta e efeito de "formiguinha" quando ativas.
 * Ideal para visões gerais de arquitetura (estudos de caso).
 */
export function Topology({
  width = 1000,
  height = 560,
  nodes,
  edges,
  minWidth = 680,
}: {
  width?: number;
  height?: number;
  nodes: TopoNode[];
  edges: TopoEdge[];
  minWidth?: number;
}) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="relative mx-auto" style={{ width: '100%', maxWidth: width, minWidth, aspectRatio: `${width} / ${height}` }}>
        <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" style={{ overflow: 'visible' }}>
          {edges.map((e, i) => {
            const a = byId[e.from];
            const b = byId[e.to];
            if (!a || !b) return null;
            const color = e.active ? e.color ?? 'var(--accent)' : '#CBD5E1';
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            return (
              <g key={`${e.from}-${e.to}-${i}`}>
                <defs>
                  <marker id={`topo-arrow-${i}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0,0 L10,5 L0,10 z" fill={color} />
                  </marker>
                </defs>
                <motion.line
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={color}
                  strokeWidth={e.active ? 3 : 2}
                  strokeDasharray={e.dashed ? '5 7' : e.active ? '9 6' : undefined}
                  markerEnd={`url(#topo-arrow-${i})`}
                  animate={e.active ? { strokeDashoffset: [0, -30] } : { strokeDashoffset: 0 }}
                  transition={e.active ? { repeat: Infinity, duration: 0.8, ease: 'linear' } : { duration: 0.2 }}
                />
                {e.label && (
                  <text x={mx} y={my - 10} textAnchor="middle" fontSize="15" fontWeight={600}
                    fill={e.active ? color : '#64748B'} stroke="#ffffff" strokeWidth={4} paintOrder="stroke">
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {nodes.map((n) => (
          <div key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(n.x / width) * 100}%`, top: `${(n.y / height) * 100}%` }}>
            <NodeBox Icon={n.Icon} label={n.label} sublabel={n.sublabel} status={n.status ?? 'idle'} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Seta de fluxo com chevrons que "marcham" na direção quando ativa.
 * Deixa explícito o vai-e-vem entre dois nós.
 */
export function FlowArrow({
  active = false,
  vertical = false,
  reverse = false,
  label,
  className = '',
}: {
  active?: boolean;
  vertical?: boolean;
  /** aponta para trás (←/↑) */
  reverse?: boolean;
  label?: ReactNode;
  className?: string;
}) {
  const Chevron = vertical ? ChevronDown : ChevronRight;
  const rot = reverse ? (vertical ? 'rotate-180' : 'rotate-180') : '';
  return (
    <div className={`flex ${vertical ? 'flex-col' : 'flex-row'} items-center justify-center gap-1 ${className}`}>
      {label && (
        <span className="whitespace-nowrap rounded-md bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
          {label}
        </span>
      )}
      <div className={`flex ${vertical ? 'flex-col' : 'flex-row'} items-center ${vertical ? '-space-y-1.5' : '-space-x-1.5'}`}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className={rot}
            animate={active ? { opacity: [0.15, 1, 0.15] } : { opacity: 0.25 }}
            transition={active ? { duration: 0.9, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' } : { duration: 0.2 }}
            style={{ color: active ? 'var(--accent)' : 'rgb(100 116 139)' }}
          >
            <Chevron className="h-4 w-4" strokeWidth={2.5} />
          </motion.span>
        ))}
      </div>
    </div>
  );
}

/** Uma "raia" (lifeline) do diagrama de sequência estilo RFC. */
export interface SeqLifeline {
  id: string;
  label: string;
  Icon?: LucideIcon;
}

/** Uma troca de mensagem entre duas raias do diagrama de sequência. */
export interface SeqEvent {
  from: string;
  to: string;
  label: string;
  color?: string;
  /** Renderiza como um marcador "⋮ texto ⋮" central em vez de uma seta (ex.: "outras requisições"). */
  ellipsis?: boolean;
}

/**
 * Diagrama de sequência estilo RFC: raias verticais (lifelines) + setas horizontais
 * numeradas entre elas, reveladas progressivamente. Reutilizável para qualquer fluxo
 * de requisição/resposta entre 2+ participantes (handshakes, OAuth, SSO, sagas...).
 */
export function SeqDiagram({
  lifelines,
  events,
  revealed,
}: {
  lifelines: SeqLifeline[];
  events: SeqEvent[];
  revealed: number;
}) {
  const n = lifelines.length;
  const xOf = (id: string) => {
    const i = lifelines.findIndex((l) => l.id === id);
    return ((i + 0.5) / n) * 100;
  };
  return (
    <div>
      <div className="mb-2 flex">
        {lifelines.map((l) => (
          <div key={l.id} className="flex flex-1 flex-col items-center gap-1">
            {l.Icon && <l.Icon className="h-5 w-5 text-slate-700" />}
            <p className="text-xs font-semibold text-slate-700">{l.label}</p>
          </div>
        ))}
      </div>
      <div className="relative rounded-lg border border-slate-200 bg-white px-4 py-6">
        {lifelines.map((l) => (
          <div key={l.id} className="pointer-events-none absolute inset-y-6 w-px border-l border-dashed border-slate-300" style={{ left: `${xOf(l.id)}%` }} />
        ))}
        <div className="relative space-y-7">
          {events.map((e, i) => {
            const isDone = i < revealed;
            if (e.ellipsis) {
              return (
                <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: isDone ? 1 : 0.15 }}
                  className="text-center text-[11px] tracking-widest text-slate-500">
                  ⋮ {e.label} ⋮
                </motion.p>
              );
            }
            const x1 = xOf(e.from);
            const x2 = xOf(e.to);
            const left = Math.min(x1, x2);
            const width = Math.abs(x2 - x1) || 2;
            const dir = x2 >= x1 ? 'right' : 'left';
            const color = e.color ?? 'var(--accent)';
            return (
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: isDone ? 1 : 0.15 }} className="relative h-3">
                <p className="absolute -top-[18px] -translate-x-1/2 whitespace-nowrap rounded bg-white px-2 text-[11px] font-medium text-slate-700"
                  style={{ left: `${(x1 + x2) / 2}%` }}>
                  {i + 1}. {e.label}
                </p>
                <div className="absolute top-1/2 h-0.5 -translate-y-1/2" style={{ left: `${left}%`, width: `${width}%`, background: isDone ? color : '#E2E8F0' }}>
                  {dir === 'right' && (
                    <span className="absolute -right-[1px] -top-[3px] h-2 w-2 rotate-45 border-t-2 border-r-2" style={{ borderColor: isDone ? color : '#CBD5E1' }} />
                  )}
                  {dir === 'left' && (
                    <span className="absolute -left-[1px] -top-[3px] h-2 w-2 rotate-45 border-b-2 border-l-2" style={{ borderColor: isDone ? color : '#CBD5E1' }} />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
