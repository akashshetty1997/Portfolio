import { hasPage, type Project, type Video } from '@/lib/content';
import { Img, ext } from './img';

const PHONES = [
  { cls: 'a', depth: '.7' },
  { cls: 'b', depth: '.25' },
  { cls: 'c', depth: '1' },
];

export function VideoChip({ video, title = 'Watch the demo', sub }: { video: Video; title?: string; sub?: string }) {
  const tall = video.aspect === '9/16';
  return (
    <button className={tall ? 'vid' : 'vid h'} type="button" data-video={video.src} data-aspect={video.aspect} data-caption={video.caption}>
      <span className="vt">
        {video.thumbnail && <Img src={video.thumbnail} />}
        <i aria-hidden="true">▶</i>
      </span>
      <span><b>{title}</b><small>{sub ?? (tall ? 'Product demo · vertical video' : 'Product demo · video')}</small></span>
    </button>
  );
}

// span, not ul: it also sits inside the row's link, where block lists are not allowed.
function Stack({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return <span className="stack" role="list" aria-label="Built with">{items.map((t) => <span key={t} role="listitem">{t}</span>)}</span>;
}

function Links({ links }: { links: Project['links'] }) {
  const { website, appStore, googlePlay, repo } = links;
  if (!appStore && !googlePlay) {
    if (website) return <a className="btn" href={website} {...ext}>See the product <span aria-hidden="true">→</span></a>;
    if (repo) return <a className="btn" href={repo} {...ext}>Repository <span aria-hidden="true">↗</span></a>;
    return null;
  }
  return (
    <div className="stores">
      {appStore && <a className="btn" href={appStore} {...ext}>App Store <span aria-hidden="true">↗</span></a>}
      {googlePlay && <a className={appStore ? 'btn ghost' : 'btn'} href={googlePlay} {...ext}>Google Play <span aria-hidden="true">↗</span></a>}
      {website && <a className="ul" href={website} {...ext}>Website ↗</a>}
      {repo && <a className="ul" href={repo} {...ext}>Repository ↗</a>}
    </div>
  );
}

export function Feature({ p, index, line, heading = 'h3' }: { p: Project; index: number; line?: string; heading?: 'h1' | 'h3' }) {
  const Title = heading;
  const role = p.role && (p.current ? `${p.role}, current` : p.role);
  const cls = ['feat', index % 2 ? 'rev' : '', index === 0 ? 'first' : ''].filter(Boolean).join(' ');
  return (
    <article className={cls} id={p.slug} data-p={p.slug} aria-labelledby={`${p.slug}-h`}>
      <div>
        {(p.status || role) && (
          <p className="meta">
            {p.status && <span className="live"><i></i>{p.status}</span>}
            {p.status && role && <span>·</span>}
            {role && <span>{role}</span>}
          </p>
        )}
        <Title id={`${p.slug}-h`} className="d">{p.title}</Title>
        {p.oneLiner && <p className="lead">{p.oneLiner}</p>}
        <Stack items={p.stack} />
        {p.facts.length > 0 && (
          <ul className="facts">
            {p.facts.map((f) => <li key={f.label}><b>{f.value}</b><span>{f.label}</span></li>)}
          </ul>
        )}
        <Links links={p.links} />
        {p.video && <VideoChip video={p.video} />}
      </div>
      {/* No screens, no stage: a page-only project (e.g. Krue) would get an empty panel. Home features always have screens. */}
      {p.screens.length > 0 && (
        <div className="stage">
          {p.stage === 'ring' && p.logo && <img className="bigring" src={p.logo} alt="" aria-hidden="true" />}
          <div className="phones">
            {p.screens.map((s, i) => (
              <div key={s.src} className={`ph ${PHONES[i].cls}`} data-depth={PHONES[i].depth}><Img src={s.src} alt={s.alt} /></div>
            ))}
          </div>
          {p.screensNote && <span className="note">{p.screensNote}</span>}
          {index === 0 && line !== undefined && <span className="land l-work" data-pose="point" data-face="left" data-bub="left" data-say={line}></span>}
        </div>
      )}
    </article>
  );
}

function Row({ p }: { p: Project }) {
  const page = hasPage(p);
  const href = page ? `/projects/${p.slug}` : p.links.website ?? p.links.repo ?? p.links.appStore ?? p.links.googlePlay;
  const inner = (
    <>
      <span className="mini app" data-p={p.slug}><span className="lg">{p.logo ? <Img src={p.logo} /> : <b className="ini" aria-hidden="true">{p.title[0]}</b>}</span></span>
      <span><h3 className="d">{p.title}</h3>{p.oneLiner && <span className="mut">{p.oneLiner}</span>}<Stack items={p.stack} /></span>
      <span className="go" aria-hidden="true">→</span>
    </>
  );
  if (!href) return <div className="row" id={p.slug}>{inner}</div>;
  return <a className="row" id={p.slug} href={href} {...(page ? {} : ext)}>{inner}</a>;
}

export function Work({ featured, also, line }: { featured: Project[]; also: Project[]; line: string }) {
  const blocks = featured.filter((p) => p.screens.length > 0);
  const rows = [...featured.filter((p) => p.screens.length === 0), ...also.filter((p) => p.oneLiner)];
  const extra = also.filter((p) => !p.oneLiner).flatMap((p) => {
    const href = p.links.website ?? p.links.repo ?? p.links.appStore ?? p.links.googlePlay;
    return href ? [{ title: p.title, href }] : [];
  });
  return (
    <section id="projects" aria-labelledby="projects-h">
      <p className="eyebrow">Projects</p>
      <h2 id="projects-h" className="d">Things I’ve built.</h2>
      {blocks.map((p, i) => <Feature key={p.slug} p={p} index={i} line={line} />)}
      {rows.length > 0 && <div className="rows">{rows.map((p) => <Row key={p.slug} p={p} />)}</div>}
      {extra.length > 0 && (
        <p className="more">
          <b>Also</b>
          {extra.map((e) => <a key={e.href} className="ul" href={e.href} {...ext}>{e.title}</a>)}
        </p>
      )}
    </section>
  );
}
