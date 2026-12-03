// Release gate, run after verify: no placeholders, no disabled tests, and a resume to download.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

// "[[TODO" anywhere, or a worded placeholder such as [[month year]].
const PLACEHOLDER = /\[\[TODO|\[\[[A-Za-z]+( [A-Za-z]+)*\]\]/;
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
	'.xml',
	'.txt',
]);

const walk = (dir) =>
	!existsSync(dir)
		? []
		: readdirSync(dir).flatMap((name) => {
				const path = join(dir, name);
				return statSync(path).isDirectory() ? walk(path) : [path];
			});

const problems = [];
if (!existsSync('dist')) problems.push('dist/ is missing: run the build first.');
if (!existsSync('public/resume.pdf')) problems.push('public/resume.pdf is missing.');

for (const path of [...walk('src'), ...walk('dist')].filter((p) => TEXT.has(extname(p)))) {
	readFileSync(path, 'utf8')
		.split('\n')
		.forEach((line, i) => {
			const found = line.match(PLACEHOLDER);
			if (found)
				problems.push(
					`${path}:${i + 1}  placeholder: ${line.slice(found.index, found.index + 60)}`,
				);
		});
}

for (const path of walk('quality/tests')) {
	readFileSync(path, 'utf8')
		.split('\n')
		.forEach((line, i) => {
			if (/^\s*pending[A-Z]\w*:\s*['"]/.test(line))
				problems.push(`${path}:${i + 1}  disabled test: ${line.trim()}`);
		});
}

if (problems.length) {
	console.error(problems.join('\n'));
	console.error(`\ncheck:release: ${problems.length} blocker(s).`);
	process.exit(1);
}
console.log('check:release: no blockers.');
