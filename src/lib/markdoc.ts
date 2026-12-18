// Turns a Keystatic Markdoc body into a render tree: Shiki-highlighted code (at build time), sized images, video chips.
import Markdoc, { type Config, type Node, type RenderableTreeNode } from '@markdoc/markdoc';
import { codeToHtml } from 'shiki';
import { imageSize } from './content.ts';

const { Tag } = Markdoc;

const config: Config = {
  nodes: {
    fence: { render: 'CodeBlock', attributes: { content: { type: String }, language: { type: String } } },
    // Body links open in a new tab; in-page jumps (#...) stay in place.
    link: {
      render: 'a',
      attributes: { href: { type: String, required: true }, title: { type: String } },
      transform(node, cfg) {
        const attrs = node.transformAttributes(cfg);
        const ext = String(attrs.href).startsWith('#') ? {} : { target: '_blank', rel: 'noopener' };
        return new Tag('a', { ...attrs, ...ext }, node.transformChildren(cfg));
      },
    },
    image: { render: 'Image', attributes: { src: { type: String }, alt: { type: String }, title: { type: String } } },
  },
  tags: {
    video: {
      render: 'Video',
      selfClosing: true,
      attributes: { url: { type: String, required: true }, caption: { type: String, default: '' }, aspect: { type: String, default: '16/9' } },
    },
    // Blocks for any post; each one is also a Keystatic content component (keystatic.config.ts).
    demo: { render: 'Demo', selfClosing: true, attributes: { kind: { type: String, required: true, matches: ['thread', 'spring', 'rings', 'queue', 'tap', 'sheet', 'spring-word', 'library-search', 'library-anatomy', 'library-behavior'] } } },
    details: { render: 'Details', attributes: { summary: { type: String, required: true }, copy: { type: Boolean, default: false } } },
    flow: { render: 'Flow', selfClosing: true, attributes: { steps: { type: Array, required: true }, caption: { type: String, default: '' } } },
    bars: {
      render: 'Bars',
      selfClosing: true,
      attributes: {
        title: { type: String, required: true }, before: { type: String, default: 'Before' }, after: { type: String, default: 'After' },
        rows: { type: Array, required: true }, note: { type: String, default: '' },
      },
    },
    frames: {
      render: 'Frames',
      selfClosing: true,
      attributes: {
        title: { type: String, required: true }, before: { type: Array, required: true }, after: { type: Array, required: true },
        beforeLabel: { type: String, default: 'Before' }, afterLabel: { type: String, default: 'After' },
        interval: { type: Number, default: 600 }, notes: { type: Array, default: [] }, caption: { type: String, default: '' },
        tag: { type: String, default: 'Real captures · not a simulation' },
      },
    },
    rounds: {
      render: 'Rounds',
      selfClosing: true,
      attributes: {
        title: { type: String, required: true }, unit: { type: String, required: true }, sets: { type: Array, required: true },
        tag: { type: String, default: 'Measured data' }, caption: { type: String, default: '' },
      },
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
  // Without this, a typo in a tag renders a block that never loads instead of failing the build.
  const bad = Markdoc.validate(node, config).filter((e) => e.error.level === 'error' || e.error.level === 'critical');
  if (bad.length) throw new Error(bad.map((e) => `line ${(e.lines[0] ?? 0) + 1}: ${e.error.message}`).join('\n'));
  const tree = Markdoc.transform(node, config);
  const jobs: Promise<void>[] = [];
  const walk = (n: RenderableTreeNode) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!Tag.isTag(n)) return;
    if (n.name === 'CodeBlock') {
      const { content = '', language = '' } = n.attributes;
      jobs.push(highlight(content.replace(/\n$/, ''), language).then((html) => { n.attributes = { html }; n.children = []; }));
    }
    if ((n.name === 'h2' || n.name === 'h3') && !n.attributes.id) {
      const text = (c: RenderableTreeNode): string => (typeof c === 'string' ? c : Tag.isTag(c) ? c.children.map(text).join('') : '');
      n.attributes.id = text(n).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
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
