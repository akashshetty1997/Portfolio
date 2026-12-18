'use client';
import { useEffect, useRef, useState } from 'react';

type T = { id: number; out?: boolean };

// The trigger doubles as the replay control for the entrance.
export default function Toast() {
  const [toast, setToast] = useState<T | null>(null);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);
  const hide = () => {
    clear();
    setToast((t) => (t ? { ...t, out: true } : t));
    timers.current.push(window.setTimeout(() => setToast(null), 200));
  };
  const show = () => {
    clear();
    setToast({ id: Date.now() });
    timers.current.push(window.setTimeout(hide, 4000));
  };
  return (
    <div className="lib-stage ts-stage">
      <button type="button" className="ts-trigger" onClick={show}>{toast ? 'Show again' : 'Save draft'}</button>
      <div className="ts-region" role="status">
        {toast && (
          <div key={toast.id} className="ts" data-out={toast.out || undefined}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor" opacity=".18" /><path d="m6 10.5 2.5 2.5L14 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>Draft saved</span>
            <button type="button" aria-label="Dismiss" onClick={hide}>×</button>
          </div>
        )}
      </div>
    </div>
  );
}
