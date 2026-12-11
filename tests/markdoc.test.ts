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

test('blog blocks become their own nodes with typed attributes', async () => {
  const src = [
    '{% demo kind="spring" /%}',
    '{% details summary="Prompt" %}\n```text\nhi\n```\n{% /details %}',
    '{% flow steps=["A", "B"] caption="c" /%}',
    '{% bars title="T" rows=[{label: "x", before: 2, after: 1}] /%}',
    '{% frames title="F" before=["/a1.webp", "/a2.webp"] after=["/b1.webp", "/b2.webp"] interval=500 notes=[{frame: 2, text: "say \\"hi\\""}] /%}',
  ].join('\n\n');
  const tree = await prepareBody(Markdoc.parse(src), root);
  assert.equal(find(tree, 'Demo')[0].attributes.kind, 'spring');
  const [d] = find(tree, 'Details');
  assert.equal(d.attributes.summary, 'Prompt');
  assert.equal(find(d, 'CodeBlock').length, 1, 'the code inside details is still highlighted');
  assert.deepEqual(find(tree, 'Flow')[0].attributes.steps, ['A', 'B']);
  assert.deepEqual(find(tree, 'Bars')[0].attributes.rows, [{ label: 'x', before: 2, after: 1 }]);
  const [f] = find(tree, 'Frames');
  assert.deepEqual([f.attributes.before.length, f.attributes.after.length, f.attributes.interval], [2, 2, 500]);
  assert.equal(f.attributes.notes[0].text, 'say "hi"');
});

test('rings demo and rounds explorer parse with typed attributes', async () => {
  const src = [
    '{% demo kind="rings" /%}',
    '{% rounds title="R" unit="frames" sets=[{label: "First", note: "n", series: [{name: "a", values: [3, 1, 2]}]}, {label: "Retest", series: [{name: "a", values: [1]}]}] /%}',
  ].join('\n\n');
  const tree = await prepareBody(Markdoc.parse(src), root);
  assert.equal(find(tree, 'Demo')[0].attributes.kind, 'rings');
  const [r] = find(tree, 'Rounds');
  assert.equal(r.attributes.unit, 'frames');
  assert.deepEqual(r.attributes.sets.map((s: { label: string }) => s.label), ['First', 'Retest']);
  assert.deepEqual(r.attributes.sets[0].series[0].values, [3, 1, 2]);
});

test('an invalid block fails the build instead of rendering a broken demo', async () => {
  await assert.rejects(prepareBody(Markdoc.parse('{% demo kind="threads" /%}'), root), /kind/);
  await assert.rejects(prepareBody(Markdoc.parse('{% frames title="F" after=["/b.webp"] /%}'), root), /before/);
});

test('h2 and h3 headings get stable ids so a page can link to its sections', async () => {
  const tree = await prepareBody(Markdoc.parse("## The benchmark that said I'd made things worse\n\n### Swipe-back: a [spring](https://x.dev)"), root);
  assert.equal(find(tree, 'h2')[0].attributes.id, 'the-benchmark-that-said-id-made-things-worse');
  assert.equal(find(tree, 'h3')[0].attributes.id, 'swipe-back-a-spring');
});
