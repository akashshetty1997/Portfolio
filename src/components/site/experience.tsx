import type { Role } from '@/lib/content';

// **word** in a highlight renders bold; odd split parts are the bold ones.
const rich = (h: string) => h.split(/\*\*(.+?)\*\*/).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));

// Work = jobs (from the Experience entries). Projects are a separate section.
export function Experience({ roles }: { roles: Role[] }) {
  return (
    <section id="work" className="jobs-s" aria-labelledby="work-h">
      <p className="eyebrow">Work</p>
      <h2 id="work-h" className="d sm">Where I’ve worked.</h2>
      <div className="joblist">
      <span className="land l-jobs" data-pose="point" data-face="left" data-bub="left"></span>
      <ol className="jobs">
        {roles.map((r) => (
          <li key={r.slug} className="job">
            <p className="pm">
              <b className="cat">{r.org}</b>
              {(r.start || r.end) && <span>{r.start}{r.start && ' – '}{r.end || 'Present'}</span>}
            </p>
            <div>
              <h3>{r.title}</h3>
              {r.highlights.length > 0 && <ul className="mut">{r.highlights.map((h) => <li key={h}>{rich(h)}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
