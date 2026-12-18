import { CopyButton } from '@/components/site/copy-button';
import { refHref, sectionLabel, type Variation } from '@/lib/library';
import { ButtonDemo } from './button-demo';
import { LazyDemo } from './lazy-demo';
import { SliderDemo } from './slider';
import { BasicDemo } from './basic-demos';

// One variation of a family: live demo, name, verified aliases, summary, cross-references and its prompt.
export function VariationCard({ v, heading: H = 'h3' }: { v: Variation; heading?: 'h3' | 'h4' }) {
  return (
    <article className="lib-card lib-var" id={v.id}>
      {'lazy' in v.demo
        ? <LazyDemo slug={v.demo.lazy} name={v.name} />
        : <div className="lib-demo sm" role="group" aria-label={`${v.name}: live demo`}>{'button' in v.demo ? <ButtonDemo {...v.demo.button} /> : 'slider' in v.demo ? <SliderDemo {...v.demo.slider} /> : <div className="lib-stage"><BasicDemo {...v.demo} /></div>}</div>}
      <div className="lib-body">
        <H>{v.name}</H>
        {v.aliases.length > 0 && <p className="lib-aka">Also called {v.aliases.map((a, i) => <span key={a.name}>{i > 0 && ', '}<a className="ul" href={a.source}>{a.name}</a></span>)}</p>}
        <p className="lib-sum">{v.summary}</p>
        {v.refs?.map((r) => {
          const href = refHref(r);
          return (
            <p key={r.name} className="lib-ref">
              <span>{sectionLabel(r.section)}</span>
              {href ? <a className="ul" href={href}>{r.name} →</a> : <b>{r.name}</b>}
            </p>
          );
        })}
        <div className="lib-act">
          <CopyButton text={v.prompt} label="Copy prompt" className="copy lib-copy" />
          <details className="lib-pv">
            <summary>View prompt</summary>
            <pre>{v.prompt}</pre>
          </details>
        </div>
      </div>
    </article>
  );
}
