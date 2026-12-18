'use client';
import posthog from 'posthog-js';
import { useEffect, useRef } from 'react';

// Sends blog_post_read once, when the end of the article scrolls into view.
export function ReadTracker({ slug }: { slug: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      posthog.capture('blog_post_read', { slug });
      io.disconnect();
    });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [slug]);
  return <span ref={ref} aria-hidden="true" />;
}
