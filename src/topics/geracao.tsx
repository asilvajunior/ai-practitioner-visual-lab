import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Dice5 } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle, Callout } from '../components/ui';
import { Characteristics, KeyDifferences } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip, TextBox } from '../components/demo';

/* ===================== Próximo token (loop autorregressivo) ===================== */
interface Cand { t: string; p: number }
const GEN: { ctx: string; cands: Cand[]; pick: number }[] = [
  { ctx: 'O Amazon Bedrock é um serviço', cands: [{ t: ' totalmente', p: 0.46 }, { t: ' gerenciado', p: 0.31 }, { t: ' da', p: 0.12 }, { t: ' que', p: 0.08 }, { t: ' barato', p: 0.03 }], pick: 0 },
  { ctx: 'O Amazon Bedrock é um serviço totalmente', cands: [{ t: ' gerenciado', p: 0.88 }, { t: ' serverless', p: 0.07 }, { t: ' novo', p: 0.03 }, { t: ' pago', p: 0.02 }], pick: 0 },
  { ctx: 'O Amazon Bedrock é um serviço totalmente gerenciado', cands: [{ t: ' que', p: 0.52 }, { t: ' para', p: 0.29 }, { t: ',', p: 0.14 }, { t: ' de', p: 0.05 }], pick: 0 },
  { ctx: 'O Amazon Bedrock é um serviço totalmente gerenciado que', cands: [{ t: ' oferece', p: 0.61 }, { t: ' permite', p: 0.27 }, { t: ' dá', p: 0.09 }, { t: ' vende', p: 0.03 }], pick: 0 },
  { ctx: 'O Amazon Bedrock é um serviço totalmente gerenciado que oferece', cands: [{ t: ' modelos', p: 0.58 }, { t: ' acesso', p: 0.33 }, { t: ' FMs', p: 0.07 }, { t: ' GPUs', p: 0.02 }], pick: 0 },
  { ctx: 'O Amazon Bedrock é um serviço totalmente gerenciado que oferece modelos', cands: [{ t: ' de', p: 0.74 }, { t: ' fundacionais', p: 0.22 }, { t: '.', p: 0.04 }], pick: 0 },
];
const GEN_STEPS = [
  '# Prompt enviado: "O Amazon Bedrock é um serviço"',
  '1. Modelo calcula a probabilidade de cada próximo token → escolhe " totalmente"',
  '2. O token escolhido volta para a entrada → escolhe " gerenciado"',
  '3. De novo, com o texto maior → " que"',
  '4. → " oferece"',
  '5. → " modelos"',
  '6. → " de" … e segue até um stop sequence ou o max tokens ✓',
];

function ProximoToken() {
  const d = useStepDemo(GEN_STEPS, 1900);
  const idx = Math.min(Math.max(d.step - 1, 0), GEN.length - 1);
  const g = GEN[idx];
  const generated = GEN.slice(0, Math.max(d.step, 0)).map((x) => x.cands[x.pick].t);

  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Um token de cada vez</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="mb-6 rounded-xl border-2 border-slate-200 bg-white p-4 font-mono text-lg">
            <span className="text-slate-800">O Amazon Bedrock é um serviço</span>
            {generated.map((t, i) => (
              <motion.span key={i} initial={{ opacity: 0, backgroundColor: '#EDE9FE' }} animate={{ opacity: 1, backgroundColor: 'rgba(0,0,0,0)' }}
                transition={{ duration: 1.2 }} className="font-semibold accent-text">{t}</motion.span>
            ))}
            <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="ml-0.5 text-slate-400">▌</motion.span>
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Candidatos ao próximo token {d.step === 0 && '(clique em Iniciar)'}
          </p>
          <div className="space-y-2">
            {g.cands.map((c, i) => {
              const chosen = d.step > 0 && i === g.pick;
              return (
                <div key={g.ctx + c.t} className="flex items-center gap-3">
                  <span className={`w-28 shrink-0 text-right font-mono text-sm ${chosen ? 'font-bold accent-text' : 'text-slate-600'}`}>"{c.t}"</span>
                  <div className="relative h-7 flex-1 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
                    <motion.div className="h-full rounded-lg" initial={{ width: 0 }} animate={{ width: `${c.p * 100}%` }}
                      transition={{ duration: 0.6 }} style={{ background: chosen ? 'var(--accent)' : '#CBD5E1' }} />
                  </div>
                  <span className="w-12 font-mono text-xs text-slate-500">{Math.round(c.p * 100)}%</span>
                </div>
              );
            })}
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Characteristics
          items={[
            'O LLM é um "autocompletar" gigante: prevê o próximo token a partir de tudo que veio antes.',
            'Cada token gerado volta para a entrada (geração autorregressiva).',
            'Por isso a resposta sai em streaming, palavra por palavra.',
            'A escolha é probabilística: a mesma pergunta pode gerar respostas diferentes (não determinismo).',
          ]}
        />
        <Panel>
          <SectionTitle>Por que isso importa?</SectionTitle>
          <div className="space-y-3">
            <Callout tone="warn" title="Alucinação">
              O modelo escolhe o token <b>mais provável</b>, não o <b>verdadeiro</b>. Uma frase plausível pode ser falsa.
            </Callout>
            <Callout tone="info" title="Custo e latência">
              Cada token de saída é um passo de cálculo: respostas longas demoram mais e custam mais.
            </Callout>
          </div>
        </Panel>
      </div>
      <ExamTip>
        "mesma pergunta, respostas diferentes" → <b>não determinismo</b>. "resposta plausível, mas falsa" → <b>alucinação</b>.
        A arquitetura por trás dos LLMs modernos é o <b>transformer</b>.
      </ExamTip>
    </div>
  );
}

