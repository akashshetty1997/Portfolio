import { findPattern, navTree, sectionLabel, type Section } from '@/lib/library';
import { FamilyView } from './family-view';
import { LibraryFrame } from './library-frame';
import { LibraryNav } from './library-nav';
import { PatternView } from './pattern-view';
import { TermView } from './term-view';

// Every library page: hero, search, section tabs, then sidebar + main. Same layout in all three sections.
export function LibraryLayout({ section, slug }: { section: Section; slug: string }) {
  const groups = navTree(section);
  const group = groups.find((g) => g.items.some((i) => i.slug === slug))!;
  const item = group.items.find((i) => i.slug === slug)!;
  const pattern = section === 'motion' || section === 'styles' ? findPattern(section, slug)! : null;
  return (
    <div className="lib">
      <div className="lib-head">
        <p className="eyebrow">Library</p>
        <h1 className="d sm">The words for what you’re picturing.</h1>
        <p className="sub">Find a pattern, learn its real name, and copy a prompt that works in any AI tool.</p>
      </div>
      <LibraryFrame section={section}>
        <div className="lib-wrap">
          <LibraryNav key={section} groups={groups} active={group.id} current={item} label={sectionLabel(section)} />
          <div className="lib-main" key={`${section}/${slug}`}>{section === 'interaction' ? <TermView id={slug} /> : pattern ? <PatternView p={pattern} /> : <FamilyView slug={slug} />}</div>
        </div>
      </LibraryFrame>
    </div>
  );
}
