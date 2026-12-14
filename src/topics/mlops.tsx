import { motion } from 'framer-motion';
import { RefreshCcw } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { Characteristics } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip } from '../components/demo';
import { AwsNode } from './_shared';
import type { AwsIconName } from '../components/aws';

/* ===================== Ciclo de vida ===================== */
const STAGES: { name: string; icon: AwsIconName; svc: string; what: string }[] = [
  { name: 'Coleta', icon: 's3', svc: 'Amazon S3', what: 'Dados brutos de uso e cancelamento' },
  { name: 'Preparação', icon: 'glue', svc: 'Glue / Data Wrangler', what: 'Limpar, juntar, tratar nulos' },
  { name: 'Rotulagem', icon: 'groundtruth', svc: 'SageMaker Ground Truth', what: 'Marcar quem cancelou' },
  { name: 'Features', icon: 'database', svc: 'SageMaker Feature Store', what: 'Horas/semana, dias sem acesso…' },
  { name: 'Treino', icon: 'sagemaker', svc: 'SageMaker AI training', what: 'Algoritmo aprende com os dados' },
  { name: 'Avaliação', icon: 'checklist', svc: 'Métricas (F1, AUC…)', what: 'Bom o suficiente?' },
  { name: 'Registro', icon: 'model', svc: 'SageMaker Model Registry', what: 'Versão aprovada para produção' },
  { name: 'Deploy', icon: 'api-gateway', svc: 'Endpoint / batch', what: 'Modelo servindo previsões' },
  { name: 'Monitoramento', icon: 'cloudwatch', svc: 'SageMaker Model Monitor', what: 'Detecta drift e queda de qualidade' },
];
const CYCLE = ['# Exemplo: modelo que prevê cancelamento de assinatura (churn)', ...STAGES.map((s, i) => `${i + 1}. ${s.name}: ${s.what} (${s.svc})`), '10. Drift detectado → volta para a coleta e retreina. O ciclo nunca termina ✓'];

function Ciclo() {
  const d = useStepDemo(CYCLE, 1500);
  const s = d.step;
  const R = 170;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>O ciclo de vida de um modelo de ML</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="relative mx-auto" style={{ width: 2 * R + 160, height: 2 * R + 130 }}>
            <svg className="absolute inset-0" width={2 * R + 160} height={2 * R + 130}>
              <circle cx={R + 80} cy={R + 60} r={R} fill="none" stroke="#E2E8F0" strokeWidth={3} strokeDasharray="6 6" />
              <motion.circle cx={R + 80} cy={R + 60} r={R} fill="none" stroke="var(--accent)" strokeWidth={4}
                strokeLinecap="round" transform={`rotate(-90 ${R + 80} ${R + 60})`}
                animate={{ pathLength: Math.min(s, 9) / 9 }} transition={{ duration: 0.6 }} />
            </svg>
            {STAGES.map((st, i) => {
              const a = (i / STAGES.length) * 2 * Math.PI - Math.PI / 2;
              const x = R + 80 + R * Math.cos(a), y = R + 60 + R * Math.sin(a);
              return (
                <div key={st.name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
                  <AwsNode icon={st.icon} label={st.name} size={30}
                    status={s === i + 1 ? 'active' : s > i + 1 && s < 10 ? 'done' : s === 10 && i === 8 ? 'error' : 'idle'} />
                </div>
              );
            })}
            <div className="absolute left-1/2 top-1/2 w-44 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">MLOps</p>
              <p className="text-sm font-bold text-ink">{s >= 1 && s <= 9 ? STAGES[s - 1].svc : s === 10 ? 'Retreinar ↺' : 'churn.model'}</p>
              <SageMakerPipelinesNote on={s >= 1} />
            </div>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <Characteristics
        items={[
          'MLOps = práticas para colocar e manter modelos em produção de forma repetível.',
          'SageMaker Pipelines automatiza as etapas como um fluxo versionado (CI/CD de ML).',
          'Model Registry guarda versões e controla a aprovação antes do deploy.',
          'Monitoramento contínuo detecta drift e dispara re-treino.',
        ]}
      />
    </div>
  );
}
function SageMakerPipelinesNote({ on }: { on: boolean }) {
  return <p className={`mt-1 text-[11px] ${on ? 'text-slate-500' : 'text-transparent'}`}>orquestrado por SageMaker Pipelines</p>;
}

