import { motion } from 'framer-motion';
import { Bot, Brain, Wrench, Eye } from 'lucide-react';
import type { Topic } from '../types';
import { Stage } from '../components/viz';
import { Panel, SectionTitle } from '../components/ui';
import { Characteristics, WhenToUse, KeyDifferences } from '../components/InfoBlocks';
import { useStepDemo, StepCaption, TextBox, ExamTip } from '../components/demo';
import { AwsNode, FlowArrowSafe as Arrow, GroupBox } from './_shared';
import type { AwsIconName } from '../components/aws';

/* ===================== Loop do agente ===================== */
type Kind = 'goal' | 'think' | 'tool' | 'obs' | 'answer';
const LOOP: { kind: Kind; text: string; tool?: string }[] = [
  { kind: 'goal', text: 'Usuário: "Meu pedido de cartão-presente 8812 não chegou. Pode reenviar e me dizer quando chega?"' },
  { kind: 'think', text: 'Preciso ver o status do pedido antes de qualquer ação.' },
  { kind: 'tool', text: 'consultarPedido(id=8812)', tool: 'pedidos' },
  { kind: 'obs', text: '{ status: "falha_envio", email: "ana@…", motivo: "caixa cheia" }' },
  { kind: 'think', text: 'Falhou por caixa cheia. A política permite reenvio. Vou reenviar.' },
  { kind: 'tool', text: 'reenviarCartao(id=8812, canal="email")', tool: 'envio' },
  { kind: 'obs', text: '{ ok: true, previsao: "em até 10 minutos" }' },
  { kind: 'answer', text: 'Pronto! Reenviei o cartão-presente 8812 por e-mail. Ele chega em até 10 minutos.' },
];
const KIND: Record<Kind, { label: string; color: string; Icon: typeof Brain }> = {
  goal: { label: 'Objetivo', color: '#2563EB', Icon: Bot },
  think: { label: 'Raciocina', color: '#7C3AED', Icon: Brain },
  tool: { label: 'Age (ferramenta)', color: '#D97706', Icon: Wrench },
  obs: { label: 'Observa', color: '#0891B2', Icon: Eye },
  answer: { label: 'Responde', color: '#059669', Icon: Bot },
};
const TOOLS: { id: string; icon: AwsIconName; label: string; sub: string }[] = [
  { id: 'pedidos', icon: 'dynamodb', label: 'consultarPedido', sub: 'DynamoDB' },
  { id: 'envio', icon: 'lambda', label: 'reenviarCartao', sub: 'Lambda' },
  { id: 'kb', icon: 'opensearch', label: 'buscarPolitica', sub: 'Knowledge Base' },
];

