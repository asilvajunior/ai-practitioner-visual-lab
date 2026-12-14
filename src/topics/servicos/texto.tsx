import { useState } from 'react';
import { motion } from 'framer-motion';
import { Stage } from '../../components/viz';
import { Callout } from '../../components/ui';
import { useStepDemo, StepCaption } from '../../components/demo';
import { ServiceFrame } from './frame';

/* ============================== Comprehend ============================== */
type Ent = { text: string; type: string };
const ENT_COLOR: Record<string, string> = {
  PERSON: '#2563EB', ORGANIZATION: '#7C3AED', DATE: '#D97706', LOCATION: '#059669', COMMERCIAL_ITEM: '#DB2777', QUANTITY: '#0891B2',
};
const REVIEWS = [
  {
    label: 'Avaliação negativa',
    text: 'Assinei o Premium da VideoStreamX em março e o app trava toda noite em São Paulo. Já liguei três vezes e a Juliana do suporte não resolveu.',
    sent: { Positive: 0.02, Negative: 0.93, Neutral: 0.04, Mixed: 0.01 },
    ents: [
      { text: 'Premium', type: 'COMMERCIAL_ITEM' }, { text: 'VideoStreamX', type: 'ORGANIZATION' }, { text: 'março', type: 'DATE' },
      { text: 'São Paulo', type: 'LOCATION' }, { text: 'três vezes', type: 'QUANTITY' }, { text: 'Juliana', type: 'PERSON' },
    ] as Ent[],
    keys: ['o app', 'toda noite', 'o suporte'],
  },
  {
    label: 'Avaliação mista',
    text: 'O catálogo da VideoStreamX é ótimo, mas o preço subiu demais em janeiro.',
    sent: { Positive: 0.31, Negative: 0.22, Neutral: 0.05, Mixed: 0.42 },
    ents: [{ text: 'VideoStreamX', type: 'ORGANIZATION' }, { text: 'janeiro', type: 'DATE' }] as Ent[],
    keys: ['o catálogo', 'o preço'],
  },
];
const PII_TEXT = 'Hi, I am Laura Smith. My card 4111 1111 1111 1111 was charged twice. Call me at 555-0142 or email laura@example.com.';
const PII = [
  { text: 'Laura Smith', type: 'NAME' }, { text: '4111 1111 1111 1111', type: 'CREDIT_DEBIT_NUMBER' }, { text: '555-0142', type: 'PHONE' }, { text: 'laura@example.com', type: 'EMAIL' },
];

function highlight(text: string, ents: { text: string; type: string }[], render: (e: { text: string; type: string }, k: number) => JSX.Element) {
  const parts: (string | JSX.Element)[] = [];
  let rest = text;
  let k = 0;
  while (rest.length) {
    let best: { i: number; e: { text: string; type: string } } | null = null;
    for (const e of ents) {
      const i = rest.indexOf(e.text);
      if (i >= 0 && (!best || i < best.i)) best = { i, e };
    }
    if (!best) { parts.push(rest); break; }
    parts.push(rest.slice(0, best.i));
    parts.push(render(best.e, k++));
    rest = rest.slice(best.i + best.e.text.length);
  }
  return parts;
}

