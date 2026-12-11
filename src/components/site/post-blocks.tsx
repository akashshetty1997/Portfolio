// Markdoc blocks for blog posts (see src/lib/markdoc.ts). Server-rendered; only the copy button runs in the browser.
import type { ReactNode } from 'react';
import { CopyButton } from './copy-button';

export function Details({ summary, copy = false, children }: { summary: string; copy?: boolean; children?: ReactNode }) {
  return (
    <details className="more-box">
      <summary>{summary}</summary>
      <div className="more-body">
        {children}
        {copy && <CopyButton />}
      </div>
    </details>
  );
}

export function Flow({ steps, caption = '' }: { steps: string[]; caption?: string }) {
  return (
    <figure className="flow">
      <ol>{steps.map((s, i) => <li key={i}><span>{i + 1}</span>{s}</li>)}</ol>
      {caption && <figcaption className="cap">{caption}</figcaption>}
    </figure>
  );
}

type Row = { label: string; before: number; after: number };

// A real table, so screen readers get the numbers; the bars are decoration scaled to the largest value.
export function Bars({ title, before = 'Before', after = 'After', rows, note = '' }: { title: string; before?: string; after?: string; rows: Row[]; note?: string }) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.before, r.after]));
  const bar = (v: number, cls: string) => (
    <span className="bv"><i className={cls} style={{ width: `${(v / max) * 100}%` }} aria-hidden="true" /><b>{v}</b></span>
  );
  return (
    <figure className="bars">
      <table>
        <caption>{title}</caption>
        <thead><tr><th scope="col"><span className="sr">Action</span></th><th scope="col">{before}</th><th scope="col">{after}</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}><th scope="row">{r.label}</th><td>{bar(r.before, 'b0')}</td><td>{bar(r.after, 'b1')}</td></tr>
          ))}
        </tbody>
      </table>
      {note && <figcaption className="cap">{note}</figcaption>}
    </figure>
  );
}
