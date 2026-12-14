import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, Check, X } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { useStepDemo, StepCaption, ExamTip } from '../components/demo';
import { AwsNode, FlowArrowSafe as Arrow } from './_shared';

/* ===================== Escada ===================== */
const LADDER = [
  { id: 'prompt', name: 'Prompt engineering', lvl: 1, weights: false, data: 'Nenhum (só instruções e exemplos)', when: 'Primeira tentativa sempre; formato, tom, poucos exemplos', ex: 'Few-shot com 3 exemplos de resposta no estilo da marca' },
  { id: 'rag', name: 'RAG', lvl: 2, weights: false, data: 'Documentos da empresa', when: 'Conhecimento atualizado e com fonte', ex: 'Assistente que responde sobre a política de reembolso' },
  { id: 'ft', name: 'Fine-tuning', lvl: 3, weights: true, data: 'Pares rotulados de entrada → saída', when: 'Tarefa ou estilo específico que o prompt não resolve', ex: '10 mil tickets com a resposta ideal do time de suporte' },
  { id: 'cpt', name: 'Continued pre-training', lvl: 4, weights: true, data: 'Muito texto NÃO rotulado do domínio', when: 'Ensinar vocabulário de um domínio (jurídico, médico)', ex: 'Milhões de contratos e pareceres jurídicos' },
  { id: 'scratch', name: 'Pré-treino do zero', lvl: 5, weights: true, data: 'Volumes gigantes + muita computação', when: 'Quase nunca: só quem cria um FM novo', ex: 'Criar o seu próprio LLM' },
];

