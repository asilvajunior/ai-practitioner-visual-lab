import { useParams, Link } from 'react-router-dom';
import { topics } from '../topics';
import { TopicShell } from '../components/TopicShell';

export function TopicPage() {
  const { id } = useParams();
  const topic = topics.find((t) => t.id === id);

  if (!topic) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-5xl">🤔</p>
        <h1 className="mt-4 text-xl font-semibold text-ink">Tópico não encontrado</h1>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-white/20"
        >
          Voltar ao painel
        </Link>
      </div>
    );
  }

  return <TopicShell topic={topic} />;
}
