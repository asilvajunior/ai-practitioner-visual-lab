import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { Topic } from '../types';
import { Tabs } from './Tabs';
import { ViewControls } from './ViewControls';
import { AwsIcon } from './aws';
import { BrandBar } from './BrandBar';

/** Cabeçalho + abas de um tópico. Define a variável CSS --accent do tópico. */
export function TopicShell({ topic }: { topic: Topic }) {
  const { Icon } = topic;
  return (
    <div style={{ ['--accent' as any]: topic.accent }}>
      <BrandBar />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar ao painel
          </Link>
          <ViewControls />
        </div>

        <header className="mb-8 flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
            {topic.aws ? <AwsIcon name={topic.aws} size={44} /> : <Icon className="h-8 w-8 accent-text" />}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider accent-text">{topic.module} · {topic.category}</p>
            <h1 className="mt-0.5 text-2xl font-bold text-ink sm:text-3xl">{topic.title}</h1>
            <p className="mt-1 text-slate-500">{topic.subtitle}</p>
          </div>
        </header>

        <Tabs tabs={topic.tabs} />
      </div>
    </div>
  );
}
