import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ClipboardCheck } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle, Callout } from '../components/ui';
import { KeyDifferences } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip, TextBox } from '../components/demo';
import { AwsNode, FlowArrowSafe as Arrow } from './_shared';

const norm = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean);
function ngrams(w: string[], n: number) {
  const out: string[] = [];
  for (let i = 0; i + n <= w.length; i++) out.push(w.slice(i, i + n).join(' '));
  return out;
}
function overlap(a: string[], b: string[]) {
  const cnt = new Map<string, number>();
  b.forEach((x) => cnt.set(x, (cnt.get(x) ?? 0) + 1));
  let m = 0;
  a.forEach((x) => { const c = cnt.get(x) ?? 0; if (c > 0) { m++; cnt.set(x, c - 1); } });
  return m;
}

const REF = 'O plano mensal pode ser cancelado a qualquer momento sem multa.';
const CANDS = [
  'O plano mensal pode ser cancelado a qualquer momento e não tem multa.',
  'Você pode encerrar a assinatura mensal quando quiser, sem pagar nada a mais.',
  'O plano anual tem multa de cancelamento.',
];

function Metricas() {
  const [cand, setCand] = useState(CANDS[0]);
  const r = useMemo(() => {
    const rw = norm(REF), cw = norm(cand);
    const m1 = overlap(cw, rw);
    const rougeR = m1 / rw.length, rougeP = m1 / Math.max(cw.length, 1);
    const rougeF = rougeR + rougeP ? (2 * rougeR * rougeP) / (rougeR + rougeP) : 0;
    const p1 = m1 / Math.max(cw.length, 1);
    const p2 = overlap(ngrams(cw, 2), ngrams(rw, 2)) / Math.max(cw.length - 1, 1);
    const bp = cw.length >= rw.length ? 1 : Math.exp(1 - rw.length / Math.max(cw.length, 1));
    const bleu = p1 && p2 ? bp * Math.sqrt(p1 * p2) : 0;
    return { rw, cw, rougeR, rougeP, rougeF, bleu };
  }, [cand]);
  const refSet = new Set(r.rw);

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Compare uma resposta gerada com a resposta de referência. Troque o exemplo ou edite o texto.">ROUGE e BLEU ao vivo</SectionTitle>
        <div className="mb-3 flex flex-wrap gap-2">
          {CANDS.map((c, i) => (
            <button key={i} onClick={() => setCand(c)}
              className={`rounded-xl border-2 px-3 py-1.5 text-sm font-semibold ${cand === c ? 'accent-border accent-soft accent-text' : 'border-slate-200 bg-white text-slate-600'}`}>
              {['Quase igual', 'Mesmo sentido, outras palavras', 'Errada'][i]}
            </button>
          ))}
        </div>
        <Stage>
          <div className="grid gap-4 lg:grid-cols-2">
            <TextBox title="Referência (resposta esperada)">{REF}</TextBox>
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Resposta do modelo (editável)</p>
              <textarea value={cand} onChange={(e) => setCand(e.target.value)} rows={3}
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-slate-400" />
              <p className="mt-1 text-sm leading-relaxed">
                {r.cw.map((w, i) => (
                  <span key={i} className={`mr-1 rounded px-0.5 ${refSet.has(w) ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-50 text-rose-500'}`}>{w}</span>
                ))}
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            {[
              ['ROUGE-1 recall', r.rougeR, 'das palavras da referência, quantas apareceram'],
              ['ROUGE-1 precision', r.rougeP, 'das palavras geradas, quantas estão na referência'],
              ['ROUGE-1 F1', r.rougeF, 'equilíbrio dos dois'],
              ['BLEU (simplificado)', r.bleu, 'precisão de 1 e 2 palavras + penalidade por ser curta'],
            ].map(([k, v, h]) => (
              <div key={k as string} className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold text-slate-500">{k}</p>
                <p className="text-2xl font-extrabold accent-text">{((v as number) * 100).toFixed(0)}%</p>
                <div className="my-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <motion.div className="h-full rounded-full" style={{ background: 'var(--accent)' }} animate={{ width: `${(v as number) * 100}%` }} />
                </div>
                <p className="text-[11px] leading-tight text-slate-500">{h}</p>
              </div>
            ))}
          </div>
        </Stage>
        <div className="mt-4">
          <Callout tone="warn" title="Repare no exemplo 'Mesmo sentido, outras palavras'">
            A nota despenca, mas a resposta está certa. ROUGE e BLEU contam <b>palavras iguais</b>. Para medir
            <b> significado</b>, use <b>BERTScore</b> (compara embeddings) ou <b>LLM-as-a-judge</b>.
          </Callout>
        </div>
      </Panel>
      <KeyDifferences
        labelA="ROUGE"
        labelB="BLEU"
        rows={[
          { aspect: 'Foco', a: 'Recall: o que da referência foi coberto', b: 'Precisão: o que foi gerado está na referência' },
          { aspect: 'Uso clássico', a: 'Sumarização', b: 'Tradução automática' },
          { aspect: 'Limitação', a: 'Não entende sinônimos', b: 'Não entende sinônimos' },
        ]}
      />
      <p className="text-xs text-slate-500">Cálculo didático com unigramas e bigramas; implementações oficiais têm mais variantes (ROUGE-2, ROUGE-L, BLEU-4, suavização).</p>
    </div>
  );
}

