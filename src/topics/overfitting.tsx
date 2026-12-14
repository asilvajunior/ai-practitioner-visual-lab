import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Spline } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { KeyDifferences } from '../components/InfoBlocks';
import { ExamTip } from '../components/demo';

/* Dados: curva suave + ruído fixo (determinístico, para a demo ser sempre igual). */
const f = (x: number) => Math.sin(Math.PI * x) * 0.8 + 0.3 * x;
const NOISE_TR = [0.12, -0.15, 0.08, -0.1, 0.17, -0.06, 0.1, -0.18, 0.05, 0.14, -0.12, 0.09];
const NOISE_TE = [-0.08, 0.11, -0.13, 0.06, -0.1, 0.12, -0.05, 0.09];
const TRAIN = NOISE_TR.map((n, i) => { const x = -1 + (2 * i) / (NOISE_TR.length - 1); return { x, y: f(x) + n }; });
const TEST = NOISE_TE.map((n, i) => { const x = -0.93 + (1.86 * i) / (NOISE_TE.length - 1); return { x, y: f(x) + n }; });

/** Mínimos quadrados polinomial (eliminação de Gauss com pequeno ridge para estabilidade). */
function polyfit(pts: { x: number; y: number }[], deg: number) {
  const n = deg + 1;
  const A = Array.from({ length: n }, () => Array(n + 1).fill(0));
  pts.forEach(({ x, y }) => {
    const p = Array.from({ length: n }, (_, k) => x ** k);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i][j] += p[i] * p[j];
      A[i][n] += p[i] * y;
    }
  });
  for (let i = 0; i < n; i++) A[i][i] += 1e-9;
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = A[r][c] / A[c][c];
      for (let j = c; j <= n; j++) A[r][j] -= k * A[c][j];
    }
  }
  return A.map((row, i) => row[n] / row[i]);
}
const evalP = (w: number[], x: number) => w.reduce((a, c, k) => a + c * x ** k, 0);
const mse = (w: number[], pts: { x: number; y: number }[]) => pts.reduce((a, p) => a + (evalP(w, p.x) - p.y) ** 2, 0) / pts.length;

const W = 100, H = 60;
const sx = (x: number) => ((x + 1) / 2) * W;
const sy = (y: number) => H / 2 - y * 18;

