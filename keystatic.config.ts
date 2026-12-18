import { collection, config, fields, singleton } from '@keystatic/core';
import { block, wrapper } from '@keystatic/core/content-components';

// Media lives in content/media/** and is served by src/app/media/[...path] only when a published entry uses it.
const media = (dir: string) => ({ directory: `content/media/${dir}`, publicPath: `/media/${dir}/` });
const max = (n: number, isRequired = false) => ({ validation: { isRequired, length: { min: isRequired ? 1 : 0, max: n } } });
const optionalUrl = (label: string) => fields.url({ label, validation: { isRequired: false } });

const aspect = fields.select({
  label: 'Aspect ratio',
  options: [
    { label: 'Horizontal 16:9', value: '16/9' },
    { label: 'Vertical 9:16', value: '9/16' },
    { label: 'Square 1:1', value: '1/1' },
    { label: 'Portrait 4:5', value: '4/5' },
  ],
  defaultValue: '16/9',
});

const video = (dir: string) => {
  const common = {
    thumbnail: fields.image({ label: 'Thumbnail', ...media(dir) }),
    caption: fields.text({ label: 'Caption', ...max(80) }),
    aspect,
  };
  return fields.conditional(
    fields.select({
      label: 'Demo video',
      options: [
        { label: 'None', value: 'none' },
        { label: 'YouTube', value: 'youtube' },
        { label: 'Uploaded file (≤ 25 MB)', value: 'upload' },
      ],
      defaultValue: 'none',
    }),
    {
      none: fields.empty(),
      youtube: fields.object({ url: fields.url({ label: 'YouTube URL' }), ...common }),
      upload: fields.object({ file: fields.file({ label: 'Video file (mp4/webm)', ...media(dir) }), ...common }),
    },
  );
};

const markdoc = (dir: string) =>
  fields.markdoc({
    label: 'Body',
    options: { image: media(dir) },
    components: {
      video: block({
        label: 'YouTube video',
        schema: { url: fields.url({ label: 'YouTube URL' }), caption: fields.text({ label: 'Caption', ...max(80) }), aspect },
      }),
      // Blog blocks rendered by src/components/site/post-blocks.tsx, frames.tsx and demo.tsx.
      demo: block({
        label: 'Interactive simulation',
        schema: {
          kind: fields.select({ label: 'Demo', options: [{ label: 'Same ring, two threads', value: 'thread' }, { label: 'Fixed duration vs spring', value: 'spring' }, { label: 'Replay or remember: ring remount', value: 'rings' }, { label: 'One thread, many chats', value: 'queue' }, { label: 'Library: hit area pair', value: 'tap' }, { label: 'Library: bottom sheet pair', value: 'sheet' }, { label: 'Library: spring pair', value: 'spring-word' }, { label: 'Library: search', value: 'library-search' }, { label: 'Library: button anatomy', value: 'library-anatomy' }, { label: 'Library: header behaviour', value: 'library-behavior' }], defaultValue: 'thread' }),
        },
      }),
      details: wrapper({
        label: 'Expandable section',
        schema: { summary: fields.text({ label: 'Summary line', validation: { isRequired: true } }), copy: fields.checkbox({ label: 'Show a copy button for the code inside', defaultValue: false }) },
      }),
      flow: block({
        label: 'Step diagram',
        schema: {
          steps: fields.array(fields.text({ label: 'Step', ...max(40) }), { label: 'Steps', itemLabel: (p) => p.value, validation: { length: { min: 2, max: 8 } } }),
          caption: fields.text({ label: 'Caption', ...max(120) }),
        },
      }),
      bars: block({
        label: 'Before/after numbers',
        schema: {
          title: fields.text({ label: 'Title', validation: { isRequired: true } }),
          before: fields.text({ label: 'Before label', defaultValue: 'Before' }),
          after: fields.text({ label: 'After label', defaultValue: 'After' }),
          rows: fields.array(
            fields.object({ label: fields.text({ label: 'Row' }), before: fields.number({ label: 'Before', validation: { isRequired: true } }), after: fields.number({ label: 'After', validation: { isRequired: true } }) }),
            { label: 'Rows', itemLabel: (p) => p.fields.label.value },
          ),
          note: fields.text({ label: 'How it was measured', multiline: true }),
        },
      }),
      frames: block({
        label: 'Before/after frame player',
        schema: {
          title: fields.text({ label: 'Title', validation: { isRequired: true } }),
          tag: fields.text({ label: 'Label (what kind of evidence)', defaultValue: 'Real captures · not a simulation' }),
          beforeLabel: fields.text({ label: 'Before label', defaultValue: 'Before' }),
          before: fields.array(fields.image({ label: 'Frame', ...media(dir) }), { label: 'Before frames (in order)', validation: { length: { min: 1 } } }),
          afterLabel: fields.text({ label: 'After label', defaultValue: 'After' }),
          after: fields.array(fields.image({ label: 'Frame', ...media(dir) }), { label: 'After frames (same moments, in order)', validation: { length: { min: 1 } } }),
          interval: fields.integer({ label: 'Time between frames (ms)', defaultValue: 600 }),
          notes: fields.array(fields.object({ frame: fields.integer({ label: 'Frame number' }), text: fields.text({ label: 'What changed here' }) }), {
            label: 'Notes', itemLabel: (p) => `${p.fields.frame.value}: ${p.fields.text.value}`,
          }),
          caption: fields.text({ label: 'How it was captured', multiline: true }),
        },
      }),
      rounds: block({
        label: 'Benchmark rounds explorer',
        schema: {
          title: fields.text({ label: 'Title', validation: { isRequired: true } }),
          tag: fields.text({ label: 'Label (what kind of evidence)', defaultValue: 'Measured data' }),
          unit: fields.text({ label: 'What each value counts', validation: { isRequired: true } }),
          sets: fields.array(
            fields.object({
              label: fields.text({ label: 'Run name' }),
              note: fields.text({ label: 'What this run shows', multiline: true }),
              series: fields.array(
                fields.object({ name: fields.text({ label: 'Build' }), values: fields.array(fields.number({ label: 'Value', validation: { isRequired: true } }), { label: 'One value per round' }) }),
                { label: 'Builds', itemLabel: (p) => p.fields.name.value },
              ),
            }),
            { label: 'Runs (the reader switches between them)', itemLabel: (p) => p.fields.label.value },
          ),
          caption: fields.text({ label: 'How it was measured', multiline: true }),
        },
      }),
    },
  });