/* ===================== Drift ===================== */
const WEEKS = [0.91, 0.9, 0.91, 0.9, 0.89, 0.86, 0.82, 0.78, 0.74, 0.9, 0.91, 0.9];
const DRIFT = [
  '# Modelo de churn em produção, acurácia medida toda semana',
  '1. Semanas 1–5: estável (~90%) ✓',
  '2. Lançamos um plano novo com anúncios: o perfil dos clientes muda',
  '3. Semanas 6–9: os dados reais já não parecem os de treino → acurácia cai (data drift) ⚠',
  '4. Model Monitor dispara alarme no CloudWatch: abaixo de 80% ⚠',
  '5. Pipeline retreina com dados recentes e o Model Registry aprova a nova versão',
  '6. Semanas 10–12: qualidade de volta ✓',
];

function Drift() {
  const d = useStepDemo(DRIFT, 1800);
  const s = d.step;
  const shown = s <= 0 ? 0 : s === 1 ? 5 : s === 2 ? 5 : s <= 4 ? 9 : s === 5 ? 9 : 12;
  const x = (i: number) => 6 + (i / (WEEKS.length - 1)) * 88;
  const y = (v: number) => 50 - (v - 0.7) * 200;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Data drift e re-treino</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <svg viewBox="0 0 100 58" className="w-full rounded-xl border border-slate-200 bg-white">
              <line x1={4} x2={96} y1={y(0.8)} y2={y(0.8)} stroke="#DC2626" strokeWidth={0.4} strokeDasharray="2 1.5" />
              <text x={95} y={y(0.8) - 1.2} fontSize={2.6} fill="#DC2626" textAnchor="end">alarme: 80%</text>
              {s >= 2 && <rect x={x(5) - 2} y={4} width={x(8) - x(5) + 4} height={48} fill="#FEF3C7" opacity={0.7} />}
              {s >= 5 && <line x1={x(8.5)} x2={x(8.5)} y1={4} y2={52} stroke="#059669" strokeWidth={0.5} strokeDasharray="1.5 1" />}
              {s >= 5 && <text x={x(8.5) + 1} y={8} fontSize={2.6} fill="#059669">re-treino ↺</text>}
              <motion.polyline fill="none" stroke="var(--accent)" strokeWidth={0.9}
                points={WEEKS.slice(0, Math.max(shown, 1)).map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
              {WEEKS.slice(0, shown).map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r={1.2} fill={v < 0.8 ? '#DC2626' : 'var(--accent)'} />
              ))}
              {WEEKS.map((_, i) => <text key={i} x={x(i)} y={56} fontSize={2.4} textAnchor="middle" fill="#94A3B8">s{i + 1}</text>)}
            </svg>
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="mb-2 text-xs font-semibold text-slate-500">Distribuição de "horas/semana"</p>
                <div className="flex h-20 items-end gap-1">
                  {[2, 5, 9, 12, 9, 5, 2].map((h, i) => {
                    const shifted = [9, 12, 8, 5, 3, 2, 1][i];
                    const v = s >= 2 ? shifted : h;
                    return <motion.div key={i} className="flex-1 rounded-t" style={{ background: s >= 2 ? '#F59E0B' : '#94A3B8' }} animate={{ height: `${v * 8}%` }} />;
                  })}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{s >= 2 ? 'Produção: clientes do plano com anúncios assistem menos' : 'Igual aos dados de treino'}</p>
              </div>
              <div className="flex justify-around">
                <AwsNode icon="cloudwatch" label="CloudWatch" sublabel="alarme" size={30} status={s === 4 ? 'error' : 'idle'} />
                <AwsNode icon="sagemaker" label="Pipelines" sublabel="retreina" size={30} status={s === 5 ? 'active' : s > 5 ? 'done' : 'idle'} />
                <AwsNode icon="model" label="Registry" sublabel="v2 aprovada" size={30} status={s >= 5 ? 'done' : 'idle'} />
              </div>
            </div>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <ExamTip>
        "acurácia caindo com o tempo porque os dados mudaram" → <b>data drift</b>, detectado com <b>SageMaker Model
        Monitor</b> e resolvido com <b>re-treino</b>. "automatizar treino e deploy repetíveis" → <b>SageMaker Pipelines</b>.
        "versionar e aprovar modelos" → <b>Model Registry</b>.
      </ExamTip>
    </div>
  );
}

export const mlops: Topic = {
  id: 'ciclo-de-vida-mlops',
  title: 'Ciclo de Vida de ML e MLOps',
  subtitle: 'Do dado bruto ao modelo em produção, e de volta',
  description: 'Acompanhe as 9 etapas do ciclo com os serviços do SageMaker AI e veja o data drift disparar um re-treino.',
  Icon: RefreshCcw,
  aws: 'step-functions',
  module: 'Módulo 4',
  accent: '#0284C7',
  category: 'Fundamentos de Machine Learning',
  tabs: [
    { id: 'ciclo', label: 'Ciclo de vida', Component: Ciclo },
    { id: 'drift', label: 'Drift e re-treino', Component: Drift },
  ],
};