function Loop() {
  const d = useStepDemo(LOOP.map((x) => `${KIND[x.kind].label}: ${x.text}`), 2000);
  const cur = LOOP[d.step];
  const activeTool = cur.kind === 'tool' || cur.kind === 'obs' ? LOOP[cur.kind === 'obs' ? d.step - 1 : d.step].tool : undefined;

  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Raciocinar → agir → observar (loop ReAct)</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <div className="flex flex-col items-center gap-4">
              <AwsNode icon="users" label="Usuário" status={cur.kind === 'goal' || cur.kind === 'answer' ? 'active' : 'idle'} />
              <Arrow vertical active={cur.kind === 'goal' || cur.kind === 'answer'} reverse={cur.kind === 'answer'} />
              <GroupBox label="Agente (LLM + instruções + memória)" color="#7C3AED" className="w-full">
                <div className="flex flex-col items-center gap-2">
                  <AwsNode icon="bedrock" label="Modelo" sublabel="decide o próximo passo" status={cur.kind === 'think' ? 'active' : 'idle'} />
                  <div className="flex gap-1.5">
                    {(['think', 'tool', 'obs'] as Kind[]).map((k) => {
                      const K = KIND[k];
                      const on = cur.kind === k;
                      return (
                        <motion.span key={k} animate={{ scale: on ? 1.08 : 1 }}
                          className="flex items-center gap-1 rounded-full border-2 px-2 py-0.5 text-[11px] font-semibold"
                          style={{ borderColor: on ? K.color : '#E2E8F0', color: on ? K.color : '#94A3B8', background: on ? 'white' : '#F8FAFC' }}>
                          <K.Icon className="h-3 w-3" /> {K.label}
                        </motion.span>
                      );
                    })}
                  </div>
                </div>
              </GroupBox>
              <Arrow vertical active={!!activeTool} reverse={cur.kind === 'obs'} label={activeTool ? (cur.kind === 'obs' ? 'resultado' : 'chamada') : undefined} />
              <div className="flex flex-wrap justify-center gap-4">
                {TOOLS.map((t) => (
                  <AwsNode key={t.id} icon={t.icon} label={t.label} sublabel={t.sub} size={34}
                    status={activeTool === t.id ? (cur.kind === 'obs' ? 'done' : 'active') : 'idle'} dim={!!activeTool && activeTool !== t.id} />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rastro do agente (trace)</p>
              {LOOP.slice(0, d.step + 1).map((x, i) => {
                const K = KIND[x.kind];
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                    className="rounded-lg border-l-4 bg-white px-3 py-2 text-sm shadow-sm" style={{ borderColor: K.color }}>
                    <span className="mr-2 text-[11px] font-bold uppercase" style={{ color: K.color }}>{K.label}</span>
                    <span className={x.kind === 'tool' || x.kind === 'obs' ? 'font-mono text-[12.5px] text-slate-700' : 'text-slate-800'}>{x.text}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Characteristics
          items={[
            'Agente = modelo + instruções + ferramentas + memória, rodando em loop até cumprir o objetivo.',
            'O modelo decide QUAL ferramenta chamar e com quais parâmetros; o código executa.',
            'Ferramentas podem ser APIs, funções Lambda, bancos de dados ou Knowledge Bases.',
            'Na AWS: Strands Agents (SDK open source) para construir, Amazon Bedrock AgentCore para executar com segurança.',
          ]}
        />
        <WhenToUse
          use={['Tarefas de várias etapas que exigem consultar e agir em sistemas', 'Suporte que resolve (reembolso, reenvio), não só responde']}
          avoid={['Pergunta e resposta simples sobre documentos (RAG basta)', 'Fluxo fixo e previsível (Step Functions resolve sem LLM)']}
        />
      </div>
    </div>
  );
}

/* ===================== Multiagente ===================== */
const MULTI = [
  '# Pedido: "Planeje o lançamento da série nova: texto do e-mail, público-alvo e orçamento de anúncios"',
  '1. Supervisor divide o pedido em 3 subtarefas',
  '2. Agente de Dados consulta a audiência e define o público-alvo',
  '3. Agente de Conteúdo escreve o e-mail usando o público definido',
  '4. Agente Financeiro calcula o orçamento de anúncios',
  '5. Supervisor junta tudo e responde ✓',
];
const SPECS = [
  { id: 2, name: 'Agente de Dados', icon: 'aurora' as AwsIconName, out: 'Público: 25–34 anos, fãs de ficção científica' },
  { id: 3, name: 'Agente de Conteúdo', icon: 'chat' as AwsIconName, out: 'Assunto: "Sua próxima maratona começa sexta"' },
  { id: 4, name: 'Agente Financeiro', icon: 'lambda' as AwsIconName, out: 'Orçamento: R$ 40 mil em 2 semanas' },
];

function Multi() {
  const d = useStepDemo(MULTI, 1900);
  const s = d.step;
  return (
    <div className="space-y-6">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Supervisor + agentes especialistas</SectionTitle>
          {d.controls}
        </div>
        <Stage>
          <div className="flex flex-col items-center gap-3">
            <AwsNode icon="bedrock" label="Agente supervisor" sublabel="divide, delega e junta" status={s === 1 || s === 5 ? 'active' : s > 5 ? 'done' : 'idle'} />
            <div className="grid w-full gap-4 md:grid-cols-3">
              {SPECS.map((a) => (
                <div key={a.id} className="flex flex-col items-center gap-2">
                  <Arrow vertical active={s === a.id || (s >= 1 && s < 2)} />
                  <AwsNode icon={a.icon} label={a.name} status={s === a.id ? 'active' : s > a.id ? 'done' : 'idle'} />
                  <motion.div animate={{ opacity: s >= a.id ? 1 : 0 }} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-center text-xs text-slate-700">
                    {a.out}
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
          <StepCaption>{d.label}</StepCaption>
        </Stage>
      </Panel>
      <Characteristics
        items={[
          'Cada agente tem instruções e ferramentas próprias: mais fácil de testar e manter.',
          'O supervisor orquestra: decide quem faz o quê e em que ordem.',
          'Mais agentes = mais chamadas ao modelo = mais tokens e latência.',
        ]}
      />
    </div>
  );
}

/* ===================== MCP ===================== */
function Mcp() {
  const servers: { icon: AwsIconName; name: string; tools: string }[] = [
    { icon: 'dynamodb', name: 'MCP server: Pedidos', tools: 'consultarPedido, cancelarPedido' },
    { icon: 's3', name: 'MCP server: Arquivos', tools: 'listarArquivos, lerArquivo' },
    { icon: 'api-gateway', name: 'MCP server: CRM', tools: 'buscarCliente, criarChamado' },
  ];
  return (
    <div className="space-y-6">
      <Panel>
        <SectionTitle hint="Um protocolo aberto para conectar agentes a ferramentas e dados de forma padronizada.">Model Context Protocol (MCP)</SectionTitle>
        <Stage>
          <div className="grid items-center gap-6 lg:grid-cols-[220px_auto_1fr]">
            <div className="flex flex-col items-center gap-2">
              <AwsNode icon="bedrock" label="Agente" sublabel="cliente MCP" status="active" />
              <TextBox title="Agente pergunta">"Quais ferramentas você tem?"</TextBox>
            </div>
            <div className="hidden flex-col items-center gap-1 lg:flex">
              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-bold text-violet-700">protocolo MCP</span>
              <Arrow active />
            </div>
            <div className="space-y-3">
              {servers.map((x, i) => (
                <motion.div key={x.name} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.2 }}
                  className="flex items-center gap-3 rounded-xl border-2 border-slate-200 bg-white p-3">
                  <AwsNode icon={x.icon} label="" size={30} />
                  <div>
                    <p className="text-sm font-semibold text-ink">{x.name}</p>
                    <p className="font-mono text-xs text-slate-500">{x.tools}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </Stage>
      </Panel>
      <KeyDifferences
        labelA="Com MCP"
        labelB="Integração feita à mão"
        rows={[
          { aspect: 'Conexão', a: 'Um padrão para qualquer ferramenta', b: 'Código específico para cada API' },
          { aspect: 'Descoberta', a: 'O agente lista as ferramentas do servidor', b: 'Ferramentas fixas no código' },
          { aspect: 'Reuso', a: 'O mesmo servidor serve vários agentes', b: 'Cada agente reimplementa' },
        ]}
      />
      <ExamTip>
        "padrão para conectar agentes a ferramentas e dados" → <b>MCP</b>. "transformar APIs/Lambdas em ferramentas para
        agentes" → <b>AgentCore Gateway</b>. "SDK open source para construir agentes" → <b>Strands Agents</b>.
      </ExamTip>
    </div>
  );
}

export const agentes: Topic = {
  id: 'agentes',
  title: 'Agentes de IA',
  subtitle: 'Loop de raciocínio, ferramentas, multiagente e MCP',
  description: 'Veja um agente raciocinar, chamar ferramentas e observar o resultado até resolver o pedido.',
  Icon: Bot,
  aws: 'bedrock',
  module: 'Módulo 7',
  accent: '#D97706',
  category: 'Aplicações com Foundation Models',
  tabs: [
    { id: 'loop', label: 'Loop do agente', Component: Loop },
    { id: 'multi', label: 'Multiagente', Component: Multi },
    { id: 'mcp', label: 'MCP', Component: Mcp },
  ],
};