export function Comprehend() {
  const [mode, setMode] = useState<0 | 1 | 2>(0);
  const [mask, setMask] = useState(false);
  const r = REVIEWS[mode === 2 ? 0 : mode];
  return (
    <ServiceFrame icon="comprehend" name="Amazon Comprehend" what="NLP pronto: sentimento, entidades, frases-chave, idioma e PII"
      exam={<>"analisar sentimento de avaliações / extrair entidades de textos" → <b>Comprehend</b>. "encontrar PII em <b>texto</b>" → Comprehend; "encontrar PII em <b>buckets S3</b>" → <b>Macie</b>; "bloquear PII na conversa do chatbot" → <b>Guardrails</b>.</>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {['Avaliação negativa', 'Avaliação mista', 'Detectar PII'].map((l, i) => (
          <button key={l} onClick={() => setMode(i as 0 | 1 | 2)} className={`rounded-lg border-2 px-3 py-1 text-sm font-semibold ${mode === i ? 'accent-border accent-soft accent-text' : 'border-slate-200 bg-white text-slate-600'}`}>{l}</button>
        ))}
      </div>
      <Stage>
        {mode < 2 ? (
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Entidades detectadas · idioma: pt (99%)</p>
              <p className="rounded-xl border-2 border-slate-200 bg-white p-4 text-[15px] leading-loose text-slate-800">
                {highlight(r.text, r.ents, (e, k) => (
                  <motion.span key={k} initial={{ backgroundColor: '#fff' }} animate={{ backgroundColor: ENT_COLOR[e.type] + '22' }}
                    className="rounded px-1 font-semibold" style={{ color: ENT_COLOR[e.type], border: `1.5px solid ${ENT_COLOR[e.type]}` }}>
                    {e.text}<sub className="ml-1 text-[9px] font-bold">{e.type}</sub>
                  </motion.span>
                ))}
              </p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Frases-chave</p>
              <div className="mt-1 flex flex-wrap gap-1.5">{r.keys.map((k) => <span key={k} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">{k}</span>)}</div>
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sentimento</p>
              {Object.entries(r.sent).map(([k, v]) => {
                const col = { Positive: '#059669', Negative: '#DC2626', Neutral: '#64748B', Mixed: '#D97706' }[k]!;
                const top = v === Math.max(...Object.values(r.sent));
                return (
                  <div key={k}>
                    <div className="flex justify-between text-sm"><span className={top ? 'font-bold' : ''} style={{ color: col }}>{k.toUpperCase()}</span><span className="font-mono text-xs">{(v * 100).toFixed(0)}%</span></div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><motion.div className="h-full rounded-full" style={{ background: col }} initial={{ width: 0 }} animate={{ width: `${v * 100}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={mask} onChange={(e) => setMask(e.target.checked)} className="h-5 w-5" /> Mascarar (redaction)
            </label>
            <p className="rounded-xl border-2 border-slate-200 bg-white p-4 text-[15px] leading-loose text-slate-800">
              {highlight(PII_TEXT, PII, (e, k) => (
                <span key={k} className="rounded border-[1.5px] border-rose-500 bg-rose-50 px-1 font-semibold text-rose-700">
                  {mask ? `[${e.type}]` : e.text}{!mask && <sub className="ml-1 text-[9px]">{e.type}</sub>}
                </span>
              ))}
            </p>
            <Callout tone="warn">A detecção de PII do Comprehend funciona em inglês e espanhol, por isso o exemplo está em inglês.</Callout>
          </div>
        )}
      </Stage>
    </ServiceFrame>
  );
}

/* ============================== Textract ============================== */
const TX_STEPS = [
  '# Nota fiscal escaneada (imagem/PDF) enviada ao Textract',
  '1. Detect text (OCR): encontra cada linha e palavra, com posição ✓',
  '2. Forms: entende pares chave → valor ✓',
  '3. Tables: reconstrói a tabela linha por linha ✓',
  '4. Resultado em JSON, pronto para gravar no banco ou mandar a um FM ✓',
];
const KV = [['Fornecedor', 'Estúdio Aurora Ltda.'], ['CNPJ', '12.345.678/0001-90'], ['Data de emissão', '02/12/2026'], ['Vencimento', '30/12/2026']];
const ROWS = [['Licença Galáxia Perdida T2', '1', 'R$ 320.000,00'], ['Dublagem (espanhol)', '1', 'R$ 48.000,00'], ['Legendas (12 idiomas)', '1', 'R$ 12.000,00']];

export function Textract() {
  const d = useStepDemo(TX_STEPS, 1800);
  const s = d.step;
  const box = (on: boolean, color: string) => (on ? { outline: `2px solid ${color}`, background: color + '14' } : {});
  return (
    <ServiceFrame icon="textract" name="Amazon Textract" what="Extrai texto, formulários e tabelas de documentos (vai além do OCR)"
      exam={<>"extrair dados de formulários, notas fiscais e tabelas escaneadas" → <b>Textract</b>. Só ler o texto de uma foto de cena (placa, camiseta) → <b>Rekognition DetectText</b>.</>}>
      <div className="mb-3">{d.controls}</div>
      <Stage>
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div className="rotate-[-0.6deg] rounded-lg border border-slate-300 bg-[#FFFEF8] p-5 font-serif text-[13px] text-slate-800 shadow-md">
            <p className="mb-3 text-center text-base font-bold tracking-wide" style={box(s >= 1, '#64748B')}>NOTA FISCAL DE SERVIÇOS</p>
            <div className="mb-3 grid grid-cols-2 gap-x-4 gap-y-1">
              {KV.map(([k, v]) => (
                <p key={k}>
                  <span style={box(s >= 2, '#2563EB')}>{k}:</span>{' '}
                  <span style={box(s >= 2, '#059669')}>{v}</span>
                </p>
              ))}
            </div>
            <table className="w-full border-collapse text-[12px]" style={box(s >= 3, '#D97706')}>
              <thead><tr className="border-b border-slate-400"><th className="text-left">Descrição</th><th>Qtd</th><th className="text-right">Valor</th></tr></thead>
              <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-dotted border-slate-300">{r.map((c, i) => <td key={i} className={i === 2 ? 'text-right' : i === 1 ? 'text-center' : ''}>{c}</td>)}</tr>)}</tbody>
            </table>
            <p className="mt-2 text-right font-bold" style={box(s >= 2, '#059669')}>Total: R$ 380.000,00</p>
          </div>
          <pre className="max-h-[340px] overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-900 p-3 text-[11.5px] leading-relaxed text-emerald-300">
{s === 0 ? '// resultado aparece aqui' : ''}
{s >= 1 ? `"Blocks": [ { "BlockType": "LINE", "Text": "NOTA FISCAL DE SERVIÇOS", "Confidence": 99.6 }, … ]\n` : ''}
{s >= 2 ? `\n"KeyValues": {\n${KV.map(([k, v]) => `  "${k}": "${v}"`).join(',\n')},\n  "Total": "R$ 380.000,00"\n}\n` : ''}
{s >= 3 ? `\n"Table": [\n${ROWS.map((r) => `  ["${r.join('", "')}"]`).join(',\n')}\n]` : ''}
          </pre>
        </div>
        <StepCaption>{d.label}</StepCaption>
        <p className="mt-2 text-center text-[11px] text-slate-500">Forms funciona em português; Queries, notas de despesa (AnalyzeExpense) e documentos de identidade só em inglês. JSON simplificado.</p>
      </Stage>
    </ServiceFrame>
  );
}
