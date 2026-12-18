import { CopyButton } from '@/components/site/copy-button';
import { boardHref, findTerm, patternHref, patternsUsing, termHref, termUses } from '@/lib/library';
import { Compare } from './compare';
import { ThemeToggle } from './theme-toggle';

const host = (u: string) => new URL(u).hostname.replace(/^www\./, '');

// An Interaction & UX term: one shared definition, the comparison, then what to tell your AI for each component.
export function TermView({ id }: { id: string }) {
  const x = findTerm(id)!;
  const uses = termUses(id);
  const seen = patternsUsing(id);
  const asks = [...uses.map((u) => ({ key: u.family.slug, label: `For ${u.family.name.split(' / ')[0].toLowerCase()}`, prompt: u.prompt, href: boardHref(u.family, u.board, id) })), ...(x.prompt ? [{ key: 'any', label: 'For anything else', prompt: x.prompt, href: '' }] : [])];
  return (
    <>
      <header className="lib-main-h">
        <h2>{x.name}</h2>
        <p className="lib-lede">{x.plain}</p>
        {x.aka && <p className="lib-aka">Also called {x.aka.map((a, i) => <span key={a.name}>{i > 0 && ', '}<a className="ul" href={a.source}>{a.name}</a></span>)}</p>}
        {x.detail && <p className="vb-detail">{x.detail}</p>}
      </header>
      {x.compare && <><div className="lib-bar"><span /><ThemeToggle /></div><Compare id={x.id} /></>}
      <div className="lib-group">
        <h3 className="lib-group-h">Tell your AI <span>The same word, with a ready prompt for each place you might use it.</span></h3>
        <ul className="tv-asks">
          {asks.map((a) => (
            <li key={a.key}>
              <p className="vb-ask-h">{a.label}{a.href && <> · <a className="ul" href={a.href}>see it live</a></>}</p>
              <p className="vb-prompt">{a.prompt}</p>
              <CopyButton text={a.prompt} label="Copy prompt" className="copy lib-copy" />
            </li>
          ))}
        </ul>
      </div>
      {seen.length > 0 && (
        <p className="vb-rel"><span>See it in</span>{seen.map((p) => <a key={p.slug} className="ul" href={patternHref(p)}>{p.name}</a>)}</p>
      )}
      {x.related.length > 0 && (
        <p className="vb-rel"><span>Related</span>{x.related.map((r) => { const t = findTerm(r)!; return <a key={r} className="ul" href={termHref(t)}>{t.name}</a>; })}</p>
      )}
      {x.sources && <p className="lib-src">Sources: {x.sources.map((s, i) => <span key={s}>{i > 0 && ' · '}<a className="ul" href={s}>{host(s)}</a></span>)}</p>}
    </>
  );
}
