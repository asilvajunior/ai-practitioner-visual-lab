import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { AwsIconName } from './components/aws';

/** Uma aba dentro de um tópico (ex.: "Síncrona", "Assíncrona"). */
export interface TopicTab {
  id: string;
  label: string;
  /** Componente React que desenha a demonstração/animação da aba. */
  Component: ComponentType;
}

/** Um tópico do laboratório (ex.: "Replicação de Dados"). */
export interface Topic {
  /** Usado na URL: /topico/:id */
  id: string;
  title: string;
  subtitle: string;
  /** Texto curto exibido no card do dashboard. */
  description: string;
  Icon: LucideIcon;
  /** Ícone oficial da AWS exibido no card e no cabeçalho (opcional; senão usa Icon). */
  aws?: AwsIconName;
  /** Módulo do curso AIF-C01 onde o tema aparece (ex.: 'Módulo 5'). */
  module: string;
  /** Cor de destaque em hex (ex.: '#10b981'). */
  accent: string;
  /** Agrupador no dashboard (ex.: "Dados", "Comunicação"). */
  category: string;
  tabs: TopicTab[];
}
