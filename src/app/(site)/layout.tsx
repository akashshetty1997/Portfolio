import type { Metadata } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Symbols } from '@/components/site/symbols';
import { getSite } from '@/lib/content';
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

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSite();
  return { title: seo.title, description: seo.description };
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
