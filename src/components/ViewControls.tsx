import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Gauge } from 'lucide-react';
import { useSpeed } from '../lib/SpeedContext';

const SPEEDS = [0.5, 1, 2];

/** Controles globais: velocidade das animações e modo apresentação (tela cheia). */
export function ViewControls() {
  const { speed, setSpeed } = useSpeed();
  const [fs, setFs] = useState(false);

  useEffect(() => {
    const onChange = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFs = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
        <Gauge className="ml-1 h-3.5 w-3.5 text-slate-500" />
        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => setSpeed(s)}
            className={`rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
              speed === s ? 'accent-soft accent-text' : 'text-slate-500 hover:text-slate-900'
            }`}
            title={`Velocidade ${s}×`}
          >
            {s}×
          </button>
        ))}
      </div>
      <button
        onClick={toggleFs}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
        title="Modo apresentação (tela cheia)"
      >
        {fs ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        <span className="hidden sm:inline">{fs ? 'Sair' : 'Apresentar'}</span>
      </button>
    </div>
  );
}
