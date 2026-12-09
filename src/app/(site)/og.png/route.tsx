import { ImageResponse } from 'next/og';
import { getSite } from '@/lib/content';

export const dynamic = 'force-static';

// Default share card, used when the CMS has no share image. A route (not opengraph-image.tsx) so the CMS image can win.
export async function GET() {
  const site = await getSite();
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#F4F1EA', color: '#151413' }}>
        <div style={{ width: 88, height: 6, background: '#C8532A' }} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>{site.name}</div>
          <div style={{ fontSize: 40, color: '#6B665D', marginTop: 28 }}>{site.role}</div>
        </div>
        <div style={{ fontSize: 28, color: '#6B665D' }}>iamakashshetty.com</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
