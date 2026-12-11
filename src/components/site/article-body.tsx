import Markdoc from '@markdoc/markdoc';
import Image from 'next/image';
import React from 'react';
import type { Aspect, Body } from '@/lib/content';
import { prepareBody } from '@/lib/markdoc';
import { Demo } from './demo';
import { Frames } from './frames';
import { Rounds } from './rounds';
import { Bars, Details, Flow } from './post-blocks';
import { VideoChip } from './work';

type ImageProps = { src: string; alt?: string; title?: string; width?: number; height?: number };

function BodyImage({ src, alt = '', title, width, height }: ImageProps) {
  const img = width && height
    ? <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 760px) 100vw, 720px" />
    : <img src={src} alt={alt} loading="lazy" />;
  return <span className="fig">{img}{title && <span className="cap">{title}</span>}</span>;
}

const components = {
  CodeBlock: ({ html }: { html: string }) => <div className="code" dangerouslySetInnerHTML={{ __html: html }} />,
  Image: BodyImage,
  Video: ({ url, caption, aspect }: { url: string; caption: string; aspect: Aspect }) => (
    <VideoChip video={{ kind: 'youtube', src: url, thumbnail: null, caption, aspect }} title="Watch the video" sub={caption || 'Video'} />
  ),
  Demo, Frames, Details, Flow, Bars, Rounds,
};

// Shiki output is generated at build time from escaped code, so it is safe to inject.
export async function ArticleBody({ body }: { body: Body }) {
  const tree = await prepareBody(body as unknown as Parameters<typeof prepareBody>[0]);
  return <div className="prose">{Markdoc.renderers.react(tree, React, { components })}</div>;
}
