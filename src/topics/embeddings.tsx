import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Orbit } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { Characteristics, KeyDifferences } from '../components/InfoBlocks';
import { ExamTip } from '../components/demo';

/** Vetores 2D didáticos (embeddings reais têm centenas/milhares de dimensões). */
const POINTS = [
  { w: 'cachorro', x: 14, y: 14, g: 'Animais' }, { w: 'gato', x: 30, y: 10, g: 'Animais' }, { w: 'filhote', x: 10, y: 28, g: 'Animais' }, { w: 'veterinário', x: 33, y: 27, g: 'Animais' },
  { w: 'carro', x: 70, y: 11, g: 'Veículos' }, { w: 'moto', x: 88, y: 15, g: 'Veículos' }, { w: 'pneu', x: 66, y: 29, g: 'Veículos' }, { w: 'oficina', x: 87, y: 31, g: 'Veículos' },
  { w: 'pizza', x: 12, y: 71, g: 'Comida' }, { w: 'lasanha', x: 29, y: 87, g: 'Comida' }, { w: 'restaurante', x: 11, y: 89, g: 'Comida' }, { w: 'receita', x: 31, y: 69, g: 'Comida' },
  { w: 'servidor', x: 69, y: 69, g: 'Cloud' }, { w: 'nuvem AWS', x: 89, y: 73, g: 'Cloud' }, { w: 'Lambda', x: 68, y: 89, g: 'Cloud' }, { w: 'banco de dados', x: 87, y: 91, g: 'Cloud' },
];
const GROUP_COLOR: Record<string, string> = { Animais: '#059669', Veículos: '#2563EB', Comida: '#D97706', Cloud: '#7C3AED' };
const QUERIES = [
  { q: 'meu pet está doente', x: 25, y: 37 },
  { q: 'trocar o óleo do carro', x: 75, y: 21 },
  { q: 'jantar italiano', x: 20, y: 79 },
  { q: 'hospedar minha API', x: 78, y: 80 },
  { q: 'comida de cachorro', x: 18, y: 52 },
];

