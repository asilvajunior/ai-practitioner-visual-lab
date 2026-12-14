import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { Characteristics, WhenToUse } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip } from '../components/demo';
import { AwsNode, FlowArrowSafe as Arrow, GroupBox } from './_shared';
import type { NodeStatus } from '../components/viz';

const st = (on: boolean, done: boolean): NodeStatus => (on ? 'active' : done ? 'done' : 'idle');

/** Mini "relógio de cobrança": mostra quando a instância está sendo paga. */
function Billing({ on, label }: { on: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${on ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-slate-200 bg-white text-slate-400'}`}>
      <motion.span animate={on ? { opacity: [1, 0.2, 1] } : { opacity: 0.3 }} transition={{ repeat: on ? Infinity : 0, duration: 1 }}>💲</motion.span>
      {label}
    </div>
  );
}

/* ===================== Real-time ===================== */
const RT = [
  '# Endpoint em tempo real: instâncias SEMPRE ligadas esperando requisições',
  '1. App envia uma transação para o endpoint',
  '2. Modelo responde em milissegundos: "fraude: 0,02" ✓',
  '3. Madrugada, ninguém chamando… a instância continua ligada (e cobrando) ⚠',
];
function RealTime() {
  const d = useStepDemo(RT, 1800); const s = d.step;
  return (
    <Demo d={d} title="Real-time (endpoint persistente)">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <AwsNode icon="client" label="App de pagamentos" status={st(s === 1, s > 1 && s < 3)} />
        <Arrow active={s === 1 || s === 2} reverse={s === 2} label={s === 2 ? 'resposta ~ms' : 'requisição'} />
        <GroupBox label="SageMaker AI endpoint" color="#059669">
          <div className="flex flex-col items-center gap-2">
            <AwsNode icon="sagemaker" label="Instância ml.*" sublabel="sempre ligada" status={st(s === 1 || s === 2, false)} />
            <Billing on label={s === 3 ? 'cobrando mesmo ocioso' : 'cobrando por hora'} />
          </div>
        </GroupBox>
      </div>
    </Demo>
  );
}

/* ===================== Serverless ===================== */
const SV = [
  '# Serverless: sem instância para gerenciar, escala até zero',
  '1. Primeira requisição depois de um tempo parado',
  '2. Cold start: a AWS provisiona capacidade (primeira resposta mais lenta) ⚠',
  '3. Resposta enviada ✓',
  '4. Próximas requisições: rápidas (capacidade já quente) ✓',
  '5. Sem tráfego → escala a zero: não paga instância ociosa ✓',
];
function Serverless() {
  const d = useStepDemo(SV, 1800); const s = d.step;
  return (
    <Demo d={d} title="Serverless inference (tráfego intermitente)">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <AwsNode icon="client" label="App interno" sublabel="poucas chamadas por dia" status={st(s === 1 || s === 4, false)} />
        <Arrow active={s >= 1 && s <= 4} reverse={s === 3} />
        <GroupBox label="SageMaker AI Serverless Inference" color="#059669">
          <div className="flex flex-col items-center gap-2">
            <motion.div animate={{ opacity: s === 0 || s === 5 ? 0.3 : 1 }}>
              <AwsNode icon="sagemaker" label={s === 2 ? 'Iniciando…' : s === 0 || s === 5 ? 'Zero capacidade' : 'Capacidade ativa'} status={s === 2 ? 'waiting' : st(s === 3 || s === 4, false)} />
            </motion.div>
            <Billing on={s >= 2 && s <= 4} label={s >= 2 && s <= 4 ? 'paga pelo uso' : 'parado: sem cobrança de instância'} />
          </div>
        </GroupBox>
      </div>
    </Demo>
  );
}

/* ===================== Assíncrona ===================== */
const AS = [
  '# Assíncrona: payload grande e processamento demorado',
  '1. App grava o vídeo (até 1 GB) no Amazon S3',
  '2. Requisição entra numa fila interna do endpoint',
  '3. Modelo processa (pode levar até 1 hora)',
  '4. Resultado é gravado no S3',
  '5. Amazon SNS avisa a aplicação que terminou ✓',
];
function Assincrona() {
  const d = useStepDemo(AS, 1800); const s = d.step;
  return (
    <Demo d={d} title="Asynchronous inference (fila + notificação)">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <AwsNode icon="client" label="App de vídeo" status={st(s === 1 || s === 5, s > 1 && s < 5)} />
        <Arrow active={s === 1} />
        <AwsNode icon="s3" label="S3 entrada" sublabel="video.mp4" status={st(s === 1, s > 1)} />
        <Arrow active={s === 2} />
        <GroupBox label="Endpoint assíncrono" color="#059669">
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div key={i} animate={{ opacity: s >= 2 ? 1 : 0.2 }} className="h-3 w-10 rounded bg-slate-300" />
              ))}
              <p className="text-center text-[10px] font-semibold text-slate-500">fila</p>
            </div>
            <AwsNode icon="sagemaker" label="Modelo" sublabel="processa em lote" status={st(s === 3, s > 3)} />
          </div>
        </GroupBox>
        <Arrow active={s === 4} />
        <AwsNode icon="s3" label="S3 saída" sublabel="resultado.json" status={st(s === 4, s > 4)} />
        <Arrow active={s === 5} />
        <AwsNode icon="sns" label="Amazon SNS" sublabel="notifica" status={st(s === 5, false)} />
      </div>
    </Demo>
  );
}

