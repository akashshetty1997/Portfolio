'use client';
import posthog from 'posthog-js';
import { useState } from 'react';

// Old-API fallback for pages where the async clipboard is missing (plain http on a LAN) or refused.
function copyByCommand(text: string) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.append(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('copy refused');
}

// Copies `text`, or else the text of the code block in the same <details>.
export function CopyButton({ text, label = 'Copy', className = 'copy' }: { text?: string; label?: string; className?: string } = {}) {
  const [state, setState] = useState<'' | 'Copied' | 'Copy failed'>('');
  return (
    <button
      type="button"
      className={className}
      onClick={async (e) => {
        const value = text ?? e.currentTarget.closest('details')?.querySelector('pre')?.textContent ?? '';
        // Library buttons pass a prompt as `text`; blog code blocks don't.
        posthog.capture('content_copied', { kind: text ? 'prompt' : 'code', label, page: location.pathname });
        try {
          if (navigator.clipboard) await navigator.clipboard.writeText(value);
          else copyByCommand(value);
          setState('Copied');
        } catch {
          try {
            copyByCommand(value);
            setState('Copied');
          } catch {
            setState('Copy failed'); // no clipboard permission at all
          }
        }
        setTimeout(() => setState(''), 1600);
      }}
    >
      <span aria-live="polite">{state || label}</span>
    </button>
  );
}
