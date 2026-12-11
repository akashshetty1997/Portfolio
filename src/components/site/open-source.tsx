import type { Project } from '@/lib/content';
import { Img, ext } from './img';

const since = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function OpenSource({ projects, line, heading = 'h2' }: { projects: Project[]; line?: string; heading?: 'h1' | 'h2' }) {
  const Title = heading;
  return (
    <section id="oss" className="os" aria-labelledby="oss-h">
      <p className="eyebrow">Giving back</p>
      <Title id="oss-h" className="d sm">Open-source contributions.</Title>
      <div className="oslist">
        {line !== undefined && <span className="land l-oss" data-pose="point" data-face="left" data-bub="left" data-say={line}></span>}
        {projects.map((p) => {
          const name = p.organisation || p.title;
          const logo = p.logo && <Img src={p.logo} alt={name} />;
          return (
            <article className="osrow" key={p.slug} id={p.slug}>
              {p.links.website ? <a className="oslogo" href={p.links.website} {...ext}>{logo}</a> : <span className="oslogo">{logo}</span>}
              <div>
                <h3>{name}{p.since && <span className="mut"> · contributor since {since(p.since)}</span>}</h3>
                {(p.summary || p.oneLiner) && <p className="mut">{p.summary || p.oneLiner}</p>}
                {p.pullRequests.length > 0 && (
                  <p className="prs">
                    <span>Merged PRs</span>
                    {p.pullRequests.map((pr) => <a key={pr.url} className="ul" href={pr.url} {...ext}>{pr.title}</a>)}
                  </p>
                )}
              </div>
              {p.links.repo && <a className="ul repo" href={p.links.repo} {...ext}>Repository ↗</a>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
