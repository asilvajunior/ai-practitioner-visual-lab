import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { topics } from '../topics';
import type { Topic } from '../types';
import { AwsIcon } from '../components/aws';
import { BrandBar } from '../components/BrandBar';

/** Agrupa os tópicos por categoria preservando a ordem de inserção. */
function groupByCategory(list: Topic[]) {
  const groups: { category: string; items: Topic[] }[] = [];
  for (const t of list) {
    let g = groups.find((x) => x.category === t.category);
    if (!g) {
      g = { category: t.category, items: [] };
      groups.push(g);
    }
    g.items.push(t);
  }
  return groups;
}

/** true se o tópico casa com a busca (título, descrição, categoria ou abas). */
function matches(t: Topic, q: string) {
  const hay = [t.title, t.subtitle, t.description, t.category, ...t.tabs.map((x) => x.label)]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

export function Dashboard() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => (q ? topics.filter((t) => matches(t, q)) : topics), [q]);
  const groups = groupByCategory(filtered);
  const totalTabs = topics.reduce((a, t) => a + t.tabs.length, 0);

  return (
    <>
    <BrandBar />
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Veja a IA funcionando
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-500">
          Escolha um tópico e acompanhe, passo a passo, o que acontece por dentro de um LLM,
          de uma aplicação RAG, de um agente ou de um modelo de ML. Tudo simulado no navegador,
          sem chamar a AWS.
        </p>
        <p className="mt-2 text-xs text-slate-400">{topics.length} tópicos · {totalTabs} demonstrações interativas</p>
      </header>

      <div className="mx-auto mb-10 max-w-xl">
        <div className="relative" style={{ ['--accent' as any]: '#6366f1' }}>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar tópico ou conceito (ex.: tokens, RAG, temperatura, guardrails)…"
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm text-slate-800 placeholder:text-slate-500 outline-none transition-colors focus:border-slate-400"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-slate-900" title="Limpar">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {groups.length === 0 && (
        <p className="py-16 text-center text-slate-500">
          Nenhum tópico encontrado para “<span className="text-slate-700">{query}</span>”.
        </p>
      )}

      {groups.map((group) => (
        <section key={group.category} className="mb-12">
          <h2 className="mb-4 flex items-center gap-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-px flex-1 bg-slate-200" />
            {group.category}
            <span className="h-px flex-1 bg-slate-200" />
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((topic, i) => {
              const { Icon } = topic;
              return (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    to={`/topico/${topic.id}`}
                    style={{ ['--accent' as any]: topic.accent, borderTopColor: topic.accent }}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 border-t-4 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-slate-200 hover:bg-white hover:shadow-md"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white transition-transform group-hover:scale-110">
                        {topic.aws ? <AwsIcon name={topic.aws} size={34} /> : <Icon className="h-6 w-6 accent-text" />}
                      </div>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                        {topic.tabs.length} demos
                      </span>
                      <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide accent-text">{topic.module}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-ink">{topic.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500">
                      {topic.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium accent-text opacity-0 transition-opacity group-hover:opacity-100">
                      Explorar →
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
    </>
  );
}
