import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle, Callout } from '../components/ui';
import { KeyDifferences } from '../components/InfoBlocks';
import { ExamTip } from '../components/demo';

/** Valores verificados na página de preços do Bedrock / Price List (ver FONTES_MOD05 e FONTES_MOD10). */
const MODELS = [
  { id: 'micro', name: 'Nova Micro', inp: 0.035, out: 0.14 },
  { id: 'lite', name: 'Nova Lite', inp: 0.06, out: 0.24 },
  { id: 'pro', name: 'Nova Pro', inp: 0.8, out: 3.2 },
];
const PT_HOUR_NO_COMMIT = 60.5; // US$/hora por model unit, Nova, sem compromisso
const HOURS = 730;

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: v < 10 ? 2 : 0 });

function Calculadora() {
  const [model, setModel] = useState('lite');
  const [reqs, setReqs] = useState(300000);
  const [inTok, setInTok] = useState(1500);
  const [outTok, setOutTok] = useState(300);
  const m = MODELS.find((x) => x.id === model)!;
  const std = (reqs * (inTok * m.inp + outTok * m.out)) / 1_000_000;
  const opts = [
    { k: 'Standard (on-demand)', v: std, note: 'paga por token, sem compromisso', c: '#2563EB' },
    { k: 'Flex', v: std * 0.5, note: '50% menos; aceita mais latência', c: '#059669' },
    { k: 'Batch', v: std * 0.5, note: '50% menos; processamento assíncrono em lote', c: '#059669' },
    { k: 'Priority', v: std * 1.75, note: '75% a mais; prioridade para latência crítica', c: '#D97706' },
  ];
  const pt = PT_HOUR_NO_COMMIT * HOURS;
  const ratio = pt / Math.max(std, 0.01);
  const max = Math.max(...opts.map((o) => o.v));
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Mesmo volume de tokens, opções de compra diferentes no Amazon Bedrock.">Calculadora de custo mensal</SectionTitle>
        <div className="grid gap-5 md:grid-cols-4">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Modelo</span>
            <select value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2">
              {MODELS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
          {([['Chamadas/mês', reqs, setReqs, 10000, 5000000, 10000], ['Tokens de entrada', inTok, setInTok, 100, 10000, 100], ['Tokens de saída', outTok, setOutTok, 50, 4000, 50]] as const).map(([l, v, set, mn, mx, st]) => (
            <label key={l} className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">{l}: <b className="accent-text">{v.toLocaleString('pt-BR')}</b></span>
              <input type="range" min={mn} max={mx} step={st} value={v} onChange={(e) => (set as (n: number) => void)(+e.target.value)} className="range" />
            </label>
          ))}
        </div>
        <Stage className="mt-5">
          <div className="space-y-3">
            {opts.map((o) => (
              <div key={o.k} className="grid grid-cols-[200px_1fr_110px] items-center gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{o.k}</p>
                  <p className="text-[11px] leading-tight text-slate-500">{o.note}</p>
                </div>
                <div className="h-7 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
                  <motion.div className="h-full rounded-lg" style={{ background: o.c }} animate={{ width: `${(o.v / max) * 100}%` }} transition={{ duration: 0.4 }} />
                </div>
                <p className="text-right font-mono text-sm font-bold text-ink">{fmt(o.v)}</p>
              </div>
            ))}
          </div>
          <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 p-4 ${ratio > 1 ? 'border-violet-300 bg-violet-50' : 'border-emerald-400 bg-emerald-50'}`}>
            <div>
              <p className="text-sm font-semibold text-ink">Provisioned Throughput · 1 unidade de modelo, sem compromisso</p>
              <p className="text-[11px] text-slate-500">US$ 60,50/h × 730 h, preço fixo com capacidade reservada (compare só o preço: 1 unidade pode não dar conta do volume)</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-lg font-bold text-ink">{fmt(pt)}/mês</p>
              <p className={`text-xs font-bold ${ratio > 1 ? 'text-violet-700' : 'text-emerald-700'}`}>
                {ratio > 1 ? `${ratio.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}× o Standard neste volume: não compensa` : 'mais barato que o Standard neste volume'}
              </p>
            </div>
          </div>
        </Stage>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Callout tone="tip" title="Quando o Provisioned Throughput compensa?">
            Só com volume <b>alto e constante</b>, ou quando é obrigatório (ex.: alguns modelos customizados). Com pouco volume,
            on-demand é muito mais barato. Com compromisso de 1 ou 6 meses o preço por hora cai.
          </Callout>
          <Callout tone="info" title="Prompt caching">
            Se toda chamada repete o mesmo prefixo longo (instruções, catálogo), o cache cobra menos pela leitura desse trecho
            e reduz a latência. Só no on-demand; o desconto depende do modelo (veja a página de preços).
          </Callout>
        </div>
      </Panel>
      <KeyDifferences
        labelA="Reduz custo"
        labelB="Aumenta custo"
        rows={[
          { aspect: 'Modelo', a: 'Menor que atende à qualidade', b: 'O maior "por garantia"' },
          { aspect: 'Tokens', a: 'Prompt enxuto, max tokens, RAG só com trechos relevantes', b: 'Mandar documentos inteiros no prompt' },
          { aspect: 'Compra', a: 'Batch/Flex para o que não é urgente; prompt caching', b: 'Priority ou PT sem necessidade' },
          { aspect: 'Visibilidade', a: 'Tags + AWS Budgets + Cost Explorer', b: 'Descobrir na fatura' },
        ]}
      />
      <ExamTip>
        "pagar só pelo uso, começar rápido" → <b>on-demand</b>. "volume alto e constante, capacidade garantida" →
        <b> Provisioned Throughput</b>. "não urgente, mais barato" → <b>batch</b> (50% menos). "alerta quando o gasto passar de X"
        → <b>AWS Budgets</b>.
      </ExamTip>
      <p className="text-xs text-slate-500">Preços on-demand em US$ por 1 milhão de tokens, conferidos para o curso; confira a página oficial antes de gravar.</p>
    </div>
  );
}

export const custos: Topic = {
  id: 'custos',
  title: 'Custos de IA Generativa',
  subtitle: 'On-demand, Flex, batch, Priority e Provisioned Throughput',
  description: 'Mexa no volume e no tamanho dos prompts e compare quanto custa cada forma de compra no Bedrock.',
  Icon: Calculator,
  aws: 'cost-explorer',
  module: 'Módulo 10',
  accent: '#2563EB',
  category: 'Arquitetura e Custos',
  tabs: [{ id: 'calculadora', label: 'Calculadora', Component: Calculadora }],
};
