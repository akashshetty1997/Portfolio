'use client';
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
const KEY = 'lib-theme';

// Flips only the demo surfaces (via html[data-demo-theme]); the portfolio itself stays light.
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');
  const apply = (t: Theme) => {
    setTheme(t);
    document.documentElement.dataset.demoTheme = t;
  };
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    apply(saved === 'dark' || saved === 'light' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }, []);
  const pick = (t: Theme) => {
    apply(t);
    try { localStorage.setItem(KEY, t); } catch {}
  };
  return (
    <div className="lib-seg sm" role="group" aria-label="Demo preview theme">
      <span>Preview</span>
      {(['light', 'dark'] as const).map((t) => (
        <button key={t} type="button" aria-pressed={theme === t} onClick={() => pick(t)}>{t === 'light' ? 'Light' : 'Dark'}</button>
      ))}
    </div>
  );
}
