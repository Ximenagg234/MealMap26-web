'use client';

import { THEME_LABELS, THEMES } from '@/lib/theme';
import { useThemeStore } from '@/stores/theme-store';

// Para elegir entre seguir al sistema, el tema claro o el oscuro
export function ThemeCard() {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <section
      aria-labelledby="theme-title"
      className="flex flex-col gap-3 rounded-card bg-card p-6 shadow-soft"
    >
      <h2 id="theme-title" className="text-lg font-semibold">
        Apariencia
      </h2>
      <div
        role="radiogroup"
        aria-labelledby="theme-title"
        className="flex gap-2"
      >
        {THEMES.map((name) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={theme === name}
            onClick={() => setTheme(name)}
            className={`min-h-11 flex-1 rounded-full px-4 font-semibold transition duration-200 ${
              theme === name
                ? 'bg-primary text-on-primary'
                : 'border border-border hover:bg-soft'
            }`}
          >
            {THEME_LABELS[name]}
          </button>
        ))}
      </div>
    </section>
  );
}
