import posthog from 'posthog-js';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
// Live site only: local dev, e2e runs and preview deploys send nothing; the CMS admin is never tracked.
const live = ['iamakashshetty.com', 'www.iamakashshetty.com'].includes(location.hostname);

if (token && live && !location.pathname.startsWith('/keystatic')) {
  posthog.init(token, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    defaults: '2026-08-30',
  });
}
