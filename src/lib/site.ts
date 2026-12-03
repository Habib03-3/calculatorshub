const configuredSiteUrl = import.meta.env.SITE || 'https://calculatorshub.com';

export const site = {
  name: 'CalculatorsHub',
  url: configuredSiteUrl.replace(/\/$/, ''),
  // Keep false for all test and preview deployments. Enable only in the
  // production Cloudflare Pages environment after launch QA is complete.
  allowIndexing: import.meta.env.PUBLIC_ALLOW_INDEXING === 'true'
};