const timeline = (orgLabel: string, titleLabel: string) => ({
  org: fields.slug({ name: { label: orgLabel } }),
  title: fields.text({ label: titleLabel }),
  start: fields.text({ label: 'Start (e.g. Dec 2019)' }),
  end: fields.text({ label: 'End (empty = current)' }),
  highlights: fields.array(fields.text({ label: 'Highlight (wrap words in **two stars** to make them bold)', multiline: true }), {
    label: 'Highlights',
    itemLabel: (p) => p.value.slice(0, 60),
    validation: { length: { max: 4 } },
  }),
  onPath: fields.checkbox({ label: 'Show on the About path' }),
  pathLabel: fields.text({ label: 'Path label', ...max(18) }),
  order: fields.integer({ label: 'Order', defaultValue: 0 }),
});

const github = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github';
// Local storage has no auth, so outside `next dev` the admin only exists behind GitHub sign-in.
export const adminEnabled = github || process.env.NODE_ENV === 'development';

export default config({
  storage: github ? { kind: 'github', repo: 'akashshetty1997/Portfolio' } : { kind: 'local' },
  ui: { brand: { name: 'Akash Shetty' } },
  singletons: {
    site: singleton({
      label: 'Site',
      path: 'content/site',
      schema: {
        name: fields.text({ label: 'Name', validation: { isRequired: true } }),
        role: fields.text({ label: 'Role line', ...max(60, true) }),
        location: fields.text({ label: 'Location' }),
        availability: fields.object({
          open: fields.checkbox({ label: 'Open to work', defaultValue: true }),
          label: fields.text({ label: 'Label', ...max(40) }),
        }),
        email: fields.text({ label: 'Email', validation: { isRequired: true } }),
        resume: fields.file({ label: 'Resume PDF', ...media('site') }),
        socials: fields.array(fields.object({ label: fields.text({ label: 'Label' }), url: fields.url({ label: 'URL' }) }), {
          label: 'Social links',
          itemLabel: (p) => p.fields.label.value,
        }),
        about: fields.object({
          heading: fields.text({ label: 'Heading' }),
          lead: fields.text({ label: 'Lead', multiline: true }),
          portrait: fields.image({ label: 'Portrait', ...media('site') }),
          portraitAlt: fields.text({ label: 'Portrait alt text' }),
          details: fields.array(fields.object({ title: fields.text({ label: 'Title' }), when: fields.text({ label: 'When' }) }), {
            label: 'Experience and education summary',
            itemLabel: (p) => p.fields.title.value,
          }),
        }),
        seo: fields.object({
          title: fields.text({ label: 'Default title' }),
          description: fields.text({ label: 'Default description', multiline: true, ...max(160) }),
          ogImage: fields.image({ label: 'Default share image (1200×630)', ...media('site') }),
        }),
        sections: fields.object(
          {
            experience: fields.checkbox({ label: 'Work (jobs, from Experience)', defaultValue: true }),
            work: fields.checkbox({ label: 'Projects (Things I’ve built)', defaultValue: true }),
            openSource: fields.checkbox({ label: 'Open-source contributions', defaultValue: true }),
            about: fields.checkbox({ label: 'About', defaultValue: true }),
            writing: fields.checkbox({ label: 'Writing (also hidden while no post is published)', defaultValue: true }),
            guide: fields.checkbox({ label: 'Ember guide', defaultValue: true }),
          },
          { label: 'Sections' },
        ),
        allowAiTraining: fields.checkbox({
          label: 'Allow AI training crawlers',
          description: 'Off blocks GPTBot, ClaudeBot, CCBot and similar. Search engines and AI search stay allowed.',
          defaultValue: false,
        }),
      },
    }),
    mascot: singleton({
      label: 'Ember (mascot)',
      path: 'content/mascot',
      schema: {
        greeting: fields.text({ label: 'Tour title', ...max(40) }),
        intro: fields.text({ label: 'Tour intro', ...max(40) }),
        prompt: fields.text({ label: 'Hero bubble', ...max(40) }),
        tour: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', ...max(40) }),
            target: fields.text({ label: 'Target (#about, #work…)' }),
            say: fields.text({ label: 'Guided tour: what Ember says here (empty = skipped)', multiline: true, ...max(120) }),
          }),
          { label: 'Tour stops (in page order)', itemLabel: (p) => p.fields.label.value, validation: { length: { max: 6 } } },
        ),
        lines: fields.object(
          {
            hero: fields.text({ label: 'Hero', ...max(40) }),
            work: fields.text({ label: 'Things I’ve built', ...max(40) }),
            openSource: fields.text({ label: 'Open source', ...max(40) }),
            about: fields.text({ label: 'About', ...max(40) }),
            writing: fields.text({ label: 'Writing', ...max(40) }),
            contact: fields.text({ label: 'Contact', ...max(40) }),
            dizzy: fields.text({ label: 'After a very fast scroll', ...max(40) }),
          },
          { label: 'Line at each stop (empty = silent)' },
        ),
        facts: fields.array(fields.text({ label: 'Line', ...max(120) }), { label: 'Secret lines (three quick clicks)', itemLabel: (p) => p.value }),
      },
    }),
    skills: singleton({
      label: 'Skills',
      path: 'content/skills',
      schema: {
        groups: fields.array(
          fields.object({ name: fields.text({ label: 'Group' }), items: fields.array(fields.text({ label: 'Skill' }), { label: 'Skills', itemLabel: (p) => p.value }) }),
          { label: 'Groups', itemLabel: (p) => p.fields.name.value },
        ),
      },
    }),
  },
  collections: {
    projects: collection({
      label: 'Projects',
      path: 'content/projects/*',
      slugField: 'title',
      format: { contentField: 'body' },
      entryLayout: 'form',
      columns: ['kind', 'order'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        kind: fields.select({
          label: 'Kind',
          options: [
            { label: 'Personal product', value: 'personal' },
            { label: 'Professional project', value: 'professional' },
            { label: 'Open-source contribution', value: 'open-source' },
          ],
          defaultValue: 'personal',
        }),
        role: fields.text({ label: 'Role (optional)' }),
        current: fields.checkbox({ label: 'Current role (adds “, current” after the role)' }),
        status: fields.text({ label: 'Status (e.g. Live on Google Play)', ...max(30) }),
        oneLiner: fields.text({ label: 'One-liner (required when featured)', ...max(90) }),
        facts: fields.array(fields.object({ value: fields.text({ label: 'Value', ...max(8) }), label: fields.text({ label: 'Label', ...max(24) }) }), {
          label: 'Facts',
          itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`,
          validation: { length: { max: 3 } },
        }),
        stack: fields.array(fields.text({ label: 'Language or tool', ...max(24) }), {
          label: 'Languages and tools',
          itemLabel: (p) => p.value,
          validation: { length: { max: 8 } },
        }),
        featured: fields.checkbox({ label: 'Featured (max 3, not open source)' }),
        order: fields.integer({ label: 'Order', defaultValue: 0 }),
        hidden: fields.checkbox({ label: 'Hidden' }),
        logo: fields.image({ label: 'Logo (required when featured)', ...media('projects') }),
        stage: fields.select({
          label: 'Screens backdrop',
          options: [
            { label: 'Dark with logo ring', value: 'ring' },
            { label: 'Brand colour', value: 'brand' },
          ],
          defaultValue: 'ring',
        }),
        screens: fields.array(
          fields.object({ image: fields.image({ label: 'Screenshot', ...media('projects') }), alt: fields.text({ label: 'Alt text', validation: { isRequired: true } }) }),
          { label: 'Screens', itemLabel: (p) => p.fields.alt.value, validation: { length: { max: 3 } } },
        ),
        screensNote: fields.text({ label: 'Note under screens', ...max(40) }),
        links: fields.object(
          {
            website: optionalUrl('Website'),
            appStore: optionalUrl('App Store'),
            googlePlay: optionalUrl('Google Play'),
            repo: optionalUrl('Repository'),
          },
          { label: 'Links (an empty link hides its button)' },
        ),
        video: video('projects'),
        organisation: fields.text({ label: 'Open source: organisation' }),
        since: fields.date({ label: 'Open source: contributor since' }),
        summary: fields.text({ label: 'Open source: summary', multiline: true, ...max(160) }),
        pullRequests: fields.array(fields.object({ title: fields.text({ label: 'Title' }), url: fields.url({ label: 'URL' }) }), {
          label: 'Open source: merged pull requests',
          itemLabel: (p) => p.fields.title.value,
        }),
        body: markdoc('projects'),
      },
    }),
    posts: collection({
      label: 'Blog posts',
      path: 'content/posts/*',
      slugField: 'title',
      format: { contentField: 'body' },
      columns: ['status', 'publishedAt'],
      schema: {
        title: fields.slug({ name: { label: 'Title', ...max(80, true) } }),
        excerpt: fields.text({ label: 'Excerpt', multiline: true, ...max(160, true) }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
          defaultValue: 'draft',
        }),
        publishedAt: fields.date({ label: 'Published on' }),
        category: fields.relationship({ label: 'Category', collection: 'categories' }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value }),
        cover: fields.image({ label: 'Cover image', ...media('posts') }),
        coverAlt: fields.text({ label: 'Cover alt text' }),
        seo: fields.object({
          title: fields.text({ label: 'SEO title' }),
          description: fields.text({ label: 'SEO description', multiline: true, ...max(160) }),
          ogImage: fields.image({ label: 'Share image (1200×630)', ...media('posts') }),
        }),
        hero: fields.object(
          {
            hook: fields.text({ label: 'Hook (one line under the subtitle)', ...max(140) }),
            tag: fields.text({ label: 'Label above the screens', defaultValue: 'Real screens' }),
            image: fields.image({ label: 'Single picture (instead of before/after screens)', ...media('posts') }),
            imageAlt: fields.text({ label: 'Single picture alt text' }),
            before: fields.image({ label: 'Before screen', ...media('posts') }),
            beforeLabel: fields.text({ label: 'Before caption' }),
            after: fields.image({ label: 'After screen', ...media('posts') }),
            afterLabel: fields.text({ label: 'After caption' }),
            chips: fields.array(fields.object({ text: fields.text({ label: 'Text' }), href: fields.text({ label: 'Link (e.g. #section-id)' }) }), {
              label: 'What changed (links to sections)',
              itemLabel: (p) => p.fields.text.value,
            }),
            cta: fields.object({ label: fields.text({ label: 'Button text' }), href: fields.text({ label: 'Button link' }) }, { label: 'Button' }),
          },
          { label: 'Hero (optional: shows one picture, or before/after screens, beside the title)' },
        ),
        body: markdoc('posts'),
      },
    }),
    categories: collection({
      label: 'Blog categories',
      path: 'content/categories/*',
      slugField: 'name',
      schema: { name: fields.slug({ name: { label: 'Name' } }) },
    }),
    experience: collection({
      label: 'Experience',
      path: 'content/experience/*',
      slugField: 'org',
      schema: timeline('Company', 'Role'),
    }),
    education: collection({
      label: 'Education',
      path: 'content/education/*',
      slugField: 'org',
      schema: timeline('School', 'Degree'),
    }),
  },
});
