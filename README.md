<p align="center">
<img src="assets/images/unicast_logo.png">
</p>

# AI Practitioner Visual Lab

**An interactive visual lab to teach AI, ML and Generative AI concepts for the AWS Certified AI Practitioner (AIF-C01)**

This project brings together step-by-step animations of what happens inside an LLM, a RAG application, an AI agent and a guardrail, plus short demos of the AWS AI services that show up on the exam. Built to be used live in class: open a topic, hit **Iniciar**, and show visually how it actually works.

> **Learn AI on AWS by watching the model work, not just reading about it.**

## 🎯 How to Use

1. **Pick a topic**: open the dashboard and click one of the cards
2. **Pick a demo**: each topic has several tabs (e.g. temperature, Top-P, Top-K...)
3. **Control the animation**: use play / pause / step-by-step, sliders and checkboxes to go at your own pace
4. **Read the context**: the **Characteristics**, **When to Use** and **Key Differences** blocks and the yellow summary bar close out each demo

## 🎓 Topics Included

### Machine Learning Fundamentals
- Types of Learning — supervised classifier, live k-means, reinforcement learning agent on a grid
- Model Metrics — confusion matrix with a draggable threshold (precision, recall, F1), the accuracy trap
- Overfitting, Underfitting & Bias × Variance — polynomial complexity slider, bias × variance target
- Inference Types — real-time, serverless, asynchronous, batch
- ML Lifecycle & MLOps — lifecycle with SageMaker AI services, data drift triggering retraining

### AWS AI Services
- Input → output map and one short demo per service: Polly (real speech in the browser), Transcribe, Translate, Comprehend, Textract, Rekognition, Lex and Personalize, plus a "which service?" quiz

### Generative AI Fundamentals
- Tokens, Cost & Context Window — tokenizer with cost calculator, context window overflow
- How an LLM Generates Text — next token, temperature, Top-P and Top-K live, max tokens and stop sequences, hallucination (why it happens and how to reduce it)
- Embeddings & Semantic Search — 2D vector space, keyword × semantic search

### Applications with Foundation Models
- RAG Step by Step — ingestion, query with augmented prompt, with × without RAG
- Prompt Engineering — prompt anatomy, zero-shot, few-shot, chain-of-thought, prompt injection
- AI Agents — ReAct loop with tools, multi-agent with supervisor, MCP
- Foundation Model Customization — customization ladder, distillation, "which one?" quiz
- Foundation Model Evaluation — ROUGE and BLEU computed live, LLM-as-a-judge

### Responsible AI & Security
- Amazon Bedrock Guardrails — normal, denied topic, masked PII, grounding, prompt injection
- AI Security & Auditing — CloudTrail × invocation logging, PrivateLink × NAT, shared responsibility quiz

### Architecture & Costs
- Generative AI Costs — calculator for Standard, Flex, Batch, Priority and Provisioned Throughput

> Teaching numbers (tokenizer, scores, metrics) are simulated. Bedrock prices used in the calculators were checked against the official pricing page when the course was produced; check them again before recording.

## 🚀 Quick Start

