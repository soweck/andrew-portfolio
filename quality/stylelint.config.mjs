// Raw colours belong in src/styles/tokens.css only. Everywhere else uses var().
import { fileURLToPath } from 'node:url';

// Stylelint resolves override paths from this folder, so give it the full path.
const tokensFile = fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url));

const colourFunctions = [
	'rgb',
	'rgba',
	'hsl',
	'hsla',
	'hwb',
	'lab',
	'lch',
	'oklab',
	'oklch',
	'color',
];

export default {
	rules: {
		'color-no-hex': true,
		// color-no-hex alone would still allow `red` or `rgb()`.
		'color-named': 'never',
		'function-disallowed-list': colourFunctions,
	},
	overrides: [
		{ files: ['**/*.astro'], customSyntax: 'postcss-html' },
		{
			files: [tokensFile],
			rules: { 'color-no-hex': null, 'color-named': null, 'function-disallowed-list': null },
		},
	],
};
