import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { Characteristics, KeyDifferences } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip } from '../components/demo';

/* ===================== Supervisionado (classificação) ===================== */
// e-mails: x = nº de links, y = nº de palavras "promoção/grátis" (escala 0–100)
const MAILS = [
  { x: 12, y: 18, spam: false }, { x: 20, y: 10, spam: false }, { x: 28, y: 24, spam: false }, { x: 15, y: 34, spam: false },
  { x: 34, y: 14, spam: false }, { x: 24, y: 40, spam: false }, { x: 40, y: 30, spam: false }, { x: 8, y: 26, spam: false },
  { x: 70, y: 72, spam: true }, { x: 82, y: 60, spam: true }, { x: 60, y: 84, spam: true }, { x: 76, y: 88, spam: true },
  { x: 88, y: 78, spam: true }, { x: 64, y: 62, spam: true }, { x: 54, y: 74, spam: true }, { x: 90, y: 50, spam: true },
];
const NEW = [{ x: 30, y: 22 }, { x: 74, y: 80 }];
const SUP = [
  '# Dados ROTULADOS: cada e-mail já vem marcado como spam ou não spam',
  '1. Treino: o algoritmo procura uma fronteira que separe as duas classes',
  '2. Fronteira aprendida (o "modelo")',
  '3. Inferência: chega um e-mail NOVO sem rótulo',
  '4. O modelo classifica pelo lado da fronteira → não spam ✓',
  '5. Outro e-mail novo → spam ✓',
];

function Supervisionado() {
  const d = useStepDemo(SUP, 1700);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Supervisionado: aprender com exemplos rotulados</SectionTitle>
          {d.controls}
        </div>
        <Stage className="!p-3">
          <svg viewBox="-8 -4 116 112" className="mx-auto w-full max-w-[560px]">
            <line x1={0} y1={100} x2={100} y2={100} stroke="#94A3B8" strokeWidth={0.4} />
            <line x1={0} y1={0} x2={0} y2={100} stroke="#94A3B8" strokeWidth={0.4} />
            <text x={50} y={107} textAnchor="middle" fontSize={3.4} fill="#64748B">nº de links no e-mail →</text>
            <text x={-4} y={50} textAnchor="middle" fontSize={3.4} fill="#64748B" transform="rotate(-90 -4 50)">palavras "grátis/promoção" →</text>
            {s >= 1 && (
              <motion.line x1={10} y1={10} x2={100} y2={100} stroke="var(--accent)" strokeWidth={s >= 2 ? 0.9 : 0.5}
                strokeDasharray={s >= 2 ? undefined : '2 2'} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }}
                 />
            )}
            {s >= 2 && (
              <>
                <text x={78} y={40} fontSize={3.6} fontWeight={700} fill="#DC2626">zona SPAM</text>
                <text x={14} y={70} fontSize={3.6} fontWeight={700} fill="#059669">zona NÃO SPAM</text>
              </>
            )}
            {MAILS.map((m, i) => (
              <g key={i} transform={`translate(${m.x} ${100 - m.y})`}>
                {m.spam ? <rect x={-1.6} y={-1.6} width={3.2} height={3.2} fill="#DC2626" /> : <circle r={1.8} fill="#059669" />}
              </g>
            ))}
            {NEW.map((n, i) => {
              const show = s >= 3 + i;
              const decided = s >= 4 + i;
              const isSpam = i === 1;
              return show ? (
                <motion.g key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transform={`translate(${n.x} ${100 - n.y})`}>
                  <circle r={3} fill={decided ? (isSpam ? '#DC2626' : '#059669') : '#94A3B8'} stroke="#1E293B" strokeWidth={0.5} />
                  <text y={1.2} textAnchor="middle" fontSize={3} fontWeight={700} fill="white">?</text>
                  <text y={-4.5} textAnchor="middle" fontSize={3.2} fontWeight={700} fill="#1E293B">{decided ? (isSpam ? 'spam' : 'não spam') : 'novo'}</text>
                </motion.g>
              ) : null;
            })}
          </svg>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <KeyDifferences
        labelA="Classificação"
        labelB="Regressão"
        rows={[
          { aspect: 'Prevê', a: 'Uma categoria (spam / não spam, fraude / ok)', b: 'Um número contínuo (preço, demanda)' },
          { aspect: 'Exemplo de prova', a: '"classificar tickets em 5 categorias"', b: '"prever o preço de uma casa"' },
          { aspect: 'Métricas', a: 'Acurácia, precision, recall, F1, AUC', b: 'MAE, RMSE, R²' },
        ]}
      />
    </div>
  );
}

