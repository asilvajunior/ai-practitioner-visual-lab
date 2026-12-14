import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle, Callout } from '../components/ui';
import { Characteristics, WhenToUse } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip } from '../components/demo';
import { AwsNode, FlowArrowSafe } from './_shared';

/* ------------------------------------------------------------------ */
/* Tokenizador didático: NÃO é o tokenizador real de nenhum modelo.    */
/* Quebra palavras longas em pedaços de ~4 letras e separa pontuação,  */
/* só para mostrar a ideia de "sub-palavras".                          */
/* ------------------------------------------------------------------ */
function toyTokenize(text: string): string[] {
  const out: string[] = [];
  const parts = text.match(/\s*[\p{L}\p{N}]+|\s*[^\s\p{L}\p{N}]/gu) ?? [];
  for (const p of parts) {
    const lead = p.match(/^\s*/)?.[0] ?? '';
    const word = p.slice(lead.length);
    if (word.length <= 5) {
      out.push(lead + word);
      continue;
    }
    // palavras longas viram 2+ pedaços
    let first = true;
    for (let i = 0; i < word.length; i += 4) {
      const piece = word.slice(i, i + 4);
      const rest = word.length - i;
      if (rest <= 6 && rest > 4) {
        out.push((first ? lead : '') + word.slice(i));
        break;
      }
      out.push((first ? lead : '') + piece);
      first = false;
    }
  }
  return out;
}

const COLORS = ['#DBEAFE', '#DCFCE7', '#FEF3C7', '#FCE7F3', '#EDE9FE', '#CFFAFE', '#FFEDD5'];

/** Preços on-demand verificados (US$ por 1 milhão de tokens) — ver FONTES_MOD05/MOD10. */
const MODELS = [
  { id: 'micro', name: 'Amazon Nova Micro', inp: 0.035, out: 0.14 },
  { id: 'lite', name: 'Amazon Nova Lite', inp: 0.06, out: 0.24 },
  { id: 'pro', name: 'Amazon Nova Pro', inp: 0.8, out: 3.2 },
];

const SAMPLE =
  'Olá! Sou cliente da VideoStreamX e quero saber como cancelar minha assinatura sem pagar multa.';

