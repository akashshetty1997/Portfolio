import { CopyButton } from '@/components/site/copy-button';
import { familyHref, findTerm, liveHref, termHref, usedIn, type Pattern } from '@/lib/library';
import { LazyDemo } from './lazy-demo';
import { ThemeToggle } from './theme-toggle';

const host = (u: string) => new URL(u).hostname.replace(/^www\./, '');

// A Motion or Visual Styles pattern in the main area: one large live demo and its prompt.
export function PatternView({ p }: { p: Pattern }) {
  const uses = usedIn(p);
  return (
    <>
      <header className="lib-main-h">
        <h2>{p.name}</h2>
        <p className="lib-lede">{p.summary}</p>
        {p.confused.length > 0 && (
          <details className="lib-conf">
            <summary>Not the same as {p.confused.map((c) => c.name).join(', ')}</summary>
            <ul>{p.confused.map((c) => { const h = liveHref(c.href); return <li key={c.name}>{h ? <a className="ul" href={h}><b>{c.name}</b></a> : <b>{c.name}</b>}: {c.note}</li>; })}</ul>
          </details>
        )}
      </header>
      <div className="lib-bar"><span /><ThemeToggle /></div>
      <div className="lib-feature">
        <LazyDemo slug={p.slug} name={p.name} large />
        <div className="lib-act">
          <CopyButton text={p.prompt} label="Copy prompt" className="copy lib-copy" />
          <details className="lib-pv"><summary>View prompt</summary><pre>{p.prompt}</pre></details>
        </div>
        <p className="lib-about">{p.about}</p>
        {!!p.terms?.length && (
          <p className="lib-ref"><span>Words to know</span>{p.terms.map((id, i) => { const t = findTerm(id)!; return <span key={id} className="lib-ref-l">{i > 0 && ' · '}<a className="ul" href={termHref(t)}>{t.name}</a></span>; })}</p>
        )}
        {uses.length > 0 && (
          <p className="lib-ref"><span>Used in</span>{uses.map(({ family, variation }, i) => <span key={variation.id} className="lib-ref-l">{i > 0 && ' · '}<a className="ul" href={familyHref(family, variation)}>{family.name} → {variation.name}</a></span>)}</p>
        )}
      </div>
      <p className="lib-src">Sources: {p.sources.map((s, i) => <span key={s}>{i > 0 && ' · '}<a className="ul" href={s}>{host(s)}</a></span>)}</p>
    </>
  );
}
