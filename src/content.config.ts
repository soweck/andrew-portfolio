import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { iconNames } from './config/icons';

const site = defineCollection({
	loader: file('src/data/site.yaml'),
	schema: z.object({
		name: z.string(),
		title: z.string(),
		positioning: z.string(),
		status: z.string(),
		sections: z.array(
			z.object({ id: z.string(), label: z.string(), placeholder: z.boolean().default(false) }),
		),
		facts: z.array(z.object({ label: z.string(), value: z.string() })),
		links: z.array(
			z.object({
				label: z.string(),
				href: z.string().optional(),
				detail: z.string().optional(),
				icon: z.enum(iconNames).optional(),
				primary: z.boolean().default(false),
			}),
		),
	}),
});

// Card facts for the home page, in each case study's frontmatter.
const projects = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/projects' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			/** Position in the home page list, lowest first. */
			order: z.number(),
			summary: z.string(),
			type: z.string(),
			/** The part Andrew built. */
			role: z.string(),
			result: z.string(),
			stack: z.array(z.string()),
			screenshots: z.array(z.object({ src: image(), alt: z.string().min(1) })).default([]),
			/** Says which screenshot is still needed. Shown only while there are no screenshots. */
			imagePlaceholder: z.string().optional(),
			links: z
				.object({
					live: z.url().optional(),
					video: z.url().optional(),
					code: z.url().optional(),
				})
				.default({}),
			/** For example, why there is no code link. */
			codeNote: z.string().optional(),
		}),
});

export const collections = { site, projects };
