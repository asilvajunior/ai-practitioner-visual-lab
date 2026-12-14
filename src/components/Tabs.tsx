import { useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import type { TopicTab } from '../types';

/** Barra de abas + conteúdo da aba selecionada (estilo dos prints). */
export function Tabs({ tabs }: { tabs: TopicTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  const Active: ComponentType = current.Component;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1.5">
        {tabs.map((t) => {
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`relative flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'text-ink' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-xl accent-soft accent-border border"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>
      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Active />
      </motion.div>
    </div>
  );
}