### 📋 Prerequisites
- [Docker](https://www.docker.com/get-started) installed
- [Docker Compose](https://docs.docker.com/compose/install/) installed

### 🏃‍♂️ Run the Lab

```bash
# 1. Clone this repository
git clone https://github.com/asilvajunior/ai-practitioner-visual-lab.git
cd ai-practitioner-visual-lab

# 2. Run with Docker Compose
docker compose up --build -d

# 3. Access
open http://localhost:8081
```

### 🛑 Stop

```bash
docker compose down
```

> The port can be changed in `docker-compose.yml` (`"8081:80"`).

## 🏗️ Architecture

```
🎨 SPA (React + Vite)  --multi-stage build-->  🐳 Nginx  -->  localhost:8081
```

There's no backend or database: everything runs in the browser, with no calls to AWS and no credentials. The interface is in Brazilian Portuguese. Docker just packages the static build and serves it with Nginx.

## 🛠️ Development

### 🐳 With Docker (Recommended)
```bash
# Run in development mode
docker compose up

# Watch logs in real-time
docker compose logs -f

# Rebuild after changes
docker compose up --build
```

### 💻 Local Development (without Docker)
```bash
npm install
npm run dev
```
Open the address Vite prints (default http://localhost:5173).

## ➕ How to Add a New Topic

The project was built to be easy to extend:

1. Create `src/topics/my-topic.tsx` exporting a `Topic`:

```tsx
import { Boxes } from 'lucide-react';
import type { Topic } from '../types';

function MyDemo() {
  return <div>...animation here...</div>;
}

export const myTopic: Topic = {
  id: 'my-topic',
  title: 'My Topic',
  subtitle: 'Short description',
  description: 'Text for the dashboard card.',
  Icon: Boxes,
  aws: 'bedrock',            // optional official AWS icon
  module: 'Módulo 5',        // course module where the topic appears
  accent: '#38bdf8',         // accent color (hex)
  category: 'Fundamentos de IA Generativa',
  tabs: [
    { id: 'demo', label: 'Demo', Component: MyDemo },
  ],
};
```

2. Register it in `src/topics/index.ts`:

```ts
import { myTopic } from './my-topic';
export const topics = [ /* ... */, myTopic ];
```

Done — the card shows up on the dashboard automatically, grouped by `category`.

### Reusable Building Blocks

- `useAutoSteps({ total, interval })` — controls steps with play/pause/reset.
- `<PlayControls />` — animation control bar.
- `<Stage />`, `<NodeBox />`, `<Bar />` — stage and visual elements (`src/components/viz.tsx`).
- `<AwsIcon />`, `<AwsNode />`, `<GroupBox />`, `<SummaryBar />` — official AWS icons, grouped boxes and the yellow summary bar (`src/components/aws.tsx`).
- `<Panel />`, `<Callout />`, `<Chip />`, `<SectionTitle />` — base UI (`src/components/ui.tsx`).
- `<Characteristics />`, `<WhenToUse />`, `<KeyDifferences />`, `<StepFlow />` — info blocks (`src/components/InfoBlocks.tsx`).

## 📁 Project Structure

```
ai-practitioner-visual-lab/
├── 🎨 src/
│   ├── components/        # Reusable UI, visualization and AWS icon pieces
│   ├── lib/                # Hooks and context (useAutoSteps, SpeedContext)
│   ├── pages/               # Dashboard and topic page
│   ├── topics/              # One file (or folder) per topic (17 total)
│   └── types.ts
│
├── 🖼️ public/aws/          # Official AWS Architecture Icons (SVG)
├── 🐳 Dockerfile           # Multi-stage build + Nginx
├── 🐳 docker-compose.yml   # Local orchestration
├── ⚙️ nginx.conf
└── 📋 README.md            # This file
```

## 🎨 Technologies Used

- **React 18** + **TypeScript** — UI and typing
- **Vite** — build and dev server
- **Tailwind CSS** — styling
- **Framer Motion** — animations
- **React Router** — navigation between topics
- **lucide-react** + **AWS Architecture Icons** — icons
- **Docker** + **Nginx** — production build and serving

## 🎯 Features

- ✅ 17 AIF-C01 topics with 51 interactive demos
- ✅ Play / pause / step-by-step controls, sliders and quizzes
- ✅ Each topic tagged with the course module where it appears
- ✅ Structure ready to add new topics in minutes
- ✅ 100% front-end — no backend, no database, no AWS account needed
- ✅ Production build served with Nginx via Docker multi-stage

## ❓ Common Issues

### 🐳 Docker won't start
```bash
# Check if Docker is running
docker --version
docker ps

# Clean old containers
docker compose down -v
docker system prune -f
```

### 🌐 Page won't load
```bash
# Check logs
docker compose logs

# Check if the port is free
lsof -i :8081
```

## 🤝 How to Contribute

1. 🍴 Fork the project
2. 🌿 Create a feature branch (`git checkout -b feature/new-topic`)
3. 📝 Commit your changes (`git commit -m 'Add new topic'`)
4. 📤 Push to the branch (`git push origin feature/new-topic`)
5. 🔄 Open a Pull Request

## 🎉 Happy Learning!

<p align='center'>
  Do you like my open source projects? <a href='https://stars.github.com/nominate/'>Nominate me to Github Stars ⭐</a>
</p>

## :memo: License

This project is under [MIT License](./LICENSE).
