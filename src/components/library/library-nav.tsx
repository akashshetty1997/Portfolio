'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { NavGroup, NavItem } from '@/lib/library';

/** After an in-library link: if the reader is below the top of the library area, land at its top instead of the page top. */
export function keepPlace() {
  const wrap = document.querySelector<HTMLElement>('.lib-wrap');
  if (!wrap) return;
  const top = wrap.getBoundingClientRect().top + scrollY - 16;
  if (scrollY > top) scrollTo({ top, behavior: 'instant' });
}

// Sticky sidebar on wide screens; a collapsible selector on phones. Only the active group starts open.
export function LibraryNav({ groups, active, current, label }: { groups: NavGroup[]; active: string; current: NavItem; label: string }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ [active]: true });
  const [menu, setMenu] = useState(false);
  useEffect(() => setOpen((o) => (o[active] ? o : { ...o, [active]: true })), [active]);
  return (
    <aside className="lib-side">
      <button type="button" className="lib-picker" aria-expanded={menu} aria-controls="lib-tree" onClick={() => setMenu((m) => !m)}>
        <span className="sr">{label}: </span>{current.label}<i aria-hidden="true" />
      </button>
      <nav id="lib-tree" className={menu ? 'lib-tree open' : 'lib-tree'} aria-label={label}>
        {groups.map((g) => (
          <div key={g.id} className="lib-grp">
            <button type="button" className="lib-grp-h" aria-expanded={!!open[g.id]} aria-controls={`grp-${g.id}`} onClick={() => setOpen((o) => ({ ...o, [g.id]: !o[g.id] }))}>
              {g.label}
            </button>
            <ul id={`grp-${g.id}`} hidden={!open[g.id]}>
              {g.items.map((i) => (
                <li key={i.slug}><Link href={i.href} scroll={false} onClick={() => { setMenu(false); keepPlace(); }} aria-current={i.slug === current.slug ? 'page' : undefined}>{i.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
