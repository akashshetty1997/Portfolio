import { Img, ext } from './img';

type Props = {
  about: { heading: string; lead: string; portrait: string | null; portraitAlt: string; details: readonly { title: string; when: string }[] };
  path: { year: string; label: string }[];
  line: string;
};

export function About({ about, path, line }: Props) {
  const half = Math.ceil(about.details.length / 2);
  const item = (d: { title: string; when: string }) => <p key={d.title}><b>{d.title}</b>{d.when}</p>;
  return (
    <section id="about" aria-labelledby="about-h">
      <div className="about">
        <div className="photo">
          {about.portrait && <Img src={about.portrait} alt={about.portraitAlt} />}
          <span className="land l-about" data-pose="sit" data-face="left" data-bub="left" data-say={line}></span>
        </div>
        <div>
          <p className="eyebrow">About</p>
          <h2 id="about-h" className="d">{about.heading}</h2>
          <p className="lead">{about.lead}</p>
        </div>
      </div>
      {path.length > 0 && (
        <ol className="path" aria-label="Career path">
          {path.map((s) => <li key={s.label}><b>{s.year}</b>{s.label}</li>)}
        </ol>
      )}
      <details>
        <summary>Experience and education</summary>
        <div className="dl">
          <div>{about.details.slice(0, half).map(item)}</div>
          <div>
            {about.details.slice(half).map(item)}
            <p><a className="ul" href="/resume" {...ext}>Full résumé ↗</a></p>
          </div>
        </div>
      </details>
    </section>
  );
}