function Tokenizacao() {
  const [text, setText] = useState(SAMPLE);
  const [model, setModel] = useState('lite');
  const [outTok, setOutTok] = useState(250);
  const [reqs, setReqs] = useState(100000);
  const tokens = useMemo(() => toyTokenize(text), [text]);
  const m = MODELS.find((x) => x.id === model)!;
  const inTok = tokens.length + 120; // + system prompt fixo
  const costReq = (inTok * m.inp + outTok * m.out) / 1_000_000;
  const costMonth = costReq * reqs;

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Digite qualquer frase. Cada bloco colorido é um token: a unidade que o modelo lê, gera e cobra.">
          Texto → tokens
        </SectionTitle>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-800 outline-none focus:border-slate-500"
        />
        <Stage className="mt-4 !p-4">
          <div className="flex flex-wrap gap-y-1.5 font-mono text-[15px]">
            <AnimatePresence initial={false}>
              {tokens.map((t, i) => (
                <motion.span
                  key={i + t}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="whitespace-pre rounded-md border border-slate-300/60 px-0.5"
                  style={{ background: COLORS[i % COLORS.length] }}
                  title={`token ${i + 1}`}
                >
                  {t}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          <div className="mt-4 flex flex-wrap gap-6 text-sm">
            <span><b className="text-2xl text-ink">{text.length}</b> caracteres</span>
            <span><b className="text-2xl accent-text">{tokens.length}</b> tokens</span>
            <span className="text-slate-500">≈ {(text.length / Math.max(tokens.length, 1)).toFixed(1)} caracteres por token</span>
          </div>
        </Stage>
        <p className="mt-3 text-xs text-slate-500">
          Tokenizador didático: cada modelo tem o seu próprio tokenizador, então a contagem real varia. Textos em português
          costumam gerar mais tokens que o mesmo texto em inglês.
        </p>
      </Panel>

      <Panel>
        <SectionTitle hint="O Bedrock on-demand cobra tokens de entrada e de saída separadamente, com preço diferente por modelo.">
          Quanto custa? (on-demand)
        </SectionTitle>
        <div className="grid gap-5 md:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Modelo</span>
            <select value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2">
              {MODELS.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-slate-500">
              US$ {m.inp} entrada · US$ {m.out} saída (por 1M tokens)
            </span>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Tokens de saída por resposta: {outTok}</span>
            <input type="range" min={20} max={2000} step={10} value={outTok} onChange={(e) => setOutTok(+e.target.value)} className="range" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-700">Perguntas por mês: {reqs.toLocaleString('pt-BR')}</span>
            <input type="range" min={1000} max={1000000} step={1000} value={reqs} onChange={(e) => setReqs(+e.target.value)} className="range" />
          </label>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Entrada por pergunta</p>
            <p className="text-xl font-bold text-ink">{inTok} tokens</p>
            <p className="text-[11px] text-slate-500">texto + ~120 do system prompt</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Custo por pergunta</p>
            <p className="text-xl font-bold text-ink">US$ {costReq.toFixed(6)}</p>
          </div>
          <div className="rounded-xl accent-border accent-soft border-2 p-4">
            <p className="text-xs text-slate-500">Custo por mês</p>
            <p className="text-2xl font-extrabold accent-text">US$ {costMonth.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="mt-4">
          <Callout tone="tip" title="Repare">
            A saída costuma custar 4× a entrada nesses modelos. Limitar o <b>max tokens</b> e pedir respostas objetivas
            reduz o custo direto.
          </Callout>
        </div>
      </Panel>

      <ExamTip>
        "cobrança por <b>tokens de entrada e saída</b>", "reduzir custo de inferência" → limite de max tokens, prompts menores,
        modelo menor, <b>batch</b> (50% mais barato) ou <b>prompt caching</b> para prefixos repetidos.
      </ExamTip>
    </div>
  );
}

/* ------------------------- Janela de contexto ------------------------- */
const WINDOW = 4000; // janela didática
const BLOCKS = [
  { id: 'sys', label: 'System prompt', tok: 400, color: '#7C3AED' },
  { id: 'h1', label: 'Histórico · msg 1', tok: 600, color: '#94A3B8' },
  { id: 'h2', label: 'Histórico · msg 2', tok: 700, color: '#94A3B8' },
  { id: 'rag', label: 'Trechos do RAG', tok: 1500, color: '#0891B2' },
  { id: 'q', label: 'Pergunta nova', tok: 300, color: '#2563EB' },
  { id: 'ans', label: 'Espaço p/ resposta', tok: 800, color: '#059669' },
];
const CTX_STEPS = [
  '# A janela de contexto é o limite de tokens que o modelo enxerga de uma vez',
  '1. Entra o system prompt (instruções fixas)',
  '2. Entra o histórico da conversa (msg 1)',
  '3. Mais histórico (msg 2)',
  '4. Entram os trechos recuperados pelo RAG',
  '5. Entra a pergunta nova do usuário',
  '6. A resposta também ocupa a janela → estourou o limite! ⚠',
  '7. Solução: descartar/resumir o histórico mais antigo ✓',
];

function JanelaContexto() {
  const d = useStepDemo(CTX_STEPS, 1700);
  const visible = BLOCKS.slice(0, Math.min(d.step, BLOCKS.length));
  const trimmed = d.step >= 7;
  const shown = trimmed ? visible.filter((b) => b.id !== 'h1') : visible;
  const used = shown.reduce((a, b) => a + b.tok, 0);
  const over = used > WINDOW;

  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Enchendo a janela de contexto</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="mb-2 flex justify-between text-xs text-slate-500">
            <span>0</span>
            <span className={over ? 'font-bold text-rose-600' : ''}>
              {used.toLocaleString('pt-BR')} / {WINDOW.toLocaleString('pt-BR')} tokens {over && '— excedeu!'}
            </span>
          </div>
          <div className={`relative flex h-16 overflow-hidden rounded-xl border-2 bg-white ${over ? 'border-rose-500' : 'border-slate-300'}`}>
            <AnimatePresence>
              {shown.map((b) => (
                <motion.div
                  key={b.id}
                  layout
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: `${(b.tok / WINDOW) * 100}%`, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex shrink-0 items-center justify-center overflow-hidden border-r border-white px-1 text-center text-[11px] font-semibold leading-tight text-white"
                  style={{ background: b.color }}
                >
                  {b.label}
                  <br />
                  {b.tok}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <AwsNode icon="users" label="Usuário" status={d.step === 5 ? 'active' : 'idle'} />
            <FlowArrowSafe active={d.step >= 5} />
            <AwsNode icon="lambda" label="Aplicação" sublabel="monta o prompt" status={d.step >= 1 && d.step <= 5 ? 'active' : 'idle'} />
            <FlowArrowSafe active={d.step >= 6} />
            <AwsNode icon="bedrock" label="Amazon Bedrock" sublabel="modelo com janela fixa" status={over ? 'error' : d.step >= 7 ? 'done' : 'idle'} />
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Characteristics
          items={[
            'Tudo conta na janela: instruções, histórico, documentos, pergunta e a própria resposta.',
            'Janela maior permite documentos longos, mas cada token de entrada é cobrado e aumenta a latência.',
            'Context engineering: escolher o que entra (trechos relevantes, resumo do histórico) em vez de mandar tudo.',
            'Números aqui são didáticos; cada modelo tem a sua janela máxima.',
          ]}
        />
        <WhenToUse
          use={['Analisar contratos longos de uma vez (modelo com janela grande)', 'Chat com memória curta: manter só as últimas mensagens']}
          avoid={['Mandar a base inteira no prompt: use RAG e envie só os trechos relevantes', 'Repetir instruções longas sem prompt caching']}
        />
      </div>
      <ExamTip>
        "documentos muito longos não cabem no prompt" → RAG / chunking. "critério de escolha do modelo" inclui o <b>tamanho
        da janela de contexto</b> (input/output length).
      </ExamTip>
    </div>
  );
}

export const tokens: Topic = {
  id: 'tokens',
  title: 'Tokens, Custo e Janela de Contexto',
  subtitle: 'A unidade que o modelo lê, gera e cobra',
  description: 'Veja um texto virar tokens, calcule o custo no Bedrock e encha a janela de contexto até estourar.',
  Icon: Coins,
  aws: 'bedrock',
  module: 'Módulo 5',
  accent: '#7C3AED',
  category: 'Fundamentos de IA Generativa',
  tabs: [
    { id: 'tokenizacao', label: 'Tokenização e custo', Component: Tokenizacao },
    { id: 'contexto', label: 'Janela de contexto', Component: JanelaContexto },
  ],
};
