import type { Metadata } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Symbols } from '@/components/site/symbols';
import { getSite } from '@/lib/content';
import { ogImage, SITE_URL } from '@/lib/seo';
import '@/styles/site.css';

// No Arial-metric fallback: Instrument Sans lacks →, and the prototype draws it from system-ui.
const font = Instrument_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-instrument',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['system-ui', 'sans-serif'],
});

// Runs before paint: js/lite/fine/no-guide classes decide motion and the guide without a flash.
const headScript = `(()=>{const n=navigator,h=document.documentElement,g=k=>{try{return localStorage.getItem(k)}catch{return null}};
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,f=g('lite');
const weak=(n.hardwareConcurrency||8)<4||(n.deviceMemory||8)<4||!!(n.connection&&n.connection.saveData);
h.classList.add('js');h.classList.toggle('lite',f?f==='1':rm||weak);
h.classList.toggle('fine',matchMedia('(pointer: fine)').matches&&!rm);
if(g('guide')==='off')h.classList.add('no-guide');})();`;

// Pages set their own canonical; a layout canonical would leak to every subpage.
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo, name } = site;
  const bing = process.env.BING_SITE_VERIFICATION;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.title, template: `%s · ${name}` },
    description: seo.description,
    authors: [{ name, url: SITE_URL }],
    openGraph: { type: 'website', siteName: name, title: seo.title, description: seo.description, images: [ogImage(site)] },
    twitter: { card: 'summary_large_image' },
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION, ...(bing && { other: { 'msvalidate.01': bing } }) },
  };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <Symbols />
        {children}
      </body>
    </html>
  );
}