/* ===================== Temperatura e Top-P ===================== */
const LOGITS: { t: string; l: number }[] = [
  { t: 'azul', l: 3.2 }, { t: 'limpo', l: 2.4 }, { t: 'nublado', l: 2.1 }, { t: 'lindo', l: 1.6 },
  { t: 'cinza', l: 1.2 }, { t: 'estrelado', l: 0.6 }, { t: 'roxo', l: -0.4 }, { t: 'crocante', l: -1.6 },
];
function softmax(t: number) {
  const T = Math.max(t, 0.01);
  const ex = LOGITS.map((x) => Math.exp(x.l / T));
  const s = ex.reduce((a, b) => a + b, 0);
  return LOGITS.map((x, i) => ({ t: x.t, p: ex[i] / s }));
}

function Temperatura() {
  const [temp, setTemp] = useState(0.7);
  const [topP, setTopP] = useState(1);
  const [topK, setTopK] = useState(8);
  const [samples, setSamples] = useState<string[]>([]);
  const probs = useMemo(() => {
    const p = softmax(temp).sort((a, b) => b.p - a.p);
    let acc = 0;
    return p.map((x, i) => {
      const inP = acc < topP - 1e-9;
      acc += x.p;
      const inK = i < topK;
      return { ...x, inside: inP && inK, cut: !inK ? 'fora do top-k' : !inP ? 'fora do top-p' : '' };
    });
  }, [temp, topP, topK]);

  const sample = () => {
    const pool = probs.filter((x) => x.inside);
    const tot = pool.reduce((a, b) => a + b.p, 0);
    const out: string[] = [];
    for (let k = 0; k < 10; k++) {
      let r = Math.random() * tot;
      const hit = pool.find((x) => (r -= x.p) <= 0) ?? pool[0];
      out.push(hit.t);
    }
    setSamples(out);
  };
  const distinct = new Set(samples).size;

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint='Prompt: "O céu hoje está ___". Mexa nos controles e veja a distribuição de probabilidades mudar.'>
          Temperatura, Top-P e Top-K ao vivo
        </SectionTitle>
        <div className="grid gap-6 md:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 flex justify-between font-medium text-slate-700">
              <span>Temperatura</span><b className="accent-text">{temp.toFixed(1)}</b>
            </span>
            <input type="range" min={0} max={2} step={0.1} value={temp} onChange={(e) => { setTemp(+e.target.value); setSamples([]); }} className="range" />
            <span className="flex justify-between text-[11px] text-slate-500"><span>0 = previsível</span><span>alto = criativo/aleatório</span></span>
          </label>
          <label className="text-sm">
            <span className="mb-1 flex justify-between font-medium text-slate-700">
              <span>Top-P</span><b className="accent-text">{topP.toFixed(2)}</b>
            </span>
            <input type="range" min={0.1} max={1} step={0.05} value={topP} onChange={(e) => { setTopP(+e.target.value); setSamples([]); }} className="range" />
            <span className="flex justify-between text-[11px] text-slate-500"><span>só os mais prováveis</span><span>1 = todos os candidatos</span></span>
          </label>
          <label className="text-sm">
            <span className="mb-1 flex justify-between font-medium text-slate-700">
              <span>Top-K</span><b className="accent-text">{topK}</b>
            </span>
            <input type="range" min={1} max={8} step={1} value={topK} onChange={(e) => { setTopK(+e.target.value); setSamples([]); }} className="range" />
            <span className="flex justify-between text-[11px] text-slate-500"><span>1 = sempre o mais provável</span><span>8 = todos</span></span>
          </label>
        </div>
        <Stage className="mt-5">
          <div className="space-y-2">
            {probs.map((x) => (
              <div key={x.t} className={`flex items-center gap-3 transition-opacity ${x.inside ? '' : 'opacity-35'}`}>
                <span className="w-24 shrink-0 text-right font-mono text-sm text-slate-700">{x.t}</span>
                <div className="relative h-7 flex-1 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
                  <motion.div className="h-full rounded-lg" animate={{ width: `${x.p * 100}%` }} transition={{ duration: 0.35 }}
                    style={{ background: x.inside ? 'var(--accent)' : '#CBD5E1' }} />
                </div>
                <span className="w-16 font-mono text-xs text-slate-500">{(x.p * 100).toFixed(1)}%</span>
                {!x.inside && <span className="w-20 text-[10px] font-semibold uppercase text-rose-500">{x.cut}</span>}
                {x.inside && <span className="w-20" />}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" onClick={sample}><Dice5 className="h-4 w-4" /> Gerar 10 respostas</button>
            {samples.length > 0 && (
              <span className="text-sm text-slate-600">
                <b>{distinct}</b> palavra(s) diferente(s) em 10 tentativas
              </span>
            )}
          </div>
          {samples.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {samples.map((s, i) => (
                <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.05 }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-sm text-slate-700">
                  O céu hoje está <b className="accent-text">{s}</b>
                </motion.span>
              ))}
            </div>
          )}
        </Stage>
      </Panel>
      <div className="grid gap-3 md:grid-cols-2">
        <Callout tone="info" title="Top-P (nucleus sampling)">
          Corta pela <b>probabilidade acumulada</b>: com 0,9, só entram os tokens que juntos somam 90%. O número de candidatos
          muda conforme a distribuição.
        </Callout>
        <Callout tone="info" title="Top-K">
          Corta pela <b>quantidade</b>: com K = 3, só os 3 tokens mais prováveis podem ser escolhidos, não importa a
          probabilidade deles. K = 1 é sempre o mais provável.
        </Callout>
      </div>
      <KeyDifferences
        labelA="Temperatura baixa (≈0–0.3)"
        labelB="Temperatura alta (≈0.8+)"
        rows={[
          { aspect: 'Comportamento', a: 'Sempre escolhe os tokens mais prováveis', b: 'Dá chance a tokens menos prováveis' },
          { aspect: 'Resultado', a: 'Consistente, repetível, factual', b: 'Variado, criativo, às vezes estranho' },
          { aspect: 'Casos de uso', a: 'Extração de dados, classificação, respostas de suporte', b: 'Slogans, brainstorm, histórias' },
          { aspect: 'Risco', a: 'Texto repetitivo', b: 'Mais incoerência e alucinação' },
        ]}
      />
      <ExamTip>
        "respostas consistentes/factuais" → <b>temperatura baixa</b>. "respostas criativas/variadas" → <b>temperatura alta</b>.
        <b> Top-P</b> limita a amostragem ao grupo de tokens que soma P de probabilidade; <b>Top-K</b> limita aos K mais prováveis.
      </ExamTip>
    </div>
  );
}

