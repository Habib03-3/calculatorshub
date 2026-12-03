import { defineConfig } from 'astro/config';
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://calculatorshub.com', // Set SITE_URL to the verified production origin at release.
  build: { format: 'directory' }
});
