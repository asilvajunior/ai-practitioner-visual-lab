import type { Topic } from '../types';
import { aprendizado } from './aprendizado';
import { metricas } from './metricas';
import { overfitting } from './overfitting';
import { inferencia } from './inferencia';
import { mlops } from './mlops';
import { servicos } from './servicos';
import { tokens } from './tokens';
import { geracao } from './geracao';
import { embeddings } from './embeddings';
import { rag } from './rag';
import { prompt } from './prompt';
import { agentes } from './agentes';
import { customizacao } from './customizacao';
import { avaliacao } from './avaliacao';
import { guardrails } from './guardrails';
import { seguranca } from './seguranca';
import { custos } from './custos';

/**
 * Registro central de tópicos do laboratório.
 *
 * Para adicionar um novo tópico:
 *   1. Crie `src/topics/meu-topico.tsx` exportando um `Topic`.
 *   2. Importe aqui e adicione ao array (a ordem é a do dashboard, agrupada por `category`).
 */
export const topics: Topic[] = [
  // Fundamentos de Machine Learning (Módulos 2 e 4)
  aprendizado,
  metricas,
  overfitting,
  inferencia,
  mlops,
  // Serviços de IA da AWS (Módulo 3)
  servicos,
  // Fundamentos de IA Generativa (Módulo 5)
  tokens,
  geracao,
  embeddings,
  // Aplicações com Foundation Models (Módulos 6 e 7)
  rag,
  prompt,
  agentes,
  customizacao,
  avaliacao,
  // IA Responsável e Segurança (Módulos 8 e 9)
  guardrails,
  seguranca,
  // Arquitetura e Custos (Módulo 10)
  custos,
];
