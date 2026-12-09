// Turns a Keystatic Markdoc body into a render tree: Shiki-highlighted code (at build time), sized images, video chips.
import Markdoc, { type Config, type Node, type RenderableTreeNode } from '@markdoc/markdoc';
import { codeToHtml } from 'shiki';
import { imageSize } from './content.ts';

const { Tag } = Markdoc;

const config: Config = {
  nodes: {
    fence: { render: 'CodeBlock', attributes: { content: { type: String }, language: { type: String } } },
    image: { render: 'Image', attributes: { src: { type: String }, alt: { type: String }, title: { type: String } } },
  },
  tags: {
    video: {
      render: 'Video',
      selfClosing: true,
      attributes: { url: { type: String, required: true }, caption: { type: String, default: '' }, aspect: { type: String, default: '16/9' } },
    },
  },
};

async function highlight(code: string, lang: string) {
  try {
    return await codeToHtml(code, { lang: lang || 'text', theme: 'github-light' });
  } catch {
    return codeToHtml(code, { lang: 'text', theme: 'github-light' });
  }
}

export async function prepareBody(node: Node, root?: string): Promise<RenderableTreeNode> {
  const tree = Markdoc.transform(node, config);
  const jobs: Promise<void>[] = [];
  const walk = (n: RenderableTreeNode) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!Tag.isTag(n)) return;
    if (n.name === 'CodeBlock') {
      const { content = '', language = '' } = n.attributes;
      jobs.push(highlight(content.replace(/\n$/, ''), language).then((html) => { n.attributes = { html }; n.children = []; }));
    }
    if (n.name === 'Image' && typeof n.attributes.src === 'string' && n.attributes.src.startsWith('/media/')) {
      Object.assign(n.attributes, imageSize(n.attributes.src, root));
    }
    n.children.forEach(walk);
  };
  walk(tree);
  await Promise.all(jobs);
  return tree;
}