function Escada() {
  const [sel, setSel] = useState('rag');
  const cur = LADDER.find((l) => l.id === sel)!;
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Clique em cada degrau. Quanto mais alto, mais custo, dados e esforço.">A escada de customização de um FM</SectionTitle>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Stage className="!p-4">
            <div className="flex h-72 items-end gap-2">
              {LADDER.map((l) => (
                <button key={l.id} onClick={() => setSel(l.id)} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <span className={`text-center text-[11px] font-semibold leading-tight ${sel === l.id ? 'accent-text' : 'text-slate-600'}`}>{l.name}</span>
                  <motion.div animate={{ height: `${l.lvl * 18}%` }}
                    className={`w-full rounded-t-lg border-2 ${sel === l.id ? 'accent-border' : 'border-slate-200'}`}
                    style={{ background: sel === l.id ? 'var(--accent)' : l.weights ? '#FDE68A' : '#BFDBFE' }} />
                </button>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[11px] font-semibold text-slate-500">
              <span>← mais barato e rápido</span><span>mais caro e demorado →</span>
            </div>
            <div className="mt-2 flex gap-4 text-[11px] text-slate-600">
              <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded bg-blue-200" />não muda os pesos</span>
              <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded bg-amber-200" />muda os pesos (treino)</span>
            </div>
          </Stage>
          <AnimatePresence mode="wait">
            <motion.div key={cur.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
              className="space-y-3 rounded-2xl border-2 accent-border bg-white p-5">
              <p className="text-lg font-bold text-ink">{cur.name}</p>
              <p className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cur.weights ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                {cur.weights ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} {cur.weights ? 'altera os pesos do modelo' : 'não altera os pesos'}
              </p>
              <div className="text-sm"><b className="text-ink">Dados necessários:</b> <span className="text-slate-600">{cur.data}</span></div>
              <div className="text-sm"><b className="text-ink">Quando usar:</b> <span className="text-slate-600">{cur.when}</span></div>
              <div className="text-sm"><b className="text-ink">Exemplo:</b> <span className="text-slate-600">{cur.ex}</span></div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Panel>
      <ExamTip>
        Ordem de custo cobrada na prova: <b>prompt / in-context learning &lt; RAG &lt; fine-tuning &lt; pré-treino do zero</b>.
        "dados rotulados de tarefa" → fine-tuning. "muito texto não rotulado do domínio" → continued pre-training.
      </ExamTip>
    </div>
  );
}

/* ===================== Distillation ===================== */
const DIST = [
  '# Problema: o modelo grande acerta, mas é caro e lento para 1 milhão de chamadas/dia',
  '1. Prompts reais da aplicação são enviados ao modelo PROFESSOR (grande)',
  '2. O professor gera respostas de alta qualidade',
  '3. Essas respostas viram dados de treino do modelo ALUNO (pequeno)',
  '4. O aluno aprende a imitar o professor naquela tarefa específica',
  '5. Em produção: o aluno responde quase tão bem, mais rápido e mais barato ✓',
];
function Distillation() {
  const d = useStepDemo(DIST, 1800);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Model distillation: professor → aluno</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <AwsNode icon="document" label="Prompts reais" sublabel="da aplicação" status={s === 1 ? 'active' : s > 1 ? 'done' : 'idle'} />
            <Arrow active={s === 1} />
            <AwsNode icon="nova" label="Professor" sublabel="ex.: Nova Pro (grande)" size={54} status={s === 2 ? 'active' : s > 2 ? 'done' : 'idle'} />
            <Arrow active={s === 3} label="respostas = dados de treino" />
            <AwsNode icon="nova" label="Aluno" sublabel="ex.: Nova Micro (pequeno)" size={34} status={s === 4 ? 'active' : s > 4 ? 'done' : 'idle'} />
          </div>
          {s >= 5 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-3 text-center">
              {[['Qualidade na tarefa', '≈ professor'], ['Latência', 'menor'], ['Custo por token', 'menor']].map(([k, v]) => (
                <div key={k} className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-3">
                  <p className="text-[11px] text-emerald-700">{k}</p><p className="font-bold text-emerald-800">{v}</p>
                </div>
              ))}
            </motion.div>
          )}
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <ExamTip>"modelo menor e mais barato que mantém a qualidade de um grande numa tarefa" → <b>distillation</b>.</ExamTip>
    </div>
  );
}

/* ===================== Qual escolher? ===================== */
const QUIZ = [
  { q: 'O chatbot precisa responder sobre o catálogo de filmes, que muda toda semana, e citar a fonte.', a: 'rag', why: 'Conhecimento que muda + citação = RAG. Basta sincronizar a base.' },
  { q: 'As respostas saem certas, mas fora do tom da marca. Já existem 8 mil exemplos de resposta ideal.', a: 'ft', why: 'Estilo específico com muitos pares rotulados = fine-tuning.' },
  { q: 'Queremos que o modelo responda em JSON e sempre em português.', a: 'prompt', why: 'Formato e idioma se resolvem com instruções no prompt, sem treino.' },
  { q: 'Um escritório quer que o modelo domine o vocabulário jurídico usando milhões de contratos sem rótulo.', a: 'cpt', why: 'Texto não rotulado de um domínio = continued pre-training.' },
];
function Quiz() {
  const [ans, setAns] = useState<Record<number, string>>({});
  return (
    <div className="space-y-4">
      {QUIZ.map((x, i) => {
        const got = ans[i];
        return (
          <Panel key={i}>
            <p className="mb-3 font-medium text-ink">{i + 1}. {x.q}</p>
            <div className="flex flex-wrap gap-2">
              {LADDER.slice(0, 4).map((l) => {
                const picked = got === l.id;
                const right = l.id === x.a;
                return (
                  <button key={l.id} onClick={() => setAns({ ...ans, [i]: l.id })}
                    className={`rounded-xl border-2 px-3 py-1.5 text-sm font-semibold transition-colors ${
                      got ? (right ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : picked ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-400') : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
                    {l.name}
                  </button>
                );
              })}
            </div>
            {got && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`mt-3 text-sm ${got === x.a ? 'text-emerald-700' : 'text-rose-700'}`}>{got === x.a ? '✓ ' : '✕ '}{x.why}</motion.p>}
          </Panel>
        );
      })}
    </div>
  );
}

export const customizacao: Topic = {
  id: 'customizacao',
  title: 'Customização de Foundation Models',
  subtitle: 'Prompt, RAG, fine-tuning, continued pre-training e distillation',
  description: 'Suba a escada de customização, veja o professor treinar o aluno e teste qual abordagem usar em cada caso.',
  Icon: SlidersHorizontal,
  aws: 'bedrock',
  module: 'Módulo 7',
  accent: '#7C3AED',
  category: 'Aplicações com Foundation Models',
  tabs: [
    { id: 'escada', label: 'Escada de customização', Component: Escada },
    { id: 'distillation', label: 'Distillation', Component: Distillation },
    { id: 'quiz', label: 'Qual escolher?', Component: Quiz },
  ],
};
