import { config, fields, singleton } from '@keystatic/core';

// spike: storage switches between local and GitHub to reproduce Thinkmill/keystatic#1549
export default config({
  storage:
    process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github'
      ? { kind: 'github', repo: 'akashshetty1997/Portfolio' }
      : { kind: 'local' },
  singletons: {
    site: singleton({ label: 'Site', path: 'content/site', schema: { name: fields.text({ label: 'Name' }) } }),
  },
});
