import { motion, AnimatePresence } from 'framer-motion';
import { BookOpenText } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { Characteristics, WhenToUse, KeyDifferences } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, TextBox, ExamTip } from '../components/demo';
import { AwsNode, FlowArrowSafe as Arrow, GroupBox } from './_shared';

const DOC = [
  'Política de Reembolso VideoStreamX (rev. 2026).',
  'Planos mensais podem ser cancelados a qualquer momento, sem multa.',
  'Planos anuais têm reembolso proporcional em até 30 dias.',
  'Após 30 dias, o plano anual não é reembolsável.',
  'Pedidos de reembolso são feitos em Minha Conta > Pagamentos.',
  'O valor volta ao cartão em até 2 faturas.',
];
const CHUNKS = [
  { id: 'C1', lines: [0, 1], vec: [0.12, -0.4, 0.88] },
  { id: 'C2', lines: [2, 3], vec: [0.71, 0.05, -0.2] },
  { id: 'C3', lines: [4, 5], vec: [-0.33, 0.62, 0.1] },
];

/* ===================== Ingestão ===================== */
const ING = [
  '# Ingestão: preparar os documentos UMA vez (e a cada atualização)',
  '1. Documento da empresa é enviado ao Amazon S3 (fonte de dados)',
  '2. Knowledge Base faz o chunking: divide o texto em pedaços',
  '3. Cada chunk passa pelo modelo de embeddings → vira um vetor',
  '4. Vetores + texto original são gravados no banco vetorial ✓',
  '5. Documento mudou? Basta sincronizar de novo — o LLM NÃO é retreinado ✓',
];