/* ===================== Não supervisionado (k-means) ===================== */
const PTS = [
  [14, 20], [20, 14], [22, 26], [10, 30], [26, 18], [18, 34],
  [70, 22], [78, 16], [84, 28], [72, 34], [88, 20], [80, 38],
  [44, 76], [50, 86], [58, 78], [40, 88], [54, 70], [62, 90],
];
const COLORS = ['#2563EB', '#D97706', '#7C3AED'];
type C = [number, number];
function assign(cs: C[]) {
  return PTS.map(([x, y]) => {
    let best = 0, bd = 1e9;
    cs.forEach(([cx, cy], i) => { const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  });
}
function move(lab: number[], cs: C[]): C[] {
  return cs.map((c, i) => {
    const mine = PTS.filter((_, j) => lab[j] === i);
    if (!mine.length) return c;
    return [mine.reduce((a, p) => a + p[0], 0) / mine.length, mine.reduce((a, p) => a + p[1], 0) / mine.length];
  });
}
// pré-calcula as iterações a partir de centróides ruins
const C0: C[] = [[30, 50], [40, 40], [50, 55]];
const L1 = assign(C0); const C1 = move(L1, C0);
const L2 = assign(C1); const C2 = move(L2, C1);
const L3 = assign(C2); const C3 = move(L3, C2);
const KM: { cs: C[]; lab: number[] | null }[] = [
  { cs: [], lab: null }, { cs: C0, lab: null }, { cs: C0, lab: L1 }, { cs: C1, lab: L1 },
  { cs: C1, lab: L2 }, { cs: C2, lab: L2 }, { cs: C2, lab: L3 }, { cs: C3, lab: L3 },
];
const KMS = [
  '# Dados SEM rótulo: clientes por "horas assistidas" × "gêneros diferentes"',
  '1. Escolhe K = 3 centróides em posições iniciais',
  '2. Cada ponto vai para o centróide mais próximo',
  '3. Cada centróide vai para o centro do seu grupo',
  '4. Reatribui os pontos',
  '5. Move os centróides de novo',
  '6. Reatribui: quase nada muda',
  '7. Convergiu: 3 segmentos de clientes descobertos sem ninguém rotular ✓',
];

function NaoSupervisionado() {
  const d = useStepDemo(KMS, 1500);
  const k = KM[d.step];
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Não supervisionado: clustering com k-means</SectionTitle>
          {d.controls}
        </div>
        <Stage className="!p-3">
          <svg viewBox="-4 -4 108 108" className="mx-auto w-full max-w-[520px]">
            <rect x={0} y={0} width={100} height={100} fill="white" stroke="#E2E8F0" strokeWidth={0.4} rx={2} />
            {PTS.map(([x, y], i) => (
              <motion.circle key={i} cx={x} cy={y} r={2} animate={{ fill: k.lab ? COLORS[k.lab[i]] : '#94A3B8' }} transition={{ duration: 0.4 }} />
            ))}
            {k.cs.map(([x, y], i) => (
              <g key={i} style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform 0.7s ease' }}>
                <path d="M-3,-3 L3,3 M3,-3 L-3,3" stroke={COLORS[i]} strokeWidth={1.4} />
                <circle r={4.5} fill="none" stroke={COLORS[i]} strokeWidth={0.5} />
              </g>
            ))}
          </svg>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <Characteristics
        items={[
          'Não há rótulo: o algoritmo descobre a estrutura sozinho.',
          'Clustering agrupa itens parecidos (segmentação de clientes, agrupar documentos).',
          'Outros usos: detecção de anomalias e redução de dimensionalidade.',
          'Quem dá nome aos grupos ("maratonistas", "casuais") é o humano depois.',
        ]}
      />
    </div>
  );
}

/* ===================== Reforço ===================== */
const N = 5;
const GOAL = [4, 0];
const HOLES = [[1, 1], [3, 2], [2, 3]];
const EPIS = [
  { name: 'Episódio 1', path: [[0, 4], [1, 4], [1, 3], [1, 2], [1, 1]], reward: -14, end: 'caiu no buraco (−10)' },
  { name: 'Episódio 20', path: [[0, 4], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [2, 0], [3, 0], [4, 0]], reward: 0, end: 'chegou (+10), mas andou e voltou à toa' },
  { name: 'Episódio 200', path: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0]], reward: 2, end: 'chegou (+10) por um caminho seguro' },
];
const RL = [
  '# Agente num ambiente: cada passo custa −1, buraco −10, objetivo +10',
  '1. Episódio 1: explora ao acaso e cai num buraco',
  '2. Aprendeu a evitar aquele caminho…',
  '3. Episódio 20: chega ao objetivo por um caminho longo',
  '4. Episódio 200: política aprendida, rota segura e consistente ✓',
];