function Curva() {
  const [deg, setDeg] = useState(3);
  const all = useMemo(() => Array.from({ length: 11 }, (_, d) => {
    const w = polyfit(TRAIN, d + 1);
    return { d: d + 1, tr: mse(w, TRAIN), te: mse(w, TEST) };
  }), []);
  const w = useMemo(() => polyfit(TRAIN, deg), [deg]);
  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = -1 + (2 * i) / 200;
      const y = Math.max(-1.6, Math.min(1.6, evalP(w, x)));
      pts.push(`${sx(x).toFixed(2)},${sy(y).toFixed(2)}`);
    }
    return 'M' + pts.join(' L');
  }, [w]);
  const cur = all[deg - 1];
  const verdict = deg <= 2 ? 'under' : deg >= 8 ? 'over' : deg <= 6 ? 'ok' : 'meh';
  const maxE = Math.max(...all.map((a) => Math.min(a.te, 0.25)));
  const ex = (d: number) => ((d - 1) / 10) * 100;
  const ey = (e: number) => 40 - (Math.min(e, 0.25) / maxE) * 34;

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Pontos azuis treinam o modelo; laranja são dados NOVOS (teste). Aumente a complexidade e observe os dois erros.">
          Complexidade do modelo × erro
        </SectionTitle>
        <label className="mb-4 block text-sm">
          <span className="mb-1 flex justify-between font-medium text-slate-700">
            <span>Complexidade (grau do polinômio)</span><b className="accent-text">{deg}</b>
          </span>
          <input type="range" min={1} max={11} value={deg} onChange={(e) => setDeg(+e.target.value)} className="range" />
          <span className="flex justify-between text-[11px] text-slate-500"><span>simples demais</span><span>complexo demais</span></span>
        </label>
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Stage className="!p-3">
            <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} className="w-full">
              <rect x={0} y={0} width={W} height={H} fill="white" stroke="#E2E8F0" strokeWidth={0.3} />
              <motion.path d={path} fill="none" stroke="var(--accent)" strokeWidth={0.8} animate={{ d: path }} transition={{ duration: 0.35 }} />
              {TRAIN.map((p, i) => <circle key={'a' + i} cx={sx(p.x)} cy={sy(p.y)} r={1.2} fill="#2563EB" />)}
              {TEST.map((p, i) => <rect key={'b' + i} x={sx(p.x) - 1.1} y={sy(p.y) - 1.1} width={2.2} height={2.2} fill="#F59E0B" />)}
            </svg>
            <div className="mt-2 flex gap-4 text-xs text-slate-600">
              <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-blue-600" />treino</span>
              <span><span className="mr-1 inline-block h-2.5 w-2.5 bg-amber-500" />teste (dados novos)</span>
            </div>
          </Stage>
          <div className="space-y-4">
            <Stage className="!p-3">
              <p className="mb-1 text-xs font-semibold text-slate-500">Erro por complexidade</p>
              <svg viewBox="-4 -2 108 48" className="w-full">
                <polyline points={all.map((a) => `${ex(a.d)},${ey(a.tr)}`).join(' ')} fill="none" stroke="#2563EB" strokeWidth={0.8} />
                <polyline points={all.map((a) => `${ex(a.d)},${ey(a.te)}`).join(' ')} fill="none" stroke="#F59E0B" strokeWidth={0.8} />
                <line x1={ex(deg)} x2={ex(deg)} y1={2} y2={42} stroke="var(--accent)" strokeWidth={0.5} strokeDasharray="1.5 1" />
                <text x={2} y={46} fontSize={3} fill="#64748B">simples</text>
                <text x={98} y={46} fontSize={3} fill="#64748B" textAnchor="end">complexo</text>
              </svg>
              <div className="mt-1 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg bg-blue-50 p-2"><p className="text-[11px] text-blue-700">erro treino</p><p className="font-mono font-bold text-blue-800">{cur.tr.toFixed(3)}</p></div>
                <div className="rounded-lg bg-amber-50 p-2"><p className="text-[11px] text-amber-700">erro teste</p><p className="font-mono font-bold text-amber-800">{cur.te.toFixed(3)}</p></div>
              </div>
            </Stage>
            <motion.div key={verdict} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl border-2 p-3 text-sm ${verdict === 'ok' ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : verdict === 'meh' ? 'border-slate-300 bg-white text-slate-700' : 'border-rose-400 bg-rose-50 text-rose-800'}`}>
              {verdict === 'under' && <><b>Underfitting (viés alto):</b> o modelo é simples demais para a curva. Erra no treino E no teste.</>}
              {verdict === 'ok' && <><b>Bom ajuste:</b> captura o padrão sem decorar o ruído. Erro de teste baixo.</>}
              {verdict === 'meh' && <>Começando a passar do ponto: o erro de teste já subiu.</>}
              {verdict === 'over' && <><b>Overfitting (variância alta):</b> a curva passa por quase todos os pontos de treino, mas erra nos dados novos.</>}
            </motion.div>
          </div>
        </div>
      </Panel>
      <KeyDifferences
        labelA="Underfitting (viés alto)"
        labelB="Overfitting (variância alta)"
        rows={[
          { aspect: 'Treino', a: 'Erro alto', b: 'Erro muito baixo' },
          { aspect: 'Teste / produção', a: 'Erro alto', b: 'Erro alto' },
          { aspect: 'Causa', a: 'Modelo simples demais, poucas features', b: 'Modelo complexo demais, poucos dados, treino longo demais' },
          { aspect: 'Como corrigir', a: 'Modelo mais complexo, mais features, treinar mais', b: 'Mais dados, regularização, early stopping, modelo mais simples' },
        ]}
      />
      <ExamTip>
        "ótimo no treino, ruim com dados novos" → <b>overfitting</b>. "ruim nos dois" → <b>underfitting</b>. O guia cobra
        esses conceitos como <b>viés e variância</b> (Domínio 4).
      </ExamTip>
    </div>
  );
}

/* ===================== Alvo: viés × variância ===================== */
const SHOTS = {
  'Viés baixo · variância baixa': [[0, 0], [3, -2], [-2, 3], [2, 2], [-3, -1], [1, -3]],
  'Viés baixo · variância alta': [[0, 18], [-17, 4], [14, -12], [6, 14], [-10, -15], [18, 6]],
  'Viés alto · variância baixa': [[20, -18], [23, -20], [18, -15], [22, -14], [19, -21], [24, -17]],
  'Viés alto · variância alta': [[24, -4], [8, -26], [30, -22], [12, -10], [28, -30], [18, -16]],
} as const;

function Alvo() {
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="O centro é a resposta certa; cada ponto é uma previsão do modelo.">Viés × variância no alvo</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(SHOTS).map(([name, pts], k) => (
            <div key={name} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
              <svg viewBox="-42 -42 84 84" className="mx-auto w-full max-w-[200px]">
                {[38, 28, 18, 8].map((r, i) => <circle key={r} r={r} fill={i % 2 ? '#FEE2E2' : 'white'} stroke="#FCA5A5" strokeWidth={0.6} />)}
                {pts.map(([x, y], i) => (
                  <motion.circle key={i} cx={x} cy={y} r={2.6} fill="#1E293B" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: k * 0.2 + i * 0.08 }} />
                ))}
              </svg>
              <p className="mt-2 text-sm font-semibold text-ink">{name}</p>
            </div>
          ))}
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700"><b className="text-ink">Viés:</b> erro sistemático, o modelo erra sempre para o mesmo lado (simplifica demais). Ligado a underfitting.</div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700"><b className="text-ink">Variância:</b> previsões espalhadas, o modelo muda muito com pequenas mudanças nos dados. Ligado a overfitting.</div>
      </div>
    </div>
  );
}

export const overfitting: Topic = {
  id: 'overfitting',
  title: 'Overfitting, Underfitting e Viés × Variância',
  subtitle: 'Quando o modelo decora em vez de aprender',
  description: 'Aumente a complexidade de um modelo e veja o erro de treino cair enquanto o erro com dados novos sobe.',
  Icon: Spline,
  aws: 'model',
  module: 'Módulos 2 e 8',
  accent: '#D97706',
  category: 'Fundamentos de Machine Learning',
  tabs: [
    { id: 'curva', label: 'Complexidade × erro', Component: Curva },
    { id: 'alvo', label: 'Viés × variância', Component: Alvo },
  ],
};