function Espaco() {
  const [qi, setQi] = useState(0);
  const q = QUERIES[qi];
  const ranked = useMemo(
    () => POINTS.map((p) => ({ ...p, d: Math.hypot(p.x - q.x, p.y - q.y) })).sort((a, b) => a.d - b.d),
    [q],
  );
  const top = ranked.slice(0, 3);
  const isTop = (w: string) => top.some((t) => t.w === w);

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Cada texto vira um vetor de números. Textos com significado parecido ficam PERTO no espaço.">
          O espaço de embeddings
        </SectionTitle>
        <div className="mb-4 flex flex-wrap gap-2">
          {QUERIES.map((x, i) => (
            <button key={x.q} onClick={() => setQi(i)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${i === qi ? 'accent-border accent-soft accent-text font-semibold border-2' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}>
              🔎 {x.q}
            </button>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <Stage className="!p-3">
            <svg viewBox="0 0 100 100" className="aspect-square w-full max-h-[520px]">
              {[20, 40, 60, 80].map((v) => (
                <g key={v}>
                  <line x1={v} y1={0} x2={v} y2={100} stroke="#E2E8F0" strokeWidth={0.2} />
                  <line x1={0} y1={v} x2={100} y2={v} stroke="#E2E8F0" strokeWidth={0.2} />
                </g>
              ))}
              {top.map((t) => (
                <motion.line key={q.q + t.w} x1={q.x} y1={q.y} x2={t.x} y2={t.y} stroke="var(--accent)" strokeWidth={0.5}
                  strokeDasharray="1.5 1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
              ))}
              {POINTS.map((p) => (
                <g key={p.w} opacity={isTop(p.w) ? 1 : 0.55}>
                  <circle cx={p.x} cy={p.y} r={isTop(p.w) ? 2.2 : 1.5} fill={GROUP_COLOR[p.g]} />
                  <text x={p.x} y={p.y - 3} textAnchor="middle" fontSize={3} fontWeight={isTop(p.w) ? 700 : 500} fill="#1E293B" stroke="#F8FAFC" strokeWidth={0.8} paintOrder="stroke">{p.w}</text>
                </g>
              ))}
              <motion.g animate={{ x: 0 }} key={q.q}>
                <motion.circle cx={q.x} cy={q.y} r={2.6} fill="#DC2626" initial={{ scale: 0 }} animate={{ scale: 1 }} />
                <text x={q.x} y={q.y + 6} textAnchor="middle" fontSize={3} fontWeight={700} fill="#DC2626" stroke="#F8FAFC" strokeWidth={0.8} paintOrder="stroke">consulta</text>
              </motion.g>
            </svg>
          </Stage>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Mais parecidos (top-3)</p>
            {top.map((t, i) => (
              <motion.div key={q.q + t.w} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
                <span className="font-semibold text-ink">{i + 1}. {t.w}</span>
                <span className="font-mono text-xs text-slate-500">dist {t.d.toFixed(1)}</span>
              </motion.div>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              {Object.entries(GROUP_COLOR).map(([g, c]) => (
                <span key={g} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} /> {g}
                </span>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Repare em "comida de cachorro": ela cai <b>entre</b> Animais e Comida. O vetor guarda o significado, não as palavras.
            </p>
          </div>
        </div>
      </Panel>
      <Characteristics
        items={[
          'Embedding = lista de números (vetor) que representa o significado de um texto, imagem ou áudio.',
          'Gerados por um modelo de embeddings (ex.: Amazon Titan Text Embeddings, Cohere Embed no Bedrock).',
          'Distância/similaridade (ex.: cosseno) mede o quão parecidos dois textos são.',
          'Guardados em um banco vetorial: OpenSearch, Aurora/RDS PostgreSQL com pgvector, Neptune, S3 Vectors.',
          'Aqui são 2 dimensões só para caber na tela; modelos reais usam centenas ou milhares.',
        ]}
      />
      <ExamTip>
        "busca semântica", "encontrar documentos com significado parecido" → <b>embeddings + banco vetorial</b>. Bancos
        vetoriais citados no guia: OpenSearch, Aurora, Neptune, RDS for PostgreSQL.
      </ExamTip>
    </div>
  );
}

/* ===================== Palavra-chave x semântica ===================== */
const DOCS = [
  { id: 'D1', t: 'Política de encerramento de plano: o cliente pode interromper a assinatura a qualquer momento, sem multa no plano mensal.', sem: 0.91 },
  { id: 'D2', t: 'Como alterar a forma de pagamento cadastrada na sua conta.', sem: 0.42 },
  { id: 'D3', t: 'Lista de filmes que saem do catálogo neste mês.', sem: 0.18 },
  { id: 'D4', t: 'Para cancelar um download offline, toque no ícone de lixeira.', sem: 0.35 },
];
const QUERY = 'quero cancelar minha assinatura';

function Busca() {
  const qWords = QUERY.toLowerCase().split(' ');
  const kw = DOCS.map((d) => ({ ...d, hits: qWords.filter((w) => w.length > 3 && d.t.toLowerCase().includes(w)) }))
    .sort((a, b) => b.hits.length - a.hits.length);
  const sem = [...DOCS].sort((a, b) => b.sem - a.sem);
  const hl = (t: string, hits: string[]) =>
    t.split(' ').map((w, i) => {
      const hit = hits.some((h) => w.toLowerCase().includes(h));
      return <span key={i} className={hit ? 'rounded bg-amber-200 px-0.5' : ''}>{w} </span>;
    });

  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint={`Pergunta do cliente: "${QUERY}"`}>Busca por palavra-chave × busca semântica</SectionTitle>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-amber-700">Palavra-chave (texto igual)</p>
            <div className="space-y-2">
              {kw.map((d, i) => (
                <div key={d.id} className={`rounded-xl border-2 bg-white p-3 text-sm ${i === 0 ? 'border-rose-400' : 'border-slate-200'}`}>
                  <p className="mb-1 text-xs font-semibold text-slate-500">#{i + 1} · {d.id} · {d.hits.length} palavra(s) igual(is)</p>
                  {hl(d.t, d.hits)}
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs font-semibold text-rose-600">✕ O 1º lugar fala de "cancelar download": a palavra bate, o assunto não.</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold accent-text">Semântica (embeddings)</p>
            <div className="space-y-2">
              {sem.map((d, i) => (
                <div key={d.id} className={`rounded-xl border-2 bg-white p-3 text-sm ${i === 0 ? 'border-emerald-500' : 'border-slate-200'}`}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>#{i + 1} · {d.id}</span>
                    <span className="font-mono">similaridade {d.sem.toFixed(2)}</span>
                  </div>
                  {d.t}
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div className="h-full rounded-full" style={{ background: 'var(--accent)' }} initial={{ width: 0 }} animate={{ width: `${d.sem * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs font-semibold text-emerald-700">✓ Acha "encerramento de plano / interromper a assinatura" sem a palavra "cancelar".</p>
          </div>
        </div>
      </Panel>
      <KeyDifferences
        labelA="Palavra-chave"
        labelB="Semântica (vetorial)"
        rows={[
          { aspect: 'Compara', a: 'Palavras iguais', b: 'Significado (vetores próximos)' },
          { aspect: 'Sinônimos', a: 'Não entende', b: 'Entende' },
          { aspect: 'Precisa de', a: 'Índice de texto', b: 'Modelo de embeddings + banco vetorial' },
          { aspect: 'Uso típico', a: 'Códigos, nomes exatos, IDs', b: 'RAG, busca em documentos, recomendação' },
        ]}
      />
    </div>
  );
}

export const embeddings: Topic = {
  id: 'embeddings',
  title: 'Embeddings e Busca Semântica',
  subtitle: 'Significado transformado em números',
  description: 'Veja textos virarem pontos num mapa e a busca encontrar o significado, não a palavra.',
  Icon: Orbit,
  aws: 'opensearch',
  module: 'Módulos 5 e 6',
  accent: '#0891B2',
  category: 'Fundamentos de IA Generativa',
  tabs: [
    { id: 'espaco', label: 'Espaço vetorial', Component: Espaco },
    { id: 'busca', label: 'Palavra-chave × semântica', Component: Busca },
  ],
};
