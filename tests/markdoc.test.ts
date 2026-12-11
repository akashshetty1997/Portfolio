import { test } from 'node:test';
import assert from 'node:assert/strict';
import Markdoc, { type RenderableTreeNode, type Tag as TagT } from '@markdoc/markdoc';
import { prepareBody } from '../src/lib/markdoc.ts';

const { Tag } = Markdoc;

const root = new URL('..', import.meta.url).pathname;
const doc = [
  '# Heading',
  '```ts\nconst answer: number = 42;\n```',
  '```nosuchlang\nplain text\n```',
  '![A phone](/media/projects/fitlens-ai/screen-1.webp "Caption here")',
  '{% video url="https://www.youtube.com/watch?v=Gw4xCEzau7I" caption="Demo" aspect="16/9" /%}',
  '<script>alert(1)</script>',
].join('\n\n');

function find(n: RenderableTreeNode, name: string, out: TagT[] = []): TagT[] {
  if (Tag.isTag(n)) {
    if (n.name === name) out.push(n);
    n.children.forEach((c) => find(c, name, out));
  } else if (Array.isArray(n)) n.forEach((c) => find(c, name, out));
  return out;
}

test('code blocks are highlighted by Shiki; an unknown language falls back to plain text', async () => {
  const blocks = find(await prepareBody(Markdoc.parse(doc), root), 'CodeBlock');
  assert.equal(blocks.length, 2);
  assert.match(blocks[0].attributes.html, /class="shiki/);
  assert.match(blocks[0].attributes.html, /answer/);
  assert.match(blocks[1].attributes.html, /plain text/);
});

test('media images get their intrinsic size and keep alt and caption', async () => {
  const [img] = find(await prepareBody(Markdoc.parse(doc), root), 'Image');
  assert.deepEqual(img.attributes, { src: '/media/projects/fitlens-ai/screen-1.webp', alt: 'A phone', title: 'Caption here', width: 660, height: 1434 });
});

test('the video tag becomes a Video node', async () => {
  const [v] = find(await prepareBody(Markdoc.parse(doc), root), 'Video');
  assert.equal(v.attributes.url, 'https://www.youtube.com/watch?v=Gw4xCEzau7I');
  assert.equal(v.attributes.aspect, '16/9');
});

test('raw HTML is not rendered as markup', async () => {
  const tree = await prepareBody(Markdoc.parse(doc), root);
  assert.equal(find(tree, 'script').length, 0);
});
