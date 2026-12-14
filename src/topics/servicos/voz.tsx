import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Square, Play } from 'lucide-react';
import { Stage } from '../../components/viz';
import { Callout } from '../../components/ui';
import { TextBox, ExamTip, useStepDemo, StepCaption } from '../../components/demo';
import { useSpeed } from '../../lib/SpeedContext';
import { AwsNode, FlowArrowSafe as Arrow } from '../_shared';
import { ServiceFrame } from './frame';

/* ============================== Polly ============================== */
const ENGINES = [
  { id: 'standard', name: 'Standard', price: 4 },
  { id: 'neural', name: 'Neural', price: 16 },
  { id: 'generative', name: 'Generative', price: 30 },
  { id: 'long-form', name: 'Long-form', price: 100 },
];

export function Polly() {
  const [text, setText] = useState('Olá! Seu novo episódio de Galáxia Perdida já está disponível. Bom filme!');
  const [engine, setEngine] = useState('neural');
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState(1);
  const can = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const eng = ENGINES.find((e) => e.id === engine)!;

  const speak = () => {
    if (!can) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    u.rate = rate;
    const v = window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('pt'));
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };
  const stop = () => { window.speechSynthesis?.cancel(); setSpeaking(false); };
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return (
    <ServiceFrame icon="polly" name="Amazon Polly" what="Texto → fala natural (text-to-speech)" exam={<>"converter texto em áudio / dar voz ao app" → <b>Polly</b>. Não confunda com <b>Transcribe</b> (o contrário: fala → texto).</>}>
      <Stage>
        <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Texto de entrada</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4}
              className="w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-sm outline-none focus:border-slate-400" />
            <div className="flex flex-wrap gap-1.5">
              {ENGINES.map((e) => (
                <button key={e.id} onClick={() => setEngine(e.id)}
                  className={`rounded-lg border-2 px-2.5 py-1 text-xs font-semibold ${engine === e.id ? 'accent-border accent-soft accent-text' : 'border-slate-200 bg-white text-slate-600'}`}>
                  {e.name}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">Motor {eng.name}: US$ {eng.price} por 1 milhão de caracteres · este texto: {text.length} caracteres</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <AwsNode icon="polly" label="Polly" status={speaking ? 'active' : 'idle'} />
            {speaking
              ? <button className="btn btn-ghost" onClick={stop}><Square className="h-4 w-4" /> Parar</button>
              : <button className="btn btn-primary" onClick={speak} disabled={!can}><Volume2 className="h-4 w-4" /> Falar</button>}
          </div>
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Saída: áudio (MP3/OGG/PCM)</p>
            <div className="flex h-24 items-center gap-[3px] rounded-xl border-2 border-slate-200 bg-white px-3">
              {Array.from({ length: 48 }).map((_, i) => (
                <motion.div key={i} className="flex-1 rounded-full" style={{ background: 'var(--accent)' }}
                  animate={speaking ? { height: ['15%', `${25 + ((i * 37) % 70)}%`, '15%'] } : { height: '8%' }}
                  transition={speaking ? { repeat: Infinity, duration: 0.6 + (i % 5) * 0.1, delay: (i % 7) * 0.05 } : { duration: 0.3 }} />
              ))}
            </div>
            <label className="block text-xs text-slate-600">Velocidade (SSML &lt;prosody rate&gt;): <b>{rate.toFixed(1)}×</b>
              <input type="range" min={0.6} max={1.6} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} className="range" />
            </label>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-2 text-[11px] text-emerald-300">{`<speak><prosody rate="${Math.round(rate * 100)}%">${text.slice(0, 40)}…</prosody></speak>`}</pre>
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500">
          Demonstração com a voz do próprio navegador, só para ilustrar. A Polly real tem várias vozes em português do Brasil.
        </p>
      </Stage>
    </ServiceFrame>
  );
}

/* ============================== Transcribe ============================== */
const CALL = [
  { t: 0.0, who: 'Atendente', w: 'VideoStreamX, boa tarde! Com quem eu falo?' },
  { t: 2.4, who: 'Cliente', w: 'Oi, aqui é a Fernanda. Quero cancelar meu plano premium.' },
  { t: 6.1, who: 'Atendente', w: 'Entendo. Posso oferecer três meses com cinquenta por cento de desconto?' },
  { t: 10.3, who: 'Cliente', w: 'Hum… tá bom, aceito o desconto.' },
];

