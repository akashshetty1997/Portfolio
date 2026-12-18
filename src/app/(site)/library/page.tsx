import type { Metadata } from 'next';
import { LibraryLayout } from '@/components/library/library-layout';
import { Shell } from '@/components/site/shell';
import { getSite } from '@/lib/content';
import { ogImage } from '@/lib/seo';
import '@/styles/library.css';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: 'UI Library: the names for what you’re picturing',
  description: 'A visual dictionary of UI components, motion and visual styles. See each pattern live, learn its real name, and copy a prompt for any AI tool.',
  alternates: { canonical: '/library' },
  // Its own openGraph stops the homepage's preview title/description from being inherited.
  openGraph: { url: '/library', images: [ogImage(await getSite())] },
});

export default function LibraryPage() {
  return (
    <Shell>
      <LibraryLayout section="components" slug="button" />
    </Shell>
  );
}
