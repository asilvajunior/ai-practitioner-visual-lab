import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle, Callout } from '../components/ui';
import { KeyDifferences } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, ExamTip } from '../components/demo';
import { AwsNode, FlowArrowSafe as Arrow, GroupBox } from './_shared';

/* ===================== Quem registra o quê ===================== */
const LOGS = [
  '# Uma chamada ao Bedrock gera DOIS tipos de registro diferentes',
  '1. A role da Lambda chama Converse no modelo Nova Lite',
  '2. CloudTrail registra o EVENTO DE API: quem, quando, qual modelo, de onde ✓',
  '3. Model invocation logging (se LIGADO) grava o CONTEÚDO: prompt e resposta ✓',
  '4. Por padrão o invocation logging vem DESLIGADO: sem ele, o texto não fica registrado ⚠',
];
function Registros() {
  const d = useStepDemo(LOGS, 2000);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>CloudTrail × model invocation logging</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <AwsNode icon="lambda" label="Lambda" sublabel="role: app-suporte" status={s === 1 ? 'active' : 'idle'} />
            <Arrow active={s >= 1} label="Converse" />
            <AwsNode icon="bedrock" label="Amazon Bedrock" sublabel="Nova Lite" status={s >= 1 ? 'done' : 'idle'} />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <motion.div animate={{ opacity: s >= 2 ? 1 : 0.3 }} className="rounded-xl border-2 border-[#7C3AED] bg-white p-3">
              <div className="mb-2 flex items-center gap-3"><AwsNode icon="cloudtrail" label="" size={28} /><b className="text-ink">AWS CloudTrail</b></div>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-[12px] leading-relaxed text-emerald-300">{`{
  "eventName": "Converse",
  "eventSource": "bedrock.amazonaws.com",
  "userIdentity": { "arn": "…:assumed-role/app-suporte/…" },
  "eventTime": "2026-12-13T14:02:11Z",
  "requestParameters": { "modelId": "us.amazon.nova-lite-v1:0" }
}`}</pre>
              <p className="mt-2 text-xs text-slate-600">Responde: <b>quem chamou, quando e qual modelo</b>. Não guarda o texto da conversa.</p>
            </motion.div>
            <motion.div animate={{ opacity: s >= 3 ? 1 : 0.3 }} className={`rounded-xl border-2 bg-white p-3 ${s >= 4 ? 'border-amber-400' : 'border-[#0891B2]'}`}>
              <div className="mb-2 flex items-center gap-3"><AwsNode icon="cloudwatch" label="" size={28} /><b className="text-ink">Model invocation logging</b>
                <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">CloudWatch Logs e/ou S3</span></div>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-[12px] leading-relaxed text-emerald-300">{`{
  "modelId": "us.amazon.nova-lite-v1:0",
  "input":  { "messages": [ "Como cancelo minha assinatura?" ] },
  "output": { "message": "Acesse Minha Conta > Planos…" },
  "inputTokenCount": 312, "outputTokenCount": 58
}`}</pre>
              <p className="mt-2 text-xs text-slate-600">Responde: <b>o que foi perguntado e respondido</b>. Configurado em Bedrock → Settings.</p>
            </motion.div>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-500">Registros simplificados para a aula; os reais têm mais campos.</p>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <ExamTip>
        "auditar quem chamou a API / qual modelo" → <b>CloudTrail</b>. "guardar o texto completo de prompts e respostas" →
        <b> model invocation logging</b> (desligado por padrão).
      </ExamTip>
    </div>
  );
}

/* ===================== PrivateLink ===================== */
function Rede() {
  const [pl, setPl] = useState(true);
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="A aplicação roda numa subnet privada. Como ela chega ao Bedrock?">Tráfego privado com AWS PrivateLink</SectionTitle>
        <div className="mb-4 flex gap-2">
          <button onClick={() => setPl(false)} className={`rounded-xl border-2 px-3 py-1.5 text-sm font-semibold ${!pl ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white text-slate-600'}`}>Via NAT + internet</button>
          <button onClick={() => setPl(true)} className={`rounded-xl border-2 px-3 py-1.5 text-sm font-semibold ${pl ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600'}`}>Via VPC endpoint (PrivateLink)</button>
        </div>
        <Stage>
          <GroupBox label="AWS Cloud · Region" color="#00A4A6">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <GroupBox label="VPC · subnet privada" color="#147EBA">
                <div className="flex items-center gap-3">
                  <AwsNode icon="ec2" label="Aplicação" status="active" />
                  <Arrow active />
                  {pl
                    ? <AwsNode icon="privatelink" label="Interface endpoint" sublabel="bedrock-runtime" status="done" />
                    : <AwsNode icon="vpc" label="NAT gateway" sublabel="sai para a internet" status="waiting" />}
                </div>
              </GroupBox>
              <motion.div key={String(pl)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
                {!pl && <span className="mb-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">🌐 internet pública</span>}
                {pl && <span className="mb-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">🔒 rede da AWS</span>}
                <Arrow active />
              </motion.div>
              <AwsNode icon="bedrock" label="Amazon Bedrock" status="done" />
            </div>
          </GroupBox>
          <div className="mt-4">
            {pl
              ? <Callout tone="success" title="Tráfego não passa pela internet">O endpoint de interface (PrivateLink) coloca o Bedrock dentro da sua VPC. Combine com uma policy de endpoint e TLS em trânsito.</Callout>
              : <Callout tone="warn" title="Funciona, mas sai pela internet">O tráfego é criptografado com TLS, mas o requisito "não trafegar pela internet" não é atendido.</Callout>}
          </div>
        </Stage>
      </Panel>
      <ExamTip>"tráfego entre a VPC e o Bedrock não pode passar pela internet" → <b>interface VPC endpoint (AWS PrivateLink)</b>.</ExamTip>
    </div>
  );
}