export function Transcribe() {
  const { speed } = useSpeed();
  const [shown, setShown] = useState(0); // palavras exibidas
  const [playing, setPlaying] = useState(false);
  const words = CALL.flatMap((c, li) => c.w.split(' ').map((w) => ({ w, li })));
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => setShown((n) => {
      if (n >= words.length) { setPlaying(false); return n; }
      return n + 1;
    }), 220 / speed);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing, speed, words.length]);
  const lines = CALL.map((c, li) => ({ ...c, words: words.filter((x, i) => x.li === li && i < shown).map((x) => x.w) }));
  const done = shown >= words.length;

  return (
    <ServiceFrame icon="transcribe" name="Amazon Transcribe" what="Fala → texto (speech-to-text), com quem falou e quando"
      exam={<>"transcrever ligações / legendas / converter áudio em texto" → <b>Transcribe</b>. Para analisar o sentimento depois, junte com <b>Comprehend</b>; análise pronta de call center → <b>Transcribe Call Analytics</b>.</>}>
      <Stage>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={() => { if (done) setShown(0); setPlaying(!playing); }}>
            {playing ? <><Square className="h-4 w-4" /> Pausar</> : <><Play className="h-4 w-4" /> {done ? 'Repetir' : 'Tocar ligação'}</>}
          </button>
          <div className="flex h-10 flex-1 items-center gap-[2px] rounded-xl border border-slate-200 bg-white px-2">
            {Array.from({ length: 90 }).map((_, i) => {
              const played = i / 90 < shown / words.length;
              return <div key={i} className="flex-1 rounded-full" style={{ height: `${20 + ((i * 53) % 70)}%`, background: played ? 'var(--accent)' : '#CBD5E1' }} />;
            })}
          </div>
          <span className="font-mono text-xs text-slate-500">ligacao-4471.wav</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
          <div className="space-y-2 rounded-xl border-2 border-slate-200 bg-white p-4">
            {lines.filter((l) => l.words.length).map((l, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 text-sm">
                <span className="w-12 shrink-0 font-mono text-[11px] text-slate-400">{l.t.toFixed(1)}s</span>
                <span className={`w-20 shrink-0 text-xs font-bold ${l.who === 'Cliente' ? 'text-blue-700' : 'text-violet-700'}`}>{l.who}</span>
                <span className="text-slate-800">{l.words.join(' ')}{l.words.length < l.w.split(' ').length && <span className="animate-pulse text-slate-400"> ▌</span>}</span>
              </motion.div>
            ))}
            {shown === 0 && <p className="text-sm text-slate-400">A transcrição aparece aqui enquanto o áudio toca (modo streaming).</p>}
          </div>
          <div className="space-y-2 text-xs">
            {[
              ['Identificação de falantes', 'separa Atendente e Cliente'],
              ['Timestamps', 'início de cada fala'],
              ['Batch ou streaming', 'arquivo no S3 ou áudio ao vivo'],
              ['Vocabulário customizado', 'nomes de filmes, termos da empresa'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-slate-200 bg-white p-2"><b className="text-ink">{k}</b><br /><span className="text-slate-500">{v}</span></div>
            ))}
          </div>
        </div>
      </Stage>
    </ServiceFrame>
  );
}

/* ============================== Translate ============================== */
const PT = 'Assista agora à nova temporada de Galáxia Perdida, uma produção VideoStreamX Originals.';
const OUT = {
  en: { plain: 'Watch now the new season of Lost Galaxy, a VideoStreamX Originals production.', term: 'Watch the new season of Galáxia Perdida now, a VideoStreamX Originals production.' },
  es: { plain: 'Mira ahora la nueva temporada de Galaxia Perdida, una producción VideoStreamX Originales.', term: 'Mira ahora la nueva temporada de Galáxia Perdida, una producción VideoStreamX Originals.' },
};

export function Translate() {
  const [lang, setLang] = useState<'en' | 'es'>('en');
  const [term, setTerm] = useState(false);
  const out = OUT[lang][term ? 'term' : 'plain'];
  return (
    <ServiceFrame icon="translate" name="Amazon Translate" what="Tradução automática neural entre idiomas"
      exam={<>"traduzir conteúdo / atender clientes em vários idiomas" → <b>Translate</b>. "manter nomes de marca e termos técnicos" → <b>custom terminology</b>.</>}>
      <Stage>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          {(['en', 'es'] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} className={`rounded-lg border-2 px-3 py-1 text-sm font-semibold ${lang === l ? 'accent-border accent-soft accent-text' : 'border-slate-200 bg-white text-slate-600'}`}>
              pt → {l === 'en' ? 'inglês' : 'espanhol'}
            </button>
          ))}
          <label className="ml-2 flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={term} onChange={(e) => setTerm(e.target.checked)} className="h-5 w-5" />
            Custom terminology (manter "Galáxia Perdida" e "VideoStreamX Originals")
          </label>
        </div>
        <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <TextBox title="Português (origem)">{PT}</TextBox>
          <AwsNode icon="translate" label="Translate" size={36} status="done" />
          <AnimatePresence mode="wait">
            <motion.div key={lang + term} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <TextBox title={lang === 'en' ? 'Inglês' : 'Espanhol'} tone={term ? 'good' : 'neutral'}>{out}</TextBox>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-4">
          {term
            ? <Callout tone="success">Com a terminologia, o título da série e a marca ficam exatamente como a empresa quer.</Callout>
            : <Callout tone="warn">Sem terminologia, o tradutor traduziu o nome da série e da marca, o que nem sempre é desejado.</Callout>}
        </div>
        <p className="mt-2 text-[11px] text-slate-500">Preço de referência: US$ 15 por 1 milhão de caracteres (tradução padrão). Traduções da demo são ilustrativas.</p>
      </Stage>
    </ServiceFrame>
  );
}