function Reforco() {
  const d = useStepDemo(RL, 1900);
  const ei = d.step <= 1 ? 0 : d.step <= 3 ? 1 : 2;
  const ep = EPIS[ei];
  const showPath = d.step === 1 || d.step === 3 || d.step === 4;
  const cell = 18;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Aprendizado por reforço: tentativa, erro e recompensa</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
            <svg viewBox={`0 0 ${N * cell} ${N * cell}`} className="mx-auto w-full max-w-[340px]">
              {Array.from({ length: N * N }).map((_, i) => {
                const x = i % N, y = Math.floor(i / N);
                const hole = HOLES.some(([hx, hy]) => hx === x && hy === y);
                const goal = GOAL[0] === x && GOAL[1] === y;
                return (
                  <g key={i}>
                    <rect x={x * cell + 0.5} y={y * cell + 0.5} width={cell - 1} height={cell - 1} rx={2}
                      fill={hole ? '#FEE2E2' : goal ? '#DCFCE7' : 'white'} stroke="#CBD5E1" strokeWidth={0.4} />
                    {hole && <text x={x * cell + cell / 2} y={y * cell + cell / 2 + 3} textAnchor="middle" fontSize={8}>🕳️</text>}
                    {goal && <text x={x * cell + cell / 2} y={y * cell + cell / 2 + 3} textAnchor="middle" fontSize={8}>🏁</text>}
                  </g>
                );
              })}
              {showPath && (
                <motion.polyline key={ei} points={ep.path.map(([x, y]) => `${x * cell + cell / 2},${y * cell + cell / 2}`).join(' ')}
                  fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
              )}
              <text fontSize={9} textAnchor="middle"
                style={{
                  transform: showPath
                    ? `translate(${ep.path[ep.path.length - 1][0] * cell + cell / 2}px, ${ep.path[ep.path.length - 1][1] * cell + cell / 2 + 3}px)`
                    : `translate(${cell / 2}px, ${4 * cell + cell / 2 + 3}px)`,
                  transition: showPath ? 'transform 1.4s ease' : 'none',
                }}>🤖</text>
            </svg>
            <div className="space-y-3">
              {EPIS.map((e, i) => (
                <div key={e.name} className={`rounded-xl border-2 bg-white p-3 transition-opacity ${i <= ei && d.step > 0 ? 'opacity-100' : 'opacity-30'}`}
                  style={{ borderColor: i === ei && d.step > 0 ? 'var(--accent)' : '#E2E8F0' }}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{e.name}</span>
                    <span className={`font-mono text-sm font-bold ${e.reward > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      recompensa {e.reward > 0 ? '+' : ''}{e.reward}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{e.path.length - 1} passos · {e.end}</p>
                </div>
              ))}
            </div>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <ExamTip>
        "rótulos conhecidos" → <b>supervisionado</b>. "agrupar sem rótulos" → <b>não supervisionado (clustering)</b>. "aprende
        por recompensa num ambiente" (robôs, jogos, RLHF) → <b>aprendizado por reforço</b>.
      </ExamTip>
    </div>
  );
}

export const aprendizado: Topic = {
  id: 'tipos-de-aprendizado',
  title: 'Tipos de Aprendizado',
  subtitle: 'Supervisionado, não supervisionado e por reforço',
  description: 'Veja um classificador aprender a fronteira, o k-means descobrir grupos e um agente aprender por recompensa.',
  Icon: GraduationCap,
  aws: 'sagemaker',
  module: 'Módulo 2',
  accent: '#059669',
  category: 'Fundamentos de Machine Learning',
  tabs: [
    { id: 'supervisionado', label: 'Supervisionado', Component: Supervisionado },
    { id: 'nao-supervisionado', label: 'Não supervisionado', Component: NaoSupervisionado },
    { id: 'reforco', label: 'Por reforço', Component: Reforco },
  ],
};