/* ===================== Responsabilidade compartilhada ===================== */
const ITEMS = [
  { t: 'Data centers, hardware e rede física', who: 'aws' },
  { t: 'Infraestrutura que executa o Bedrock e os modelos', who: 'aws' },
  { t: 'Quem pode invocar quais modelos (IAM)', who: 'cli' },
  { t: 'Classificar e proteger os dados enviados', who: 'cli' },
  { t: 'Ligar o model invocation logging', who: 'cli' },
  { t: 'Configurar guardrails e validar respostas', who: 'cli' },
  { t: 'Criptografia com chave própria (KMS) quando exigido', who: 'cli' },
  { t: 'Disponibilidade do serviço gerenciado', who: 'aws' },
];
function Responsabilidade() {
  const [ans, setAns] = useState<Record<number, string>>({});
  const done = Object.keys(ans).length;
  const right = ITEMS.filter((x, i) => ans[i] === x.who).length;
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Para cada item, clique em quem é o responsável. Bom para fazer com a turma durante a aula.">Quem cuida do quê? (Bedrock)</SectionTitle>
        <div className="space-y-2">
          {ITEMS.map((x, i) => {
            const a = ans[i];
            return (
              <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <span className="flex-1 text-sm text-slate-800">{x.t}</span>
                {(['aws', 'cli'] as const).map((w) => {
                  const picked = a === w;
                  const ok = w === x.who;
                  return (
                    <button key={w} onClick={() => setAns({ ...ans, [i]: w })}
                      className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${a ? (ok ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : picked ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-300') : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}>
                      {w === 'aws' ? 'AWS' : 'Cliente'}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        {done > 0 && <p className="mt-3 text-sm font-semibold text-slate-700">Acertos: {right}/{done}</p>}
        {done > 0 && <button className="btn btn-ghost mt-2" onClick={() => setAns({})}>Recomeçar</button>}
      </Panel>
      <KeyDifferences
        labelA="AWS: segurança DA nuvem"
        labelB="Cliente: segurança NA nuvem"
        rows={[
          { aspect: 'Infraestrutura', a: 'Hardware, rede, serviço gerenciado', b: '—' },
          { aspect: 'Acesso', a: '—', b: 'IAM, privilégio mínimo' },
          { aspect: 'Dados', a: 'Criptografia disponível; provedores do modelo não veem seus prompts', b: 'Classificação, KMS, retenção, PII' },
          { aspect: 'Uso da IA', a: '—', b: 'Guardrails, validação, logging, revisão humana' },
        ]}
      />
    </div>
  );
}

export const seguranca: Topic = {
  id: 'seguranca',
  title: 'Segurança e Auditoria de IA',
  subtitle: 'Logs, rede privada e responsabilidade compartilhada',
  description: 'Veja o que o CloudTrail e o invocation logging registram, o tráfego via PrivateLink e quem cuida do quê.',
  Icon: Lock,
  aws: 'iam',
  module: 'Módulo 9',
  accent: '#DC2626',
  category: 'IA Responsável e Segurança',
  tabs: [
    { id: 'registros', label: 'Quem registra o quê', Component: Registros },
    { id: 'rede', label: 'Rede privada', Component: Rede },
    { id: 'responsabilidade', label: 'Responsabilidade compartilhada', Component: Responsabilidade },
  ],
};
