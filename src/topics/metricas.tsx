import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Target } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle, Callout } from '../components/ui';
import { KeyDifferences } from '../components/InfoBlocks';
import { ExamTip } from '../components/demo';

/** 40 transações com o "score de fraude" que o modelo deu (0–1) e o rótulo real. */
const TX: { s: number; fraud: boolean }[] = [
  0.03, 0.05, 0.07, 0.09, 0.11, 0.12, 0.14, 0.16, 0.18, 0.2, 0.22, 0.24, 0.26, 0.28, 0.31, 0.33, 0.35, 0.38, 0.41, 0.44,
  0.47, 0.5, 0.53, 0.57, 0.61, 0.66, 0.72, 0.78,
].map((s) => ({ s, fraud: false }))
  .concat([0.36, 0.48, 0.55, 0.6, 0.64, 0.69, 0.74, 0.8, 0.85, 0.9, 0.94, 0.97].map((s) => ({ s, fraud: true })));

function pct(n: number) {
  return Number.isFinite(n) ? `${(n * 100).toFixed(0)}%` : '—';
}

function Matriz() {
  const [th, setTh] = useState(0.5);
  const m = useMemo(() => {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    TX.forEach((t) => {
      const pred = t.s >= th;
      if (pred && t.fraud) tp++; else if (pred && !t.fraud) fp++; else if (!pred && t.fraud) fn++; else tn++;
    });
    const precision = tp / (tp + fp);
    const recall = tp / (tp + fn);
    const f1 = (2 * precision * recall) / (precision + recall);
    const acc = (tp + tn) / TX.length;
    return { tp, fp, fn, tn, precision, recall, f1, acc };
  }, [th]);

  const cell = (label: string, v: number, sub: string, cls: string) => (
    <motion.div key={label + v} initial={{ scale: 0.95 }} animate={{ scale: 1 }} className={`rounded-xl border-2 p-3 text-center ${cls}`}>
      <p className="text-3xl font-extrabold">{v}</p>
      <p className="text-xs font-bold">{label}</p>
      <p className="text-[11px] opacity-80">{sub}</p>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Modelo de fraude dá um score de 0 a 1 para cada transação. Acima do limiar = 'fraude'. Arraste o limiar.">
          Matriz de confusão e o limiar de decisão
        </SectionTitle>
        <Stage>
          <div className="relative mb-2 h-20 rounded-xl border border-slate-200 bg-white">
            <div className="absolute inset-y-0 rounded-r-xl bg-rose-50" style={{ left: `${th * 100}%`, right: 0 }} />
            {TX.map((t, i) => (
              <motion.div key={i} className="absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white shadow"
                style={{ left: `${t.s * 100}%`, top: t.fraud ? '18%' : '58%', background: t.fraud ? '#DC2626' : '#059669' }} />
            ))}
            <div className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${th * 100}%` }}>
              <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[11px] font-bold text-white">limiar {th.toFixed(2)}</span>
            </div>
          </div>
          <div className="mb-1 flex justify-between text-[11px] text-slate-500">
            <span>score 0 · "parece legítima"</span>
            <span className="flex gap-3"><span className="text-rose-600">● fraude real</span><span className="text-emerald-600">● legítima real</span></span>
            <span>score 1 · "parece fraude"</span>
          </div>
          <input type="range" min={0.05} max={0.95} step={0.01} value={th} onChange={(e) => setTh(+e.target.value)} className="range" />

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-1 grid grid-cols-[90px_1fr_1fr] gap-2 text-center text-[11px] font-semibold text-slate-500">
                <span /><span>Previu FRAUDE</span><span>Previu LEGÍTIMA</span>
              </div>
              <div className="grid grid-cols-[90px_1fr_1fr] items-center gap-2">
                <span className="text-right text-[11px] font-semibold text-slate-500">Era FRAUDE</span>
                {cell('TP', m.tp, 'fraude pega', 'border-emerald-400 bg-emerald-50 text-emerald-800')}
                {cell('FN', m.fn, 'fraude que passou', 'border-rose-400 bg-rose-50 text-rose-800')}
                <span className="text-right text-[11px] font-semibold text-slate-500">Era LEGÍTIMA</span>
                {cell('FP', m.fp, 'cliente bloqueado à toa', 'border-amber-400 bg-amber-50 text-amber-800')}
                {cell('TN', m.tn, 'legítima liberada', 'border-slate-300 bg-white text-slate-700')}
              </div>
            </div>
            <div className="space-y-3">
              {[
                ['Precision', m.precision, 'TP / (TP + FP) — dos que eu marquei como fraude, quantos eram?', '#D97706'],
                ['Recall', m.recall, 'TP / (TP + FN) — das fraudes reais, quantas eu peguei?', '#DC2626'],
                ['F1', m.f1, 'equilíbrio entre precision e recall', '#7C3AED'],
                ['Acurácia', m.acc, '(TP + TN) / total', '#475569'],
              ].map(([n, v, f, c]) => (
                <div key={n as string}>
                  <div className="mb-1 flex justify-between text-sm"><b className="text-ink">{n}</b><b style={{ color: c as string }}>{pct(v as number)}</b></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div className="h-full rounded-full" style={{ background: c as string }} animate={{ width: `${Number.isFinite(v as number) ? (v as number) * 100 : 0}%` }} />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">{f}</p>
                </div>
              ))}
            </div>
          </div>
        </Stage>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Callout tone="danger" title="Limiar baixo → recall alto">Pega quase toda fraude, mas bloqueia muitos clientes legítimos (FP sobe).</Callout>
          <Callout tone="warn" title="Limiar alto → precision alta">Quase todo alerta é fraude mesmo, mas muitas fraudes passam (FN sobe).</Callout>
        </div>
      </Panel>
      <ExamTip>
        "perder um caso positivo é caro" (fraude, câncer) → priorize <b>recall</b>. "alarme falso é caro" (bloquear cliente,
        spam que apaga e-mail bom) → priorize <b>precision</b>. Equilíbrio → <b>F1</b>.
      </ExamTip>
    </div>
  );
}

/* ===================== Armadilha da acurácia ===================== */
function Armadilha() {
  const total = 1000, fraud = 10;
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="1.000 transações, só 10 são fraude. Um 'modelo' preguiçoso diz LEGÍTIMA para todas.">A armadilha da acurácia em dados desbalanceados</SectionTitle>
        <Stage>
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <div className="grid grid-cols-[repeat(40,minmax(0,1fr))] gap-[3px]">
              {Array.from({ length: total }).map((_, i) => {
                const isF = i % 100 === 37;
                return (
                  <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (i % 40) * 0.01 }}
                    className={`aspect-square rounded-[2px] ${isF ? 'bg-rose-600 ring-2 ring-rose-300' : 'bg-emerald-200'}`} title={isF ? 'fraude (não detectada)' : 'legítima'} />
                );
              })}
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center">
                <p className="text-xs font-semibold text-emerald-800">Acurácia</p>
                <p className="text-4xl font-extrabold text-emerald-700">{((total - fraud) / total * 100).toFixed(0)}%</p>
                <p className="text-xs text-emerald-800">parece ótimo…</p>
              </div>
              <div className="rounded-xl border-2 border-rose-500 bg-rose-50 p-4 text-center">
                <p className="text-xs font-semibold text-rose-800">Recall de fraude</p>
                <p className="text-4xl font-extrabold text-rose-700">0%</p>
                <p className="text-xs text-rose-800">nenhuma das {fraud} fraudes foi pega</p>
              </div>
            </div>
          </div>
        </Stage>
      </Panel>
      <KeyDifferences
        labelA="Use"
        labelB="Cuidado com"
        rows={[
          { aspect: 'Classes desbalanceadas', a: 'Recall, precision, F1, AUC', b: 'Acurácia sozinha' },
          { aspect: 'Regressão', a: 'MAE, RMSE, R²', b: 'Métricas de classificação' },
          { aspect: 'Valor de negócio', a: 'ROI, custo por transação, receita', b: 'Só métrica técnica' },
        ]}
      />
    </div>
  );
}

export const metricas: Topic = {
  id: 'metricas',
  title: 'Métricas de Modelos',
  subtitle: 'Matriz de confusão, precision, recall, F1 e acurácia',
  description: 'Arraste o limiar de um modelo de fraude e veja precision e recall brigando, e por que 99% de acurácia pode ser ruim.',
  Icon: Target,
  aws: 'checklist',
  module: 'Módulos 2 e 4',
  accent: '#DC2626',
  category: 'Fundamentos de Machine Learning',
  tabs: [
    { id: 'matriz', label: 'Matriz de confusão', Component: Matriz },
    { id: 'armadilha', label: 'Armadilha da acurácia', Component: Armadilha },
  ],
};
