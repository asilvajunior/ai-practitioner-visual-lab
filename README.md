# AI Practitioner Visual Lab

**Laboratório visual interativo para o curso AWS Certified AI Practitioner (AIF-C01).**

Animações passo a passo do que acontece por dentro de um LLM, de uma aplicação RAG, de um agente e de um guardrail.
Feito para usar ao vivo na gravação: abra um tópico, clique em **Iniciar** e mostre funcionando.

Tudo é **simulado no navegador**: nenhuma chamada à AWS, sem custo e sem credenciais. Funciona offline.
Visual no padrão dos slides do curso (tema claro, ícones oficiais AWS Architecture Icons, barra amarela de resumo).

## Tópicos (17 tópicos · 51 demos)

| Tópico | Módulo | Demos |
|---|---|---|
| Tipos de Aprendizado | 2 | Classificador aprendendo a fronteira · k-means ao vivo · agente por reforço numa grade |
| Métricas de Modelos | 2 e 4 | Matriz de confusão com limiar arrastável (precision, recall, F1) · armadilha da acurácia |
| Overfitting, Underfitting e Viés × Variância | 2 e 8 | Polinômio com slider de complexidade (erro de treino × teste) · alvo de viés × variância |
| Tipos de Inferência | 4 | Real-time · serverless · assíncrona · batch · comparação |
| Ciclo de Vida de ML e MLOps | 4 | Ciclo com os serviços do SageMaker AI · data drift disparando re-treino |
| Serviços de IA da AWS | 3 | Mapa entrada → saída · Polly (fala de verdade no navegador) · Transcribe · Translate · Comprehend · Textract · Rekognition · Lex · Personalize · quiz "qual serviço?" |
| Tokens, Custo e Janela de Contexto | 5 | Tokenização com calculadora de custo (Nova Micro/Lite/Pro) · janela de contexto estourando |
| Como o LLM Gera Texto | 5 e 6 | Próximo token · Temperatura, Top-P e Top-K ao vivo · Max tokens e stop sequence · Alucinação (por que acontece e como reduzir) |
| Embeddings e Busca Semântica | 5 e 6 | Espaço vetorial 2D · palavra-chave × semântica |
| RAG Passo a Passo | 6 | Ingestão · consulta com prompt aumentado · com × sem RAG |
| Prompt Engineering | 6 | Anatomia do prompt · zero-shot, few-shot, chain-of-thought · prompt injection |
| Agentes de IA | 7 | Loop ReAct com ferramentas · multiagente com supervisor · MCP |
| Customização de Foundation Models | 7 | Escada de customização · distillation · quiz "qual escolher?" |
| Avaliação de Foundation Models | 7 | ROUGE e BLEU calculados ao vivo · LLM-as-a-judge |
| Amazon Bedrock Guardrails | 8 | 5 cenários: normal, tópico negado, PII mascarada, grounding, prompt injection |
| Segurança e Auditoria de IA | 9 | CloudTrail × invocation logging · PrivateLink × NAT · responsabilidade compartilhada (quiz) |
| Custos de IA Generativa | 10 | Calculadora: Standard, Flex, Batch, Priority e Provisioned Throughput |

Números didáticos (tokenizador, scores, métricas) são simulados; os preços do Bedrock usados nas calculadoras foram
conferidos na página oficial durante a produção do curso. Confira de novo antes de gravar.

## Rodar

```bash
npm install
npm run dev          # http://localhost:5173
```

Ou com Docker:

```bash
docker compose up --build -d   # http://localhost:8081
```

## Adicionar um tópico

1. Crie `src/topics/meu-topico.tsx` exportando um `Topic` (veja `rag.tsx` como modelo).
2. Registre em `src/topics/index.ts`.
3. Ícones AWS ficam em `public/aws/*.svg` (extraídos do deck oficial usado nos slides) e são usados via `<AwsNode icon="bedrock" />`.

Base do app: [system-design-for-devops](https://github.com/asilvajunior/system-design-for-devops).
