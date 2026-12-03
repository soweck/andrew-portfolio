// Deterministic scan for the "Hard rules" (docs/design-brief.md sections 5-7).
// Usage: node quality/scripts/check-banned.mjs [--explain]
// The brief is not in the repo yet, so each check names the Hard rules heading it enforces.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const root = process.cwd();
const explain = process.argv.includes('--explain');
const TEXT = new Set([
	'.astro',
	'.css',
	'.js',
	'.mjs',
	'.ts',
	'.json',
	'.md',
	'.mdx',
	'.yaml',
	'.yml',
	'.html',
	'.svg',
	'.txt',
]);
const CODE = new Set(['.astro', '.css', '.js', '.mjs', '.ts']);
const TOKENS = 'src/styles/tokens.css';
// The only files allowed to contain a <script> tag (docs/decisions.md, client JavaScript).
const SCRIPT_ALLOWED = new Set([
	'src/components/ThemeToggle.astro',
	'src/components/ThemeScript.astro',
	'src/components/HeroBackdrop.astro',
]);

const walk = (dir) =>
	!existsSync(dir)
		? []
		: readdirSync(dir).flatMap((name) => {
				const path = join(dir, name);
				return statSync(path).isDirectory() ? walk(path) : [path];
			});

const files = [...walk(join(root, 'src')), join(root, 'astro.config.mjs')]
	.filter((path) => existsSync(path) && TEXT.has(extname(path)))
	.map((path) => ({
		path: relative(root, path),
		ext: extname(path),
		text: readFileSync(path, 'utf8'),
	}));

