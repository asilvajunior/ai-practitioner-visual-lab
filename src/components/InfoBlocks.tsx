import type { ReactNode } from 'react';
import { Check, X, ArrowRight } from 'lucide-react';
import { Panel, SectionTitle } from './ui';

/** Bloco "Características" — lista de bullets com marcador colorido. */
export function Characteristics({
  title = 'Características',
  items,
}: {
  title?: string;
  items: ReactNode[];
}) {
  return (
    <Panel>
      <SectionTitle>{title}</SectionTitle>
      <ul className="space-y-2.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3 text-sm text-slate-700">
            <span
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: 'var(--accent)' }}
            />
            <span className="leading-relaxed">{it}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Bloco "Quando usar / Quando evitar" — duas colunas verde/vermelho. */
export function WhenToUse({
  use,
  avoid,
}: {
  use: ReactNode[];
  avoid: ReactNode[];
}) {
  return (
    <Panel>
      <SectionTitle>Quando usar</SectionTitle>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-600">
            ✓ Bom quando
          </p>
          <ul className="space-y-2">
            {use.map((it, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-rose-600">
            ✕ Evite quando
          </p>
          <ul className="space-y-2">
            {avoid.map((it, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

export interface DiffRow {
  aspect: string;
  a: ReactNode;
  b: ReactNode;
}

/** Bloco "Diferenças-chave" — tabela comparativa de 2 colunas. */
export function KeyDifferences({
  title = 'Diferenças-chave',
  labelA,
  labelB,
  rows,
}: {
  title?: string;
  labelA: string;
  labelB: string;
  rows: DiffRow[];
}) {
  return (
    <Panel>
      <SectionTitle>{title}</SectionTitle>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Aspecto</th>
              <th className="px-4 py-3 font-medium accent-text">{labelA}</th>
              <th className="px-4 py-3 font-medium text-slate-700">{labelB}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, i) => (
              <tr key={i} className="align-top">
                <td className="px-4 py-3 font-medium text-slate-800">{r.aspect}</td>
                <td className="px-4 py-3 text-slate-500">{r.a}</td>
                <td className="px-4 py-3 text-slate-500">{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/** Fluxo simples de etapas com setas (para "passo a passo"). */
export function StepFlow({ steps }: { steps: { label: string; desc?: string }[] }) {
  return (
    <div className="flex flex-wrap items-stretch gap-2">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-sm font-medium text-slate-800">{s.label}</p>
            {s.desc && <p className="text-xs text-slate-500">{s.desc}</p>}
          </div>
          {i < steps.length - 1 && <ArrowRight className="h-4 w-4 text-slate-400" />}
        </div>
      ))}
    </div>
  );
}
