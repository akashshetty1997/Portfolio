import type { Metadata } from 'next';
import KeystaticApp from './keystatic';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
