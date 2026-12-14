import { useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutGrid } from 'lucide-react';
import type { Topic } from '../../types';
import { Panel, SectionTitle } from '../../components/ui';
import { ExamTip } from '../../components/demo';
import { AwsIcon, type AwsIconName } from '../../components/aws';
import { Polly, Transcribe, Translate, Lex } from './voz';
import { Comprehend, Textract } from './texto';
import { Rekognition, Personalize } from './visao';

const MAP: { input: string; out: string; svc: string; icon: AwsIconName }[] = [
  { input: '📝 Texto', out: '🔊 Fala', svc: 'Polly', icon: 'polly' },
  { input: '🎙️ Fala', out: '📝 Texto', svc: 'Transcribe', icon: 'transcribe' },
  { input: '📝 Texto (idioma A)', out: '📝 Texto (idioma B)', svc: 'Translate', icon: 'translate' },
  { input: '📝 Texto', out: '😊 Sentimento, entidades, PII', svc: 'Comprehend', icon: 'comprehend' },
  { input: '📄 Documento escaneado', out: '🗂️ Campos e tabelas', svc: 'Textract', icon: 'textract' },
  { input: '🖼️ Imagem / vídeo', out: '🏷️ Objetos, rostos, moderação', svc: 'Rekognition', icon: 'rekognition' },
  { input: '💬 Conversa', out: '🎯 Intenção + ação', svc: 'Lex', icon: 'lex' },
  { input: '📊 Histórico de uso', out: '⭐ Recomendações', svc: 'Personalize', icon: 'personalize' },
];

function Mapa() {
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Serviços de IA prontos: você chama uma API, sem treinar modelo. Pense em 'o que entra' e 'o que sai'.">Mapa: entrada → serviço → saída</SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          {MAP.map((m, i) => (
            <motion.div key={m.svc} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <span className="text-right text-sm text-slate-700">{m.input}</span>
              <span className="flex flex-col items-center"><AwsIcon name={m.icon} size={34} /><b className="text-xs text-ink">{m.svc}</b></span>
              <span className="text-sm text-slate-700">{m.out}</span>
            </motion.div>
          ))}
        </div>
      </Panel>
      <ExamTip>
        Na prova, a pergunta quase sempre descreve <b>o que entra e o que sai</b>. Identifique os dois e o serviço aparece.
        Se precisar <b>gerar</b> conteúdo novo (resumir, redigir, conversar livremente), aí é <b>Bedrock</b>.
      </ExamTip>
    </div>
  );
}

const QUIZ: { q: string; a: string }[] = [
  { q: 'Gerar legendas automáticas para os vídeos do catálogo.', a: 'Transcribe' },
  { q: 'Ler em voz alta as notícias do blog para quem está dirigindo.', a: 'Polly' },
  { q: 'Classificar milhares de avaliações como positivas ou negativas.', a: 'Comprehend' },
  { q: 'Extrair CNPJ, valores e itens de notas fiscais escaneadas.', a: 'Textract' },
  { q: 'Bloquear fotos de perfil com conteúdo impróprio.', a: 'Rekognition' },
  { q: 'Mostrar "porque você assistiu X" na tela inicial.', a: 'Personalize' },
  { q: 'Atendimento por URA que entende "quero segunda via do boleto".', a: 'Lex' },
  { q: 'Publicar o mesmo FAQ em inglês, espanhol e francês.', a: 'Translate' },
];
const OPTS = ['Polly', 'Transcribe', 'Translate', 'Comprehend', 'Textract', 'Rekognition', 'Lex', 'Personalize'];

function Quiz() {
  const [ans, setAns] = useState<Record<number, string>>({});
  const n = Object.keys(ans).length;
  const ok = QUIZ.filter((x, i) => ans[i] === x.a).length;
  return (
    <div className="space-y-3">
      {QUIZ.map((x, i) => {
        const got = ans[i];
        return (
          <Panel key={i} className="!p-4">
            <p className="mb-2 text-sm font-medium text-ink">{i + 1}. {x.q}</p>
            <div className="flex flex-wrap gap-1.5">
              {OPTS.map((o) => {
                const right = o === x.a, picked = got === o;
                return (
                  <button key={o} onClick={() => setAns({ ...ans, [i]: o })}
                    className={`rounded-lg border-2 px-2.5 py-1 text-xs font-semibold ${got ? (right ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : picked ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-300') : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
                    {o}
                  </button>
                );
              })}
            </div>
          </Panel>
        );
      })}
      {n > 0 && (
        <div className="flex items-center gap-3">
          <p className="text-sm font-semibold text-slate-700">Acertos: {ok}/{n}</p>
          <button className="btn btn-ghost" onClick={() => setAns({})}>Recomeçar</button>
        </div>
      )}
    </div>
  );
}

export const servicos: Topic = {
  id: 'servicos-de-ia',
  title: 'Serviços de IA da AWS',
  subtitle: 'O que cada serviço pronto faz, em uma demo curta',
  description: 'Polly fala, Transcribe escuta, Translate traduz, Comprehend entende, Textract lê documentos, Rekognition vê, Lex conversa e Personalize recomenda.',
  Icon: LayoutGrid,
  aws: 'ai-category',
  module: 'Módulo 3',
  accent: '#0891B2',
  category: 'Serviços de IA da AWS',
  tabs: [
    { id: 'mapa', label: 'Mapa', Component: Mapa },
    { id: 'polly', label: 'Polly', Component: Polly },
    { id: 'transcribe', label: 'Transcribe', Component: Transcribe },
    { id: 'translate', label: 'Translate', Component: Translate },
    { id: 'comprehend', label: 'Comprehend', Component: Comprehend },
    { id: 'textract', label: 'Textract', Component: Textract },
    { id: 'rekognition', label: 'Rekognition', Component: Rekognition },
    { id: 'lex', label: 'Lex', Component: Lex },
    { id: 'personalize', label: 'Personalize', Component: Personalize },
    { id: 'quiz', label: 'Qual serviço?', Component: Quiz },
  ],
};
