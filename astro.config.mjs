import { defineConfig } from 'astro/config';

import svelte from '@astrojs/svelte';
import { deployPrefix } from './scripts/deploy-base.mjs';
import { buildInfo } from './scripts/build-info.mjs';
import { stripLab } from './scripts/astro-strip-lab.mjs';

export default defineConfig({
  output: 'static',
  base: deployPrefix + '/',
  // INCLUDE_LAB=1 のときだけ /lab/* 等を残す(既定で除外。docs/ar-spec.md §3.1)。
  integrations: [svelte(), stripLab(), buildInfo()],
});