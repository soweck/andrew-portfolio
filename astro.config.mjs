// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	fonts: [
		{
			name: 'Zilla Slab',
			cssVariable: '--font-zilla-slab',
			provider: fontProviders.fontsource(),
			weights: [600],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['serif'],
		},
		{
			name: 'Atkinson Hyperlegible Next',
			cssVariable: '--font-atkinson',
			provider: fontProviders.fontsource(),
			// A range requests the variable font: one file covers 400 to 700.
			weights: ['400 700'],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['sans-serif'],
		},
	],
});
