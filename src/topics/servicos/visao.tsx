import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stage } from '../../components/viz';
import { Callout } from '../../components/ui';
import { ServiceFrame } from './frame';

/* ============================== Rekognition ============================== */
type Obj = { label: string; conf: number; x: number; y: number; w: number; h: number; emoji: string; size: number };
const SCENE: Obj[] = [
  { label: 'Pessoa', conf: 99.1, x: 14, y: 50, w: 22, h: 40, emoji: '🧍', size: 40 },
  { label: 'Cachorro', conf: 97.4, x: 40, y: 72, w: 22, h: 18, emoji: '🐕', size: 20 },
  { label: 'Carro', conf: 98.8, x: 84, y: 66, w: 36, h: 25, emoji: '🚗', size: 34 },
  { label: 'Árvore', conf: 92.3, x: 124, y: 30, w: 28, h: 30, emoji: '🌳', size: 30 },
];
const MODES = ['Rótulos (DetectLabels)', 'Texto (DetectText)', 'Moderação (DetectModerationLabels)'] as const;

export function Rekognition() {
  const [mode, setMode] = useState(0);
  return (
    <ServiceFrame icon="rekognition" name="Amazon Rekognition" what="Visão computacional pronta: objetos, rostos, texto e moderação em imagens e vídeos"
      exam={<>"identificar objetos / rostos / conteúdo impróprio em imagens e vídeos" → <b>Rekognition</b>. Documentos com formulários e tabelas → <b>Textract</b>. Objetos específicos do seu negócio (ex.: suas peças) → <b>Custom Labels</b>.</>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {MODES.map((m, i) => (
          <button key={m} onClick={() => setMode(i)} className={`rounded-lg border-2 px-3 py-1 text-sm font-semibold ${mode === i ? 'accent-border accent-soft accent-text' : 'border-slate-200 bg-white text-slate-600'}`}>{m}</button>
        ))}
      </div>
      <Stage>
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <svg viewBox="0 0 160 100" className="w-full rounded-xl border-2 border-slate-200">
            <rect width="160" height="55" fill="#BAE6FD" /><rect y="55" width="160" height="45" fill="#BBF7D0" />
            {SCENE.map((o) => (
              <text key={o.label} x={o.x + o.w / 2} y={o.y + o.h - 1} fontSize={o.size} textAnchor="middle">{o.emoji}</text>
            ))}
            <rect x="58" y="14" width="50" height="11" rx="1.5" fill="#fff" stroke="#CBD5E1" strokeWidth="0.4" />
            <text x="83" y="21.5" fontSize="5.5" fontWeight="900" textAnchor="middle" fill="#1E293B" letterSpacing="0.4">PET SHOP ABERTO</text>
            <AnimatePresence>
              {mode === 0 && SCENE.map((o, i) => (
                <motion.g key={o.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.25 }}>
                  <rect x={o.x} y={o.y} width={o.w} height={o.h} rx="1.5" fill="none" stroke="var(--accent)" strokeWidth="0.9" />
                  <rect x={o.x} y={o.y - 6} width={o.label.length * 2.6 + 15} height="6" rx="1" fill="var(--accent)" />
                  <text x={o.x + 1.5} y={o.y - 1.6} fontSize="4" fontWeight="700" fill="#fff">{o.label} {o.conf}%</text>
                </motion.g>
              ))}
              {mode === 1 && (
                <motion.g key="txt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <rect x="56.5" y="12.5" width="53" height="14" rx="1.5" fill="none" stroke="#2563EB" strokeWidth="0.9" />
                  <rect x="56.5" y="27.5" width="54" height="6" rx="1" fill="#2563EB" />
                  <text x="58" y="31.9" fontSize="4" fontWeight="700" fill="#fff">"PET SHOP ABERTO" 98,9%</text>
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
          <div className="space-y-2">
            {mode === 0 && SCENE.map((o, i) => (
              <motion.div key={o.label} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.25 }} className="rounded-lg border border-slate-200 bg-white p-2">
                <div className="flex justify-between text-sm"><b className="text-ink">{o.label}</b><span className="font-mono text-xs">{o.conf}%</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${o.conf}%`, background: 'var(--accent)' }} /></div>
              </motion.div>
            ))}
            {mode === 0 && <p className="text-xs text-slate-500">Também devolve rótulos da cena inteira: "Rua", "Ao ar livre", "Animal de estimação".</p>}
            {mode === 1 && <Callout tone="info">Lê texto que aparece em fotos e vídeos (placas, camisetas, telas). Para documentos, use Textract.</Callout>}
            {mode === 2 && (
              <>
                <div className="rounded-lg border-2 border-emerald-400 bg-emerald-50 p-3 text-sm text-emerald-800"><b>Nenhum rótulo de moderação</b> acima do limite de confiança: imagem liberada ✓</div>
                <Callout tone="tip">Em um app com fotos de usuários, imagens com rótulos como violência ou nudez vão para revisão humana ou são bloqueadas.</Callout>
              </>
            )}
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500">Cena desenhada e resultados ilustrativos. Preço de referência: US$ 0,001 por imagem (1ª faixa).</p>
      </Stage>
    </ServiceFrame>
  );
}

/* ============================== Personalize ============================== */
const TITLES: Record<string, { e: string; g: string }> = {
  'Galáxia Perdida': { e: '🚀', g: 'ficção' }, 'Planeta 9': { e: '🪐', g: 'ficção' }, 'Robôs de Marte': { e: '🤖', g: 'ficção' }, 'Código Estelar': { e: '🛰️', g: 'ficção' },
  'Cozinha de Vó': { e: '🍲', g: 'culinária' }, 'Chef em 15 min': { e: '🍳', g: 'culinária' }, 'Doces do Mundo': { e: '🧁', g: 'culinária' }, 'Feira Livre': { e: '🥕', g: 'culinária' },
  'Turma do Parque': { e: '🧸', g: 'infantil' }, 'Dino Amigos': { e: '🦕', g: 'infantil' }, 'Cores e Sons': { e: '🎨', g: 'infantil' }, 'Bolhas Mágicas': { e: '🫧', g: 'infantil' },
};
const USERS = [
  { name: 'Ana', hist: ['Galáxia Perdida', 'Planeta 9', 'Cozinha de Vó'], recs: [['Robôs de Marte', 0.91], ['Código Estelar', 0.87], ['Chef em 15 min', 0.42]] },
  { name: 'Bruno', hist: ['Chef em 15 min', 'Doces do Mundo', 'Cozinha de Vó'], recs: [['Feira Livre', 0.93], ['Galáxia Perdida', 0.31], ['Dino Amigos', 0.12]] },
  { name: 'Família Lima', hist: ['Turma do Parque', 'Dino Amigos', 'Doces do Mundo'], recs: [['Cores e Sons', 0.9], ['Bolhas Mágicas', 0.88], ['Chef em 15 min', 0.35]] },
] as const;

export function Personalize() {
  const [u, setU] = useState(0);
  const user = USERS[u];
  return (
    <ServiceFrame icon="personalize" name="Amazon Personalize" what="Recomendações personalizadas com a mesma tecnologia da Amazon.com, sem montar o modelo"
      exam={<>"recomendar produtos / filmes com base no histórico do usuário" → <b>Personalize</b>. Precisa de dados de interação (quem viu/comprou o quê).</>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {USERS.map((x, i) => (
          <button key={x.name} onClick={() => setU(i)} className={`rounded-lg border-2 px-3 py-1 text-sm font-semibold ${u === i ? 'accent-border accent-soft accent-text' : 'border-slate-200 bg-white text-slate-600'}`}>👤 {x.name}</button>
        ))}
      </div>
      <Stage>
        <div className="grid items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Histórico de {user.name} (interações)</p>
            <div className="grid grid-cols-3 gap-2">
              {user.hist.map((t) => (
                <motion.div key={user.name + t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-slate-200 bg-white p-2 text-center">
                  <p className="text-3xl">{TITLES[t].e}</p><p className="text-[11px] font-semibold text-ink">{t}</p><p className="text-[10px] text-slate-400">{TITLES[t].g}</p>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <img src="/aws/personalize.svg" alt="" width={44} height={44} />
            <span className="text-xs font-semibold text-slate-600">GetRecommendations</span>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Recomendado para {user.name}</p>
            <div className="space-y-2">
              {user.recs.map(([t, sc], i) => (
                <motion.div key={user.name + t} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.15 }}
                  className="flex items-center gap-3 rounded-xl border-2 bg-white p-2" style={{ borderColor: i === 0 ? 'var(--accent)' : '#E2E8F0' }}>
                  <span className="text-2xl">{TITLES[t].e}</span>
                  <span className="flex-1 text-sm font-semibold text-ink">{t}</span>
                  <span className="font-mono text-xs text-slate-500">score {sc.toFixed(2)}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500">Mínimo para treinar: 1.000 interações e 25 usuários com 2+ interações (recomendado bem mais). Recomendações ilustrativas.</p>
      </Stage>
    </ServiceFrame>
  );
}
