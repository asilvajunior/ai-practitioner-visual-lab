import type { ReactNode } from 'react';
import { Panel } from '../../components/ui';
import { ExamTip } from '../../components/demo';
import { AwsIcon, type AwsIconName } from '../../components/aws';

/** Moldura padrão de cada serviço: ícone oficial + nome + "o que faz" + demo + dica de prova. */
export function ServiceFrame({ icon, name, what, children, exam }: { icon: AwsIconName; name: string; what: string; children: ReactNode; exam: ReactNode }) {
  return (
    <div className="space-y-5">
      <Panel>
        <div className="mb-4 flex items-center gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm"><AwsIcon name={icon} size={44} /></div>
          <div>
            <h3 className="text-xl font-bold text-ink">{name}</h3>
            <p className="text-sm text-slate-500">{what}</p>
          </div>
        </div>
        {children}
      </Panel>
      <ExamTip>{exam}</ExamTip>
    </div>
  );
}
