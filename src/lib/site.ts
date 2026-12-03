import { getEntry } from 'astro:content';

export async function getSite() {
	const entry = await getEntry('site', 'home');
	if (!entry) throw new Error('src/data/site.yaml has no "home" entry');
	return entry.data;
}
