import type { Project } from '@/lib/content';
import { Img, ext } from './img';

// Slot n keeps the prototype's position, parallax depth and tap tone for the nth featured project.
const SLOTS = [
  { cls: 's1', depth: '1.1', tone: '0' },
  { cls: 's2', depth: '1.5', tone: '7' },
  { cls: 's3', depth: '.6', tone: '4' },
];

type Props = {
  firstName: string;
  role: string;
  availability: { open: boolean; label: string };
  email: string;
  socials: { label: string; url: string | null }[];
  featured: Project[];
  prompt: string | null;
};

export function Hero({ firstName, role, availability, email, socials, featured, prompt }: Props) {
  return (
    <section className="hero" style={{ paddingTop: 0 }} aria-labelledby="hi">
      <div>
        <h1 id="hi" className="d" data-depth=".25"><span>Hi, I’m</span><span>{firstName}.</span></h1>
        <p className="sub">{role}</p>
        {availability.open && availability.label && <p className="status"><i></i>{availability.label}</p>}
        <div className="cta">
          <a className="btn" href="/resume" {...ext}>Résumé <span aria-hidden="true">↗</span></a>
          <a className="ul" href={`mailto:${email}`}>Email</a>
          {socials.map((s) => s.url && <a key={s.url} className="ul" href={s.url} {...ext}>{s.label}</a>)}
        </div>
      </div>

      <div className="play">
        {featured.slice(0, 3).map((p, i) => (
          <a key={p.slug} className={`obj app ${SLOTS[i].cls}`} data-p={p.slug} data-depth={SLOTS[i].depth} data-m="" data-tone={SLOTS[i].tone} href={`#${p.slug}`} aria-label={`${p.title}, featured project`}>
            <span className="lg">{p.logo && <Img src={p.logo} lazy={false} />}</span>
            <span className="tag">{p.title}</span>
          </a>
        ))}
        <span className="ledge" aria-hidden="true"></span>
        {prompt !== null && <button className="bubble" type="button" popoverTarget="tour">{prompt}</button>}
        <span className="land l-hero" data-pose="peek" data-bub="left"></span>
      </div>
    </section>
  );
}
