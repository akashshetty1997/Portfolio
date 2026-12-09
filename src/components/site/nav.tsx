import { Head } from './symbols';
import { ext } from './img';

export function Nav({ name, work, about, blog }: { name: string; work: boolean; about: boolean; blog: boolean }) {
  return (
    <header className="nav">
      <a className="brand" href="#top" aria-label={`${name}, home`}>
        <Head />
        {name}
      </a>
      <nav aria-label="Primary">
        <ul>
          {work && <li className="hm"><a href="#work">Work</a></li>}
          {about && <li className="hm"><a href="#about">About</a></li>}
          {blog && <li><a href="/blog">Blog</a></li>}
          <li><a href="/resume" {...ext}>Résumé ↗</a></li>
          <li className="sndw">
            <button className="mus" type="button" aria-pressed="false" hidden>♫ <span>Music off</span></button>
            <button className="snd" type="button" aria-pressed="false"><i></i><span>Sound off</span></button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
