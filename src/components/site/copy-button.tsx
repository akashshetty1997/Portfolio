'use client';
import { useState } from 'react';

// Copies the text of the code block in the same <details>.
export function CopyButton() {
  const [state, setState] = useState<'' | 'Copied' | 'Copy failed'>('');
  return (
    <button
      type="button"
      className="copy"
      onClick={async (e) => {
        const text = e.currentTarget.closest('details')?.querySelector('pre')?.textContent ?? '';
        try {
          await navigator.clipboard.writeText(text);
          setState('Copied');
        } catch {
          setState('Copy failed'); // no clipboard permission, or an insecure page
        }
        setTimeout(() => setState(''), 1600);
      }}
    >
      <span aria-live="polite">{state || 'Copy'}</span>
    </button>
  );
}