// Blanking keeps line numbers correct while hiding text a check should ignore.
const blank = (text, pattern) => text.replace(pattern, (match) => match.replace(/[^\n]/g, ' '));
const noComments = (file) => {
	let text = blank(file.text, /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g);
	if (file.ext !== '.css') text = blank(text, /(?<=^|\s)\/\/.*$/gm);
	return text;
};
const noMarkdownCode = (text) => blank(text, /```[\s\S]*?```|`[^`\n]*`/g);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function* matches(file, text, pattern) {
	for (const match of text.matchAll(pattern)) {
		yield {
			file: file.path,
			line: lineOf(text, match.index),
			found: match[0].replace(/\s+/g, ' ').trim().slice(0, 80),
			index: match.index,
		};
	}
}
const scan = (filter, pattern, prepare = noComments) =>
	files.filter(filter).flatMap((file) => [...matches(file, prepare(file), pattern)]);

const isCode = (file) => CODE.has(file.ext);

// --- Purple hues ---------------------------------------------------------------
const PURPLE_NAMES =
	/\b(purple|violet|indigo|rebeccapurple|blueviolet|darkviolet|darkorchid|darkmagenta|mediumpurple|mediumorchid|orchid|plum|magenta|fuchsia|slateblue|darkslateblue|mediumslateblue)\b/gi;

function hueAndChroma([r, g, b]) {
	const max = Math.max(r, g, b);
	const chroma = max - Math.min(r, g, b);
	if (chroma === 0) return { hue: 0, chroma };
	let hue;
	if (max === r) hue = ((g - b) / chroma) % 6;
	else if (max === g) hue = (b - r) / chroma + 2;
	else hue = (r - g) / chroma + 4;
	return { hue: (hue * 60 + 360) % 360, chroma };
}
const isPurple = ({ hue, chroma }) => chroma >= 0.1 && hue >= 245 && hue <= 310; // near-greys are ignored

function purpleInTokens() {
	const file = files.find((f) => f.path === TOKENS);
	if (!file) return [];
	const text = noComments(file);
	const hits = [...matches(file, text, PURPLE_NAMES)].filter(
		(hit) => !/[-\w]/.test(text[hit.index - 1] ?? ''),
	);
	for (const hit of matches(file, text, /#[0-9a-f]{3,8}\b/gi)) {
		let hex = hit.found.slice(1);
		if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('');
		if (isPurple(hueAndChroma([0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255))))
			hits.push(hit);
	}
	for (const hit of matches(file, text, /\brgba?\(\s*[\d.]+[\s,]+[\d.]+[\s,]+[\d.]+[^)]*\)/gi)) {
		const rgb = hit.found
			.match(/[\d.]+/g)
			.slice(0, 3)
			.map((n) => Number(n) / 255);
		if (isPurple(hueAndChroma(rgb))) hits.push(hit);
	}
	for (const hit of matches(file, text, /\bhsla?\(\s*[\d.]+(deg)?[\s,]+[\d.]+%[^)]*\)/gi)) {
		const [hue, saturation] = hit.found.match(/[\d.]+/g).map(Number);
		if (saturation >= 15 && hue >= 245 && hue <= 310) hits.push(hit);
	}
	// Hues in these spaces are not comparable, so tokens must use hex, rgb or hsl.
	hits.push(...matches(file, text, /\b(oklch|oklab|lch|lab|hwb)\([^)]*\)/gi));
	return hits;
}

// --- scroll-behavior -----------------------------------------------------------
function unguardedSmoothScroll() {
	return files.filter(isCode).flatMap((file) => {
		let css = noComments(file);
		if (file.ext === '.astro') {
			// Inline styles and scripts can never be inside the media query.
			const outside = blank(css, /<style[\s\S]*?<\/style>/g);
			const inline = [
				...matches(file, outside, /scroll-behavior\s*:\s*smooth|behavior\s*:\s*['"]smooth['"]/gi),
			];
			const styles = [...css.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)];
			return [
				...inline,
				...styles.flatMap((s) => inCss(file, css, s[1], s.index + s[0].indexOf(s[1]))),
			];
		}
		if (file.ext === '.css') return inCss(file, css, css, 0);
		return [
			...matches(file, css, /scrollBehavior\s*=\s*['"]smooth['"]|behavior\s*:\s*['"]smooth['"]/g),
		];
	});
}
function inCss(file, whole, css, offset) {
	const open = [];
	const hits = [];
	let start = 0;
	for (let i = 0; i <= css.length; i++) {
		if (!'{};'.includes(css[i] ?? ';')) continue;
		const chunk = css.slice(start, i);
		if (css[i] === '{') open.push(chunk);
		else if (
			/scroll-behavior\s*:\s*smooth/i.test(chunk) &&
			!open.some((p) => /prefers-reduced-motion\s*:\s*no-preference/.test(p))
		) {
			const at = offset + start + chunk.search(/scroll-behavior/i);
			hits.push({ file: file.path, line: lineOf(whole, at), found: 'scroll-behavior: smooth' });
		}
		if (css[i] === '}') open.pop();
		start = i + 1;
	}
	return hits;
}

// --- Dependencies --------------------------------------------------------------
const BANNED_DEPS =
	/^(react|react-dom|preact|vue|svelte|solid-js|@astrojs\/(react|preact|vue|svelte|solid-js|tailwind)|tailwindcss|@tailwindcss\/.+|daisyui|flowbite|bootstrap|bulma|foundation-sites|antd|primeng|@mui\/.+|@chakra-ui\/.+|@mantine\/.+|@radix-ui\/.+|@headlessui\/.+|@nextui-org\/.+|@heroui\/.+|shadcn(-ui)?)$/;
function bannedDependencies() {
	const text = readFileSync(join(root, 'package.json'), 'utf8');
	const pkg = JSON.parse(text);
	return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
		.filter((name) => BANNED_DEPS.test(name))
		.map((name) => ({
			file: 'package.json',
			line: lineOf(text, text.indexOf(`"${name}"`)),
			found: name,
		}));
}

// --- Visible copy --------------------------------------------------------------
// For .astro files, only the words a reader could see: no imports, styles, scripts or class names.
const copy = (file) => {
	let text = noComments(file);
	if (file.ext === '.astro')
		text = blank(
			text,
			/^import .*$|<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|\b(class|id)=("[^"]*"|'[^']*')/gm,
		);
	return text;
};
const isCopy = (file) => file.ext === '.astro' || /^src\/(content|data)\//.test(file.path);

// --- Skills --------------------------------------------------------------------
function skillMeters() {
	const markup = /<(progress|meter)\b|role=["'](progressbar|meter)["']/gi;
	return files.flatMap((file) => {
		const text = noComments(file);
		if (/skill/i.test(file.path)) return [...matches(file, text, markup)];
		const sections = [...text.matchAll(/<section\b[^>]*skills[^>]*>[\s\S]*?<\/section>/gi)];
		return [...matches(file, text, markup)].filter((hit) =>
			sections.some((s) => hit.index >= s.index && hit.index < s.index + s[0].length),
		);
	});
}

const BANNED_FONTS = 'Inter|Space[ +-]?Grotesk|Instrument[ +-]?Serif|Geist';

const checks = [
	{
		// Hard rules, Banned look and Type and colour: Zilla Slab and Atkinson Hyperlegible Next only.
		id: 'banned-font',
		why: 'Inter, Space Grotesk, Instrument Serif and Geist are banned. Use Zilla Slab or Atkinson Hyperlegible Next.',
		run: () => [
			// A CSS declaration, which may wrap over several lines.
			...scan(
				isCode,
				new RegExp(
					`(?:font-family|\\bfont|--font[\\w-]*)\\s*:[^;{}]*?\\b(?:${BANNED_FONTS})\\b`,
					'gi',
				),
			),
			// JavaScript style objects, and font names in the Astro config.
			...scan(
				isCode,
				new RegExp(`fontFamily\\s*:\\s*['"\`][^\n]*?\\b(?:${BANNED_FONTS})\\b`, 'gi'),
			),
			...scan(
				(f) => f.path === 'astro.config.mjs',
				new RegExp(`\\bname\\s*:\\s*['"](?:${BANNED_FONTS})\\b`, 'gi'),
			),
			...scan(
				() => true,
				/fontsource(?:-variable)?\/(?:inter|space-grotesk|instrument-serif|geist)\b/gi,
			),
		],
	},
	{
		// Hard rules, Banned look: no purple, violet or indigo palette.
		id: 'purple-token',
		why: 'Purple, violet and indigo (hue 245-310) are banned from tokens.css.',
		run: purpleInTokens,
	},
	{
		// Hard rules, Banned look: no decorative gradients.
		id: 'gradient',
		why: 'Gradients need a same-line comment: /* allow-gradient: reason */.',
		run: () =>
			files.filter(isCode).flatMap((file) => {
				const original = file.text.split('\n');
				return [...matches(file, noComments(file), /[\w-]*gradient\(/gi)].filter(
					(hit) => !/allow-gradient:\s*[^\s*]/.test(original[hit.line - 1]),
				);
			}),
	},
	{
		// Hard rules, Banned look: no glassmorphism.
		id: 'backdrop-filter',
		why: 'backdrop-filter (glassmorphism) is banned.',
		run: () => scan(isCode, /backdrop-?filter/gi),
	},
	{
		// Hard rules, Motion: native scroll only.
		id: 'smooth-scroll',
		why: 'Smooth scrolling is only allowed inside @media (prefers-reduced-motion: no-preference).',
		run: unguardedSmoothScroll,
	},
	{
		// Hard rules, Motion: no custom cursors.
		id: 'custom-cursor',
		why: 'Custom cursors are banned.',
		run: () => scan(isCode, /cursor\s*:[^;}\n]*url\(/gi),
	},
	{
		// Decisions, client JavaScript: zero framework islands.
		id: 'client-directive',
		why: 'client: directives create islands. The site ships none.',
		run: () =>
			scan(
				(f) => f.ext === '.astro' || f.ext === '.mdx',
				/(?<=\s)client:(load|idle|visible|media|only)\b/g,
			),
	},
	{
		// Decisions, client JavaScript: only the theme toggle and head theme script.
		id: 'script-tag',
		why: `Script tags are only allowed in: ${[...SCRIPT_ALLOWED].join(', ')}.`,
		run: () =>
			scan(
				(f) => ['.astro', '.md', '.mdx', '.html'].includes(f.ext) && !SCRIPT_ALLOWED.has(f.path),
				/<script\b(?![^>]*application\/ld\+json)/gi,
				(f) => (f.ext === '.astro' ? noComments(f) : noMarkdownCode(noComments(f))),
			),
	},
	{
		// Decisions, styling: no Tailwind, React or UI kit.
		id: 'banned-dependency',
		why: 'UI frameworks, Tailwind and UI kits are banned.',
		run: bannedDependencies,
	},
	{
		// Hard rules, Writing: no marketese.
		id: 'marketese',
		why: 'Replace marketing words with a specific fact.',
		run: () =>
			scan(
				isCopy,
				/\b(passionate|results[- ]driven|cutting[- ]edge|seamless(ly)?|innovative|crafting|journey|leveraging)\b/gi,
				copy,
			),
	},
	{
		// Content honesty: hide links and features that do not exist.
		id: 'coming-soon',
		why: 'Hide what does not exist instead of saying "coming soon".',
		run: () => scan(() => true, /coming[\s-]+soon/gi),
	},
	{
		// Hard rules, Banned look: no skill bars, percentages or stars.
		id: 'skill-meter',
		why: 'Skills must not be rated with progress or meter markup.',
		run: skillMeters,
	},
	{
		// Hard rules, Banned look: no emoji as icons or bullets. Plain symbols such as © are fine.
		id: 'emoji',
		why: 'Emoji are not allowed in src.',
		run: () =>
			scan(
				() => true,
				/\p{Emoji_Presentation}|\p{Extended_Pictographic}️/gu,
				(f) => f.text,
			),
	},
	{
		// Hard rules, Accessibility: alt on every image. The schema cannot see images inside Markdown.
		id: 'empty-alt',
		why: 'Markdown images need alt text.',
		run: () =>
			scan(
				(f) => /^src\/content\/.*\.mdx?$/.test(f.path),
				/!\[\s*\]\([^)]*\)|<img\b(?![^>]*\balt=)[^>]*>/g,
				(f) => noMarkdownCode(noComments(f)),
			),
	},
];

let total = 0;
for (const check of checks) {
	const hits = check.run();
	total += hits.length;
	if (explain) console.log(`${hits.length ? 'FAIL' : 'ok  '} ${check.id}: ${check.why}`);
	for (const hit of hits)
		console.error(
			`${hit.file}:${hit.line}  [${check.id}] ${hit.found}${explain ? '' : `  (${check.why})`}`,
		);
}
if (total) {
	console.error(`\ncheck-banned: ${total} violation(s).`);
	process.exit(1);
}
console.log(`check-banned: ${checks.length} checks passed.`);
