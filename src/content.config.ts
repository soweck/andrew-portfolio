import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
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

export const collections = { site };