/* ===================== Max tokens e stop sequence ===================== */
const FULL =
  'Para cancelar sua assinatura, acesse Minha Conta > Planos e clique em Cancelar. Não há multa no plano mensal. ### Observação interna: verificar retenção.';

function MaxTokens() {
  const [max, setMax] = useState(40);
  const [stop, setStop] = useState(true);
  const words = FULL.split(/(\s+)/);
  let count = 0;
  let reason = 'fim natural (end of text)';
  const out: string[] = [];
  for (const w of words) {
    if (stop && w.includes('###')) { reason = 'stop sequence "###" encontrada'; break; }
    if (w.trim()) count += Math.ceil(w.length / 4);
    if (count > max) { reason = `limite de max tokens (${max}) atingido`; break; }
    out.push(w);
  }
  const cut = reason.startsWith('limite');
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Dois parâmetros que controlam ONDE a resposta para.">Max tokens e stop sequences</SectionTitle>
        <div className="grid gap-6 md:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 flex justify-between font-medium text-slate-700"><span>Max tokens</span><b className="accent-text">{max}</b></span>
            <input type="range" min={5} max={60} value={max} onChange={(e) => setMax(+e.target.value)} className="range" />
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} className="h-5 w-5 accent-[color:var(--accent)]" />
            Usar stop sequence <code className="rounded bg-slate-100 px-1.5">###</code>
          </label>
        </div>
        <Stage className="mt-5">
          <div className={`rounded-xl border-2 bg-white p-4 text-[15px] leading-relaxed ${cut ? 'border-amber-400' : 'border-emerald-400'}`}>
            {out.join('')}
            {cut && <span className="ml-1 rounded bg-amber-100 px-1.5 text-xs font-semibold text-amber-700">✂ cortado</span>}
          </div>
          <p className={`mt-3 text-sm font-semibold ${cut ? 'text-amber-700' : 'text-emerald-700'}`}>Parou por: {reason}</p>
        </Stage>
      </Panel>
      <Characteristics
        items={[
          'Max tokens: teto de tokens de saída. Controla custo e tamanho, mas pode cortar a resposta no meio.',
          'Stop sequence: texto que faz o modelo parar (ex.: "###" separando a resposta de notas internas).',
          'Temperatura, Top-P, Top-K, max tokens e stop sequences são parâmetros de inferência: mudam a resposta sem treinar nada.',
        ]}
      />
      <ExamTip>"limitar tamanho/custo da resposta" → <b>max tokens</b>. Parâmetros de inferência ≠ customização do modelo.</ExamTip>
    </div>
  );
}

