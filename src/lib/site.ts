const configuredSiteUrl = import.meta.env.SITE || 'https://calculatorshub.com';

export const site = {
  name: 'CalculatorsHub',
  url: configuredSiteUrl.replace(/\/$/, ''),
  // Enable indexing only after production build and deployment QA are complete.
  allowIndexing: import.meta.env.PUBLIC_ALLOW_INDEXING === 'true'
};