/* ===================== Batch ===================== */
const BT = [
  '# Batch transform: processar um dataset inteiro, sem endpoint',
  '1. Dataset com milhões de registros está no S3',
  '2. Job de batch sobe instâncias temporárias',
  '3. Processa tudo em paralelo',
  '4. Grava as previsões no S3',
  '5. Instâncias são desligadas: pagou só pelo tempo do job ✓',
];
function Batch() {
  const d = useStepDemo(BT, 1800); const s = d.step;
  return (
    <Demo d={d} title="Batch transform (lote, sem endpoint persistente)">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <AwsNode icon="s3" label="S3" sublabel="clientes.csv (milhões)" status={st(s === 1, s > 1)} />
        <Arrow active={s === 2 || s === 3} />
        <GroupBox label="Batch transform job" color="#059669">
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div key={i} animate={{ opacity: s >= 2 && s <= 4 ? 1 : 0.2, scale: s === 3 ? [1, 1.06, 1] : 1 }}
                transition={{ repeat: s === 3 ? Infinity : 0, duration: 0.8, delay: i * 0.15 }}>
                <AwsNode icon="sagemaker" label={`worker ${i + 1}`} size={32} status={st(s === 3, s === 4)} />
              </motion.div>
            ))}
          </div>
          <div className="mt-2 flex justify-center"><Billing on={s >= 2 && s <= 4} label={s >= 5 ? 'job terminou: sem cobrança' : 'paga só durante o job'} /></div>
        </GroupBox>
        <Arrow active={s === 4} />
        <AwsNode icon="s3" label="S3" sublabel="previsoes.csv" status={st(s === 4, s > 4)} />
      </div>
    </Demo>
  );
}

/* ===================== Moldura comum + comparação ===================== */
function Demo({ d, title, children }: { d: ReturnType<typeof useStepDemo>; title: string; children: ReactNode }) {
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>{title}</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          {children}
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <ExamTip>
        "resposta em milissegundos, tráfego constante" → <b>real-time</b>. "tráfego intermitente, não pagar ocioso" →
        <b> serverless</b>. "payload grande / processamento longo, resposta depois" → <b>assíncrona</b>. "dataset inteiro,
        ninguém esperando" → <b>batch</b>. No Bedrock, o batch inference custa 50% menos que o on-demand.
      </ExamTip>
    </div>
  );
}

function Comparar() {
  const rows = [
    ['Real-time', 'Milissegundos', 'Instância ligada o tempo todo', 'Detecção de fraude no checkout, recomendação na tela'],
    ['Serverless', 'Baixa (cold start na 1ª chamada)', 'Pelo uso; escala a zero', 'Chatbot interno com pouco uso'],
    ['Assíncrona', 'Minutos (resposta depois)', 'Pelo processamento; pode escalar a zero', 'Vídeos, documentos grandes'],
    ['Batch', 'Horas (job)', 'Só durante o job', 'Pontuar a base inteira toda noite'],
  ];
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle>Qual tipo de inferência usar?</SectionTitle>
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead><tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Tipo</th><th className="px-4 py-3">Latência</th><th className="px-4 py-3">Cobrança</th><th className="px-4 py-3">Exemplo</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r[0]}>{r.map((c, i) => <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-semibold text-ink' : 'text-slate-600'}`}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Characteristics
          items={[
            'Treino ensina o modelo; inferência é usar o modelo treinado em dados novos.',
            'A escolha depende de latência exigida, padrão de tráfego, tamanho do payload e custo.',
            'Para FMs via API (Bedrock): on-demand, batch, Provisioned Throughput e tiers de serviço.',
          ]}
        />
        <WhenToUse
          use={['Real-time para quem está esperando a resposta na tela', 'Batch quando o resultado pode sair amanhã']}
          avoid={['Endpoint 24/7 para tráfego de poucas chamadas por dia', 'Real-time para processar milhões de registros de uma vez']}
        />
      </div>
    </div>
  );
}

export const inferencia: Topic = {
  id: 'tipos-de-inferencia',
  title: 'Tipos de Inferência',
  subtitle: 'Real-time, serverless, assíncrona e batch',
  description: 'Veja quando a instância está ligada, quem espera a resposta e quanto tempo leva em cada tipo de inferência.',
  Icon: Zap,
  aws: 'api-gateway',
  module: 'Módulo 4',
  accent: '#059669',
  category: 'Fundamentos de Machine Learning',
  tabs: [
    { id: 'real-time', label: 'Real-time', Component: RealTime },
    { id: 'serverless', label: 'Serverless', Component: Serverless },
    { id: 'assincrona', label: 'Assíncrona', Component: Assincrona },
    { id: 'batch', label: 'Batch', Component: Batch },
    { id: 'comparar', label: 'Comparar', Component: Comparar },
  ],
};