function Ingestao() {
  const d = useStepDemo(ING, 1900);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Fase 1 · Ingestão</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <GroupBox label="Amazon Bedrock Knowledge Bases (RAG gerenciado)" color="#7C3AED">
            <div className="flex flex-wrap items-start justify-center gap-3">
              <AwsNode icon="s3" label="Amazon S3" sublabel="politica.pdf" status={s === 1 ? 'active' : s > 1 ? 'done' : 'idle'} />
              <Arrow active={s >= 2} />
              <div className="w-56">
                <p className="mb-1 text-center text-xs font-semibold text-ink">Chunking</p>
                <div className="space-y-1">
                  {CHUNKS.map((c, i) => (
                    <motion.div key={c.id} animate={{ opacity: s >= 2 ? 1 : 0.25, x: s >= 2 ? 0 : -8 }} transition={{ delay: s === 2 ? i * 0.25 : 0 }}
                      className="rounded-lg border-2 border-[#0891B2] bg-cyan-50 px-2 py-1 text-[10.5px] leading-snug text-slate-700">
                      <b className="text-cyan-800">{c.id}</b> {c.lines.map((l) => DOC[l]).join(' ')}
                    </motion.div>
                  ))}
                </div>
              </div>
              <Arrow active={s >= 3} />
              <AwsNode icon="bedrock" label="Modelo de embeddings" sublabel="ex.: Titan Text Embeddings" status={s === 3 ? 'active' : s > 3 ? 'done' : 'idle'} />
              <Arrow active={s >= 4} />
              <div className="flex flex-col items-center gap-2">
                <AwsNode icon="opensearch" label="Banco vetorial" sublabel="OpenSearch / Aurora / S3 Vectors" status={s === 4 ? 'active' : s > 4 ? 'done' : 'idle'} />
                <div className="space-y-1">
                  {CHUNKS.map((c, i) => (
                    <motion.div key={c.id} initial={false} animate={{ opacity: s >= 4 ? 1 : 0, y: s >= 4 ? 0 : 6 }} transition={{ delay: i * 0.2 }}
                      className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                      {c.id} [{c.vec.join(', ')}, …]
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </GroupBox>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      {d.log('Bastidores da ingestão')}
    </div>
  );
}

/* ===================== Consulta ===================== */
const Q = 'Assinei o plano anual há 45 dias. Posso pedir reembolso?';
const CONS = [
  '# Consulta: acontece a CADA pergunta do usuário',
  '1. Usuário faz a pergunta na aplicação',
  '2. A pergunta vira um vetor (mesmo modelo de embeddings)',
  '3. Busca no banco vetorial → chunk mais parecido: C2 ✓',
  '4. Aplicação monta o prompt aumentado: instruções + C2 + pergunta',
  '5. O LLM responde baseado no trecho recuperado',
  '6. Resposta volta com citação da fonte (politica.pdf) ✓',
];

function Consulta() {
  const d = useStepDemo(CONS, 2000);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Fase 2 · Recuperação + geração</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="flex flex-wrap items-start justify-center gap-3">
            <AwsNode icon="users" label="Usuário" status={s === 1 || s === 6 ? 'active' : 'idle'} />
            <Arrow active={s >= 1} />
            <AwsNode icon="lambda" label="Aplicação" sublabel="RetrieveAndGenerate" status={s === 4 ? 'active' : s >= 1 ? 'done' : 'idle'} />
            <Arrow active={s >= 2} />
            <AwsNode icon="bedrock" label="Embeddings" sublabel="pergunta → vetor" status={s === 2 ? 'active' : s > 2 ? 'done' : 'idle'} />
            <Arrow active={s >= 3} />
            <div className="flex flex-col items-center gap-2">
              <AwsNode icon="opensearch" label="Banco vetorial" sublabel="busca top-k" status={s === 3 ? 'active' : s > 3 ? 'done' : 'idle'} />
              <div className="flex gap-1">
                {CHUNKS.map((c) => (
                  <span key={c.id} className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${s >= 3 && c.id === 'C2' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {c.id}{s >= 3 && c.id === 'C2' ? ' 0.89' : ''}
                  </span>
                ))}
              </div>
            </div>
            <Arrow active={s >= 5} />
            <AwsNode icon="nova" label="LLM" sublabel="ex.: Amazon Nova Lite" status={s === 5 ? 'active' : s > 5 ? 'done' : 'idle'} />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <TextBox title="Prompt aumentado enviado ao LLM" tone={s >= 4 ? 'accent' : 'neutral'} mono>
              {s < 4 ? (
                <span className="text-slate-400">(aparece no passo 4)</span>
              ) : (
                <>
                  <span className="text-violet-700">Responda SÓ com base no contexto. Se não souber, diga que não sabe.</span>
                  {'\n\n'}
                  <span className="rounded bg-emerald-100 px-1 text-emerald-800">[Contexto C2] {CHUNKS[1].lines.map((l) => DOC[l]).join(' ')}</span>
                  {'\n\n'}
                  <span className="text-blue-700">Pergunta: {Q}</span>
                </>
              )}
            </TextBox>
            <TextBox title="Resposta" tone={s >= 6 ? 'good' : 'neutral'}>
              <AnimatePresence mode="wait">
                {s >= 5 ? (
                  <motion.div key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    Não. No plano anual o reembolso proporcional vale até 30 dias; com 45 dias ele não é mais reembolsável.
                    {s >= 6 && <span className="mt-2 block text-xs font-semibold text-emerald-700">📄 Fonte: politica.pdf (trecho C2)</span>}
                  </motion.div>
                ) : (
                  <motion.span key="b" className="text-slate-400">"{Q}"</motion.span>
                )}
              </AnimatePresence>
            </TextBox>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      {d.log('Bastidores da consulta')}
      <div className="grid gap-6 lg:grid-cols-2">
        <Characteristics
          items={[
            'RAG = Retrieval Augmented Generation: buscar trechos relevantes e colocá-los no prompt.',
            'O modelo não é treinado de novo: os pesos não mudam.',
            'Reduz alucinação e permite citar a fonte.',
            'No Bedrock, Knowledge Bases faz ingestão, chunking, embeddings, busca e citações de forma gerenciada.',
          ]}
        />
        <WhenToUse
          use={['Perguntas sobre documentos internos', 'Informação que muda com frequência', 'Precisa mostrar a fonte da resposta']}
          avoid={['Mudar estilo/tom do modelo (fine-tuning)', 'Tarefas que não dependem de documentos']}
        />
      </div>
    </div>
  );
}

/* ===================== Com x sem RAG ===================== */
function ComSem() {
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint={`Mesma pergunta, mesmo modelo: "${Q}"`}>Sem RAG × com RAG</SectionTitle>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <AwsNode icon="nova" label="Só o LLM" size={34} />
              <p className="text-sm text-slate-600">O modelo só conhece o que viu no treino. Não sabe nada da VideoStreamX.</p>
            </div>
            <TextBox title="Resposta" tone="bad">
              Sim! Você pode pedir reembolso integral em até 60 dias pelo e-mail suporte@videostreamx.com.
              <span className="mt-2 block text-xs font-bold text-rose-700">✕ Alucinação: prazo e canal inventados, sem fonte.</span>
            </TextBox>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <AwsNode icon="opensearch" label="LLM + Knowledge Base" size={34} />
              <p className="text-sm text-slate-600">O trecho C2 da política vai junto no prompt.</p>
            </div>
            <TextBox title="Resposta" tone="good">
              Não. No plano anual o reembolso proporcional vale até 30 dias; com 45 dias ele não é mais reembolsável.
              <span className="mt-2 block text-xs font-bold text-emerald-700">✓ Baseada no documento, com citação.</span>
            </TextBox>
          </div>
        </div>
      </Panel>
      <KeyDifferences
        labelA="RAG"
        labelB="Fine-tuning"
        rows={[
          { aspect: 'O que muda', a: 'O prompt (contexto recuperado)', b: 'Os pesos do modelo' },
          { aspect: 'Atualizar conhecimento', a: 'Sincronizar os documentos', b: 'Treinar de novo' },
          { aspect: 'Custo', a: 'Banco vetorial + tokens a mais no prompt', b: 'Treino + hospedagem do modelo customizado' },
          { aspect: 'Melhor para', a: 'Fatos que mudam, citar fontes', b: 'Estilo, formato, tarefa específica' },
        ]}
      />
      <ExamTip>
        "responder com base em documentos da empresa", "sem retreinar", "informação atualizada", "citar a fonte" → <b>RAG /
        Bedrock Knowledge Bases</b>. Avaliar RAG: Bedrock evaluations em modo só recuperação ou recuperação + geração.
      </ExamTip>
    </div>
  );
}

export const rag: Topic = {
  id: 'rag',
  title: 'RAG Passo a Passo',
  subtitle: 'Retrieval Augmented Generation com Bedrock Knowledge Bases',
  description: 'Ingestão, chunking, embeddings, busca e prompt aumentado, e a diferença entre responder com e sem RAG.',
  Icon: BookOpenText,
  aws: 'bedrock',
  module: 'Módulo 6',
  accent: '#0891B2',
  category: 'Aplicações com Foundation Models',
  tabs: [
    { id: 'ingestao', label: '1. Ingestão', Component: Ingestao },
    { id: 'consulta', label: '2. Consulta', Component: Consulta },
    { id: 'com-sem', label: 'Com × sem RAG', Component: ComSem },
  ],
};
