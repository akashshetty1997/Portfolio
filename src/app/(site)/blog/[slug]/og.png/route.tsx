import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getPost, getPosts, getSite } from '@/lib/content';

// Share card for posts without a CMS share image or cover (see postImage). Published posts only.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

const ember = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), 'src/app/icon.svg')).toString('base64')}`;
// Static TTFs of the site font (OFL); the og renderer can't read the woff2 that next/font ships.
const font = (f: string) => readFileSync(join(process.cwd(), 'src/assets/fonts', f));
const fonts = [
  { name: 'Instrument Sans', data: font('InstrumentSans-Regular.ttf'), weight: 400 as const },
  { name: 'Instrument Sans Condensed', data: font('InstrumentSans-CondensedBold.ttf'), weight: 700 as const },
];

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const [post, site] = await Promise.all([getPost((await params).slug), getSite()]);
  if (!post) return new Response('Not found', { status: 404 });
  const long = post.title.length > 48;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '60px 80px', background: '#F4F1EA', color: '#151413', fontFamily: 'Instrument Sans' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: 88, height: 6, background: '#C8532A' }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ember} width={96} height={96} alt="" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 960 }}>
          <div style={{ fontFamily: 'Instrument Sans Condensed', fontSize: 26, fontWeight: 700, letterSpacing: 2, color: '#6B665D', textTransform: 'uppercase' }}>
            {[post.category, `${post.readingTime} min read`].filter(Boolean).join(' · ')}
          </div>
          <div style={{ fontFamily: 'Instrument Sans Condensed', fontSize: long ? 76 : 92, fontWeight: 700, letterSpacing: -2, lineHeight: 1.04, marginTop: 20 }}>{post.title}</div>
          {post.excerpt && post.title.length <= 60 && <div style={{ fontSize: 30, color: '#3F3B35', marginTop: 24, lineHeight: 1.3 }}>{post.excerpt}</div>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, color: '#6B665D' }}>
          <span>{site.name}</span>
          <span>iamakashshetty.com/blog</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts },
  );
}
