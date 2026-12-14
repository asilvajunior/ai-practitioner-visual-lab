import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';

interface PlayControlsProps {
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  playLabel?: string;
  /** Rótulo do passo atual (opcional). */
  status?: string;
}

/** Barra de controles de animação reutilizada por todas as demonstrações. */
export function PlayControls({
  playing,
  onPlay,
  onPause,
  onReset,
  onNext,
  onPrev,
  playLabel = 'Iniciar',
  status,
}: PlayControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {playing ? (
        <button className="btn btn-primary" onClick={onPause}>
          <Pause className="h-4 w-4" /> Pausar
        </button>
      ) : (
        <button className="btn btn-primary" onClick={onPlay}>
          <Play className="h-4 w-4" /> {playLabel}
        </button>
      )}
      <button className="btn btn-ghost" onClick={onReset} title="Reiniciar">
        <RotateCcw className="h-4 w-4" /> Reiniciar
      </button>
      {onPrev && (
        <button className="btn btn-ghost !px-3" onClick={onPrev} title="Passo anterior">
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      {onNext && (
        <button className="btn btn-ghost !px-3" onClick={onNext} title="Próximo passo">
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
      {status && (
        <span className="ml-1 rounded-lg accent-soft accent-text px-3 py-1.5 text-xs font-medium">
          {status}
        </span>
      )}
    </div>
  );
}