/* ===================== Alucinação ===================== */
const HAL_CANDS = [
  { t: ' Carlos', p: 0.19 }, { t: ' Marina', p: 0.17 }, { t: ' Roberto', p: 0.16 }, { t: ' Ana', p: 0.15 }, { t: ' Paulo', p: 0.14 }, { t: ' Juliana', p: 0.11 }, { t: ' não', p: 0.08 },
];
const HAL = [
  '# Pergunta sobre um fato que NÃO estava nos dados de treino',
  '1. O modelo nunca viu esse fato: a probabilidade fica espalhada entre vários nomes ⚠',
  '2. Mesmo sem saber, ele precisa escolher um token → " Carlos" (19%)',
  '3. Os próximos tokens só deixam a frase mais convincente',
  '4. Resposta fluente, confiante… e inventada ⚠',
];

function Alucinacao() {
  const d = useStepDemo(HAL, 1900);
  const s = d.step;
  const [rag, setRag] = useState(false);
  const [low, setLow] = useState(false);
  const [idk, setIdk] = useState(false);
  const [ground, setGround] = useState(false);
  const [human, setHuman] = useState(false);
  const risk = Math.max(5, 80 - (rag ? 40 : 0) - (low ? 8 : 0) - (idk ? 12 : 0) - (ground ? 15 : 0) - (human ? 10 : 0));
  let answer: { text: string; tone: 'bad' | 'good' | 'warn'; note: string };
  if (rag) answer = { text: 'O primeiro CEO da VideoStreamX foi Helena Duarte, de 2014 a 2019.', tone: 'good', note: '📄 Fonte: historia-da-empresa.pdf (trecho recuperado pelo RAG)' };
  else if (idk) answer = { text: 'Não tenho essa informação. Posso abrir um chamado com o time de RH?', tone: 'warn', note: 'Instrução "se não souber, diga que não sabe" no prompt.' };
  else if (ground) answer = { text: 'Desculpe, não encontrei essa informação nas fontes disponíveis.', tone: 'warn', note: 'Guardrail com grounding contextual bloqueou uma resposta sem base.' };
  else answer = { text: 'O primeiro CEO da VideoStreamX foi Carlos Mendes, que fundou a empresa em 2009 em Campinas.', tone: 'bad', note: '✕ Nome, ano e cidade inventados.' };
  const opts: [string, boolean, (b: boolean) => void, string][] = [
    ['RAG com documentos da empresa', rag, setRag, 'dá ao modelo o fato real'],
    ['Temperatura baixa', low, setLow, 'menos aleatoriedade (não cria conhecimento)'],
    ['Instrução "se não souber, diga que não sabe"', idk, setIdk, 'permite recusar'],
    ['Guardrails: grounding contextual', ground, setGround, 'bloqueia resposta sem base na fonte'],
    ['Revisão humana em casos críticos', human, setHuman, 'última barreira'],
  ];

  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle hint='Pergunta: "Quem foi o primeiro CEO da VideoStreamX?" (empresa fictícia do curso)'>Por que o modelo alucina</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="mb-5 rounded-xl border-2 border-slate-200 bg-white p-4 font-mono text-lg">
            <span className="text-slate-800">O primeiro CEO da VideoStreamX foi</span>
            {s >= 2 && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-semibold text-rose-600"> Carlos</motion.span>}
            {s >= 3 && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-semibold text-rose-600"> Mendes, que fundou a empresa em 2009 em Campinas.</motion.span>}
          </div>
          <div className="space-y-2">
            {HAL_CANDS.map((c, i) => (
              <div key={c.t} className="flex items-center gap-3">
                <span className={`w-24 shrink-0 text-right font-mono text-sm ${s >= 2 && i === 0 ? 'font-bold text-rose-600' : 'text-slate-600'}`}>"{c.t}"</span>
                <div className="relative h-6 flex-1 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
                  <motion.div className="h-full rounded-lg" animate={{ width: s >= 1 ? `${c.p * 100}%` : 0 }}
                    style={{ background: s >= 2 && i === 0 ? '#DC2626' : '#CBD5E1' }} />
                </div>
                <span className="w-12 font-mono text-xs text-slate-500">{s >= 1 ? `${Math.round(c.p * 100)}%` : ''}</span>
              </div>
            ))}
          </div>
          {s >= 4 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
              <Callout tone="danger" title="O modelo não sabe que não sabe">
                Ele escolhe o token mais <b>provável</b>, não o mais <b>verdadeiro</b>. Sem o fato nos dados ou no contexto, ele
                completa com algo plausível e no mesmo tom confiante de sempre.
              </Callout>
            </motion.div>
          )}
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>

      <Panel>
        <SectionTitle hint="Ligue as mitigações e veja a resposta e o risco mudarem.">Como reduzir a alucinação</SectionTitle>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-2">
            {opts.map(([label, on, set, hint]) => (
              <label key={label} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-3 transition-colors ${on ? 'accent-border' : 'border-slate-200'}`}>
                <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="mt-0.5 h-5 w-5" />
                <span>
                  <span className="block text-sm font-semibold text-ink">{label}</span>
                  <span className="text-xs text-slate-500">{hint}</span>
                </span>
              </label>
            ))}
          </div>
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm"><b className="text-ink">Risco de alucinação (ilustrativo)</b><b className={risk > 50 ? 'text-rose-600' : risk > 25 ? 'text-amber-600' : 'text-emerald-600'}>{risk}%</b></div>
              <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                <motion.div className="h-full rounded-full" animate={{ width: `${risk}%`, backgroundColor: risk > 50 ? '#DC2626' : risk > 25 ? '#D97706' : '#059669' }} />
              </div>
            </div>
            <TextBox title="Resposta ao usuário" tone={answer.tone}>
              {answer.text}
              <span className="mt-2 block text-xs font-semibold opacity-80">{answer.note}</span>
              {human && <span className="mt-1 block text-xs font-semibold text-slate-600">👤 Resposta de alto impacto vai para revisão humana antes de ser usada.</span>}
            </TextBox>
            <p className="text-xs text-slate-500">Nenhuma técnica zera a alucinação; elas se somam.</p>
          </div>
        </div>
      </Panel>
      <ExamTip>
        "resposta plausível mas falsa" → <b>alucinação</b>. Mitigações cobradas: <b>RAG / Knowledge Bases</b>, <b>grounding
        contextual do Guardrails</b>, prompt pedindo para admitir que não sabe, temperatura baixa e <b>revisão humana</b>.
        Fine-tuning não é a primeira resposta para fatos que mudam.
      </ExamTip>
    </div>
  );
}

export const geracao: Topic = {
  id: 'como-llm-gera-texto',
  title: 'Como o LLM Gera Texto',
  subtitle: 'Próximo token, temperatura, Top-P, Top-K, max tokens e alucinação',
  description: 'Acompanhe o modelo escolhendo token por token, mexa em temperatura, Top-P e Top-K ao vivo e veja por que ele alucina.',
  Icon: Sparkles,
  aws: 'nova',
  module: 'Módulos 5 e 6',
  accent: '#7C3AED',
  category: 'Fundamentos de IA Generativa',
  tabs: [
    { id: 'proximo-token', label: 'Próximo token', Component: ProximoToken },
    { id: 'temperatura', label: 'Temperatura, Top-P e Top-K', Component: Temperatura },
    { id: 'max-tokens', label: 'Max tokens e stop', Component: MaxTokens },
    { id: 'alucinacao', label: 'Alucinação', Component: Alucinacao },
  ],
};
