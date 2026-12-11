import { ext } from './img';

type Social = { label: string; url: string | null };

export function Contact({ email, socials, line }: { email: string; socials: readonly Social[]; line: string }) {
  return (
    <section className="contact" id="contact" aria-labelledby="say" style={{ paddingTop: 'clamp(80px,10vw,140px)' }}>
      <h2 id="say" className="d say">Say hi<span>.</span></h2>
      <a className="mail" href={`mailto:${email}`}>{email}</a>
      <div className="cta">
        {socials.map((s) => s.url && <a key={s.url} className="ul" href={s.url} {...ext}>{s.label}</a>)}
        <a className="ul" href="/resume" {...ext}>Résumé ↗</a>
      </div>
      <span className="land l-contact" data-pose="wave" data-face="left" data-bub="left" data-say={line}></span>
    </section>
  );
}

export function Footer({ name, guide }: { name: string; guide: boolean }) {
  return (
    <footer>
      <span>© {new Date().getFullYear()} {name}</span>
      <nav aria-label="Footer">
        {guide && <button type="button" className="showg">Show guide</button>}
        <button type="button" className="litet" aria-pressed="false">Lite mode: off</button>
      </nav>
    </footer>
  );
}
