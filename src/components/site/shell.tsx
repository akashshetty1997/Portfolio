import { getMascot, getPosts, getSite } from '@/lib/content';
import { Footer } from './contact';
import { Ember, VideoDialog } from './guide';
import { Nav } from './nav';
import { Playground } from './playground';

// Frame for pages other than home: same nav, footer, video modal and motion module.
export async function Shell({ children, ember = false }: { children: React.ReactNode; ember?: boolean }) {
  const [site, mascot, posts] = await Promise.all([getSite(), getMascot(), getPosts()]);
  const on = site.sections;
  return (
    <>
      <div className="wrap">
        <Nav name={site.name} jobs={on.experience} work={on.work} about={on.about} blog={on.writing && posts.length > 0} home={false} />
        <main id="top">{children}</main>
        <Footer name={site.name} guide={false} />
      </div>
      {ember && on.guide && <Ember facts={mascot.facts} dizzy={mascot.lines.dizzy} />}
      <VideoDialog />
      <Playground />
    </>
  );
}