/* ============================== Lex ============================== */
const LEX = [
  { who: 'user', t: 'Oi, quero mudar meu plano' },
  { who: 'bot', t: 'Claro! Para qual plano você quer mudar: Básico, Padrão ou Premium?', intent: 'MudarPlano', slots: { plano: '?', inicio: '?' } },
  { who: 'user', t: 'Premium' },
  { who: 'bot', t: 'A partir de quando? Pode ser hoje ou no próximo ciclo.', intent: 'MudarPlano', slots: { plano: 'Premium', inicio: '?' } },
  { who: 'user', t: 'No próximo ciclo' },
  { who: 'bot', t: 'Confirma a mudança para o Premium no próximo ciclo?', intent: 'MudarPlano', slots: { plano: 'Premium', inicio: 'próximo ciclo' } },
  { who: 'user', t: 'Sim' },
  { who: 'bot', t: 'Pronto! Seu plano muda para Premium em 05/01. ✓', intent: 'MudarPlano', slots: { plano: 'Premium', inicio: 'próximo ciclo' }, lambda: true },
];
const LEX_STEPS = ['# Bot do Amazon Lex com a intenção MudarPlano', ...LEX.map((m) => (m.who === 'user' ? `Usuário: ${m.t}` : `Bot: ${m.t}`))];

export function Lex() {
  const d = useStepDemo(LEX_STEPS, 1500);
  const shown = LEX.slice(0, d.step);
  const last = [...shown].reverse().find((m) => m.who === 'bot') as (typeof LEX)[number] | undefined;
  return (
    <ServiceFrame icon="lex" name="Amazon Lex" what="Chatbots de voz e texto com intenções (intents) e campos (slots)"
      exam={<>"chatbot / URA que entende a intenção e coleta dados" → <b>Lex</b>. Ele cuida do diálogo; quem executa a ação é uma <b>Lambda</b>. Para respostas livres sobre documentos, use um FM com RAG.</>}>
      <div className="mb-3">{d.controls}</div>
      <Stage>
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="flex h-80 flex-col gap-2 overflow-y-auto rounded-xl border-2 border-slate-200 bg-white p-4">
            {shown.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.who === 'user' ? 'self-end bg-blue-600 text-white' : 'self-start bg-slate-100 text-slate-800'}`}>
                {m.t}
              </motion.div>
            ))}
            {d.step === 0 && <p className="m-auto text-sm text-slate-400">Clique em Iniciar para ver a conversa.</p>}
          </div>
          <div className="space-y-3">
            <div className="rounded-xl border-2 accent-border bg-white p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Intent reconhecida</p>
              <p className="font-mono text-sm font-bold accent-text">{last?.intent ?? '—'}</p>
              <p className="mt-2 text-[11px] font-semibold uppercase text-slate-500">Slots</p>
              {last?.slots ? Object.entries(last.slots).map(([k, v]) => (
                <div key={k} className="flex justify-between font-mono text-sm">
                  <span className="text-slate-600">{k}</span>
                  <span className={v === '?' ? 'text-amber-600' : 'font-semibold text-emerald-700'}>{v === '?' ? 'falta perguntar' : v}</span>
                </div>
              )) : <p className="text-sm text-slate-400">—</p>}
            </div>
            <div className="flex items-center justify-center gap-2">
              <AwsNode icon="lex" label="Lex" size={30} status={d.step > 0 ? 'done' : 'idle'} />
              <Arrow active={!!last?.lambda} label="fulfillment" />
              <AwsNode icon="lambda" label="Lambda" sublabel="altera o plano" size={30} status={last?.lambda ? 'active' : 'idle'} />
            </div>
          </div>
        </div>
        <StepCaption>{d.label}</StepCaption>
      </Stage>
    </ServiceFrame>
  );
}

