import { About } from '@/components/site/about';
import { Contact, Footer } from '@/components/site/contact';
import { Ember, Tour, VideoDialog } from '@/components/site/guide';
import { Hero } from '@/components/site/hero';
import { Nav } from '@/components/site/nav';
import { OpenSource } from '@/components/site/open-source';
import { Work } from '@/components/site/work';
import { Writing } from '@/components/site/writing';
import { Playground } from '@/components/site/playground';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/json-ld';
import { Experience } from '@/components/site/experience';
import { careerPath, getEducation, getExperience, getMascot, getPosts, getProjects, getSite, getSkills, latestPosts } from '@/lib/content';
import { hasBlog, jsonLd } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [site, posts] = await Promise.all([getSite(), getPosts()]);
  const feed = hasBlog(site, posts) && { types: { 'application/rss+xml': '/blog/feed.xml' } };
  return { alternates: { canonical: '/', ...feed } };
}

export default async function Home() {
  const [site, mascot, projects, posts, path, education, skills, roles] = await Promise.all([
    getSite(), getMascot(), getProjects(), getPosts(), careerPath(), getEducation(), getSkills(), getExperience(),
  ]);
  const on = site.sections;
  const jobs = on.experience && roles.length > 0;
  const featured = projects.filter((p) => p.featured);
  const also = projects.filter((p) => !p.featured && p.kind !== 'open-source');
  const oss = projects.filter((p) => p.kind === 'open-source');
  const writing = on.writing ? latestPosts(posts) : [];
  const l = mascot.lines;

  return (
    <>
      <JsonLd data={jsonLd.profilePage(site, education, skills)} />
      {on.guide && <div id="boot" aria-hidden="true"><p className="boot-hi">{mascot.greeting}</p></div>}
      <div className="wrap">
        <Nav name={site.name} jobs={jobs} work={on.work} about={on.about} blog={writing.length > 0} />
        <main id="top">
          <Hero
            firstName={site.name.split(' ')[0]}
            role={site.role}
            availability={site.availability}
            email={site.email}
            socials={[...site.socials]}
            featured={featured}
            prompt={on.guide ? mascot.prompt : null}
          />
          {jobs && <Experience roles={roles} />}
          {on.work && <Work featured={featured} also={also} line={l.work} />}
          {on.openSource && oss.length > 0 && <OpenSource projects={oss} line={l.openSource} />}
          {on.about && <About about={site.about} path={path} line={l.about} />}
          <Writing posts={writing} line={l.writing} />
          <Contact email={site.email} socials={site.socials} line={l.contact} />
        </main>
        <Footer name={site.name} guide={on.guide} />
      </div>
      {on.guide && <Ember facts={mascot.facts} greeting={mascot.greeting} dizzy={mascot.lines.dizzy} />}
      <VideoDialog />
      {on.guide && <Tour mascot={mascot} />}
      <Playground />
    </>
  );
}