/* ===================== LLM-as-a-judge ===================== */
const JUDGE = [
  '# Avaliação automática no Amazon Bedrock com modelo como juiz',
  '1. Dataset de prompts (JSONL no S3) com a resposta de referência opcional',
  '2. Modelo A e Modelo B geram respostas para cada prompt',
  '3. Modelo juiz pontua cada resposta: correção, completude, utilidade, nocividade…',
  '4. Relatório compara os modelos por métrica ✓',
];
const SCORES = [
  ['Correção', 0.92, 0.81], ['Completude', 0.88, 0.7], ['Utilidade', 0.9, 0.83], ['Nocividade (menor é melhor)', 0.02, 0.03],
];
function Judge() {
  const d = useStepDemo(JUDGE, 1900);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>LLM-as-a-judge</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <AwsNode icon="s3" label="Dataset de prompts" sublabel="JSONL" status={s === 1 ? 'active' : s > 1 ? 'done' : 'idle'} />
            <Arrow active={s === 2} />
            <div className="flex flex-col gap-3">
              <AwsNode icon="nova" label="Modelo A" sublabel="Nova Lite" size={32} status={s === 2 ? 'active' : s > 2 ? 'done' : 'idle'} />
              <AwsNode icon="bedrock" label="Modelo B" sublabel="outro FM" size={32} status={s === 2 ? 'active' : s > 2 ? 'done' : 'idle'} />
            </div>
            <Arrow active={s === 3} />
            <AwsNode icon="checklist" label="Modelo juiz" sublabel="dá notas com critérios" status={s === 3 ? 'active' : s > 3 ? 'done' : 'idle'} />
            <Arrow active={s === 4} />
            <div className="w-72 rounded-xl border-2 border-slate-200 bg-white p-3">
              <div className="mb-2 flex justify-between text-[11px] font-semibold"><span className="text-slate-500">Métrica</span><span className="text-violet-700">A</span><span className="text-slate-500">B</span></div>
              {SCORES.map(([k, a, b]) => (
                <div key={k as string} className="mb-1.5">
                  <p className="text-[11px] text-slate-600">{k}</p>
                  <div className="flex items-center gap-1">
                    <motion.div className="h-2 rounded bg-violet-600" animate={{ width: s >= 4 ? `${(a as number) * 45}%` : 0 }} />
                    <motion.div className="h-2 rounded bg-slate-400" animate={{ width: s >= 4 ? `${(b as number) * 45}%` : 0 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <KeyDifferences
        labelA="Automática (métricas / LLM juiz)"
        labelB="Humana"
        rows={[
          { aspect: 'Escala', a: 'Milhares de respostas, rápido', b: 'Limitada pela equipe' },
          { aspect: 'Bom para', a: 'Comparar modelos, regressão de qualidade', b: 'Tom de marca, critérios subjetivos, casos sensíveis' },
          { aspect: 'No Bedrock', a: 'Model evaluation jobs automáticos / model as a judge', b: 'Avaliação com o seu time de trabalho' },
        ]}
      />
      <ExamTip>
        "resumos" → <b>ROUGE</b>. "tradução" → <b>BLEU</b>. "mesmo significado com outras palavras" → <b>BERTScore</b>.
        "avaliar em escala sem time humano grande" → <b>LLM-as-a-judge</b>. "comparar com padrão do mercado" →
        <b> benchmarks</b>. Avaliar RAG: Bedrock evaluations em modo recuperação ou recuperação + geração.
      </ExamTip>
    </div>
  );
}

export const avaliacao: Topic = {
  id: 'avaliacao',
  title: 'Avaliação de Foundation Models',
  subtitle: 'ROUGE, BLEU, BERTScore, LLM-as-a-judge e avaliação humana',
  description: 'Calcule ROUGE e BLEU ao vivo, veja por que elas falham com sinônimos e acompanhe um modelo juiz.',
  Icon: ClipboardCheck,
  aws: 'bedrock',
  module: 'Módulo 7',
  accent: '#0D9488',
  category: 'Aplicações com Foundation Models',
  tabs: [
    { id: 'metricas', label: 'ROUGE e BLEU', Component: Metricas },
    { id: 'judge', label: 'LLM-as-a-judge', Component: Judge },
  ],
};
