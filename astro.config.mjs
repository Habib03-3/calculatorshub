import { defineConfig } from 'astro/config';
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://calculatorshub.com',
  build: { format: 'directory' }
});
