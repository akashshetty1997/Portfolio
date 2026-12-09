import { Head } from './symbols';
import { ext } from './img';

// On pages other than home, section links point back to the home page.
export function Nav({ name, work, about, blog, home = true }: { name: string; work: boolean; about: boolean; blog: boolean; home?: boolean }) {
  const at = home ? '' : '/';
  return (
    <header className="nav">
      <a className="brand" href={home ? '#top' : '/'} aria-label={`${name}, home`}>
        <Head />
        {name}
      </a>
      <nav aria-label="Primary">
        <ul>
          {work && <li className="hm"><a href={`${at}#work`}>Work</a></li>}
          {about && <li className="hm"><a href={`${at}#about`}>About</a></li>}
          {blog && <li><a href="/blog">Blog</a></li>}
          <li><a href="/resume" {...ext}>Résumé ↗</a></li>
          <li className="sndw">
            <button className="mus" type="button" aria-pressed="false" hidden>♫ <span>Music off</span></button>
            <button className="snd" type="button" aria-label="Sound" aria-pressed="false"><i></i><span>Sound off</span></button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
