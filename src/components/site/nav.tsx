import { Head } from './symbols';
import { ext } from './img';

// On pages other than home, section links point back to the home page.
export function Nav({ name, jobs = false, work, about, blog, home = true }: { name: string; jobs?: boolean; work: boolean; about: boolean; blog: boolean; home?: boolean }) {
  const at = home ? '' : '/';
  return (
    <header className="nav">
      <a className="brand" href={home ? '#top' : '/'} aria-label={`${name}, home`}>
        <Head />
        {name}
      </a>
      <nav aria-label="Primary">
        <ul>
          {jobs && <li className="hm"><a href={`${at}#work`}>Work</a></li>}
          {work && <li className="hm"><a href={`${at}#projects`}>Projects</a></li>}
          {about && <li className="hm"><a href={`${at}#about`}>About</a></li>}
          {blog && <li><a href="/blog">Blog</a></li>}
          <li><a href="/library">Library</a></li>
          <li><a href="/resume" {...ext}>Resume ↗</a></li>
          <li className="sndw">
            <button className="snd" type="button" aria-label="Sound" aria-pressed="true"><i></i><span>Sound on</span></button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
