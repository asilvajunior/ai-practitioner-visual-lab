import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { NodeStatus } from './viz';

/**
 * Ícones oficiais da AWS (AWS Architecture Icons, fundo claro),
 * extraídos do mesmo deck usado nos slides do curso. Ficam em /public/aws.
 */
export type AwsIconName =
  | 'bedrock' | 'nova' | 'sagemaker' | 'lambda' | 's3' | 'opensearch' | 'aurora' | 'neptune'
  | 'dynamodb' | 'users' | 'user' | 'client' | 'mobile' | 'document' | 'chat' | 'database'
  | 'iam' | 'kms' | 'cloudtrail' | 'cloudwatch' | 'privatelink' | 'comprehend' | 'textract'
  | 'macie' | 'api-gateway' | 'step-functions' | 'model' | 'question' | 'checklist' | 'q'
  | 'ec2' | 'vpc' | 'search' | 'polly' | 'translate' | 'rekognition' | 'secrets'
  | 'eventbridge' | 'inspector' | 'artifact' | 'ai-category' | 'sns' | 'glue' | 'budgets'
  | 'cost-explorer' | 'config' | 'groundtruth' | 'trusted-advisor' | 'shield'
  | 'transcribe' | 'lex' | 'personalize' | 'connect' | 'camera';

export function AwsIcon({ name, size = 40, className = '' }: { name: AwsIconName; size?: number; className?: string }) {
  return <img src={`/aws/${name}.svg`} alt={name} width={size} height={size} className={className} draggable={false} />;
}

const ring: Record<NodeStatus, string> = {
  idle: 'border-slate-200 bg-white',
  active: 'border-[color:var(--accent)] bg-white shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_18%,transparent)]',
  done: 'border-emerald-500 bg-emerald-50',
  error: 'border-rose-500 bg-rose-50',
  waiting: 'border-amber-400 bg-amber-50',
};

/** Nó de diagrama com ícone oficial da AWS — o equivalente ao "icard" dos slides. */
export function AwsNode({
  icon,
  label,
  sublabel,
  status = 'idle',
  size = 44,
  dim = false,
}: {
  icon: AwsIconName;
  label: ReactNode;
  sublabel?: ReactNode;
  status?: NodeStatus;
  size?: number;
  dim?: boolean;
}) {
  return (
    <motion.div
      animate={{ opacity: dim ? 0.35 : 1, scale: status === 'active' ? 1.04 : 1 }}
      className="flex flex-col items-center gap-1.5 text-center"
    >
      <div className={`relative rounded-xl border-2 p-2.5 transition-colors ${ring[status]}`}>
        <AwsIcon name={icon} size={size} />
        {status === 'done' && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500"
          >
            <Check className="h-3 w-3 text-white" />
          </motion.span>
        )}
      </div>
      <div className="max-w-[130px]">
        <p className="text-xs font-semibold leading-tight text-ink">{label}</p>
        {sublabel && <p className="mt-0.5 text-[11px] leading-tight text-slate-500">{sublabel}</p>}
      </div>
    </motion.div>
  );
}

/** Faixa amarela de resumo/alerta, igual à barra do rodapé dos slides. */
export function SummaryBar({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#D6B656] bg-[#FFF2CC] px-4 py-3 text-sm leading-relaxed text-[#5C4A00]">
      {children}
    </div>
  );
}

/** Caixa tracejada de agrupamento (Region / AZ / VPC / "AWS Cloud"), como nos diagramas. */
export function GroupBox({
  label,
  color = '#00A4A6',
  children,
  className = '',
}: {
  label: ReactNode;
  color?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative rounded-xl border-2 border-dashed px-4 pb-4 pt-6 ${className}`} style={{ borderColor: color }}>
      <span className="absolute -top-3 left-3 rounded-md bg-white px-2 text-xs font-semibold" style={{ color }}>
        {label}
      </span>
      {children}
    </div>
  );
}
