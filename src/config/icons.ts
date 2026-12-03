/** Shared by Icon.astro and the content schema, so a typo in a data file fails the build. */
export const iconNames = ['github', 'linkedin', 'email'] as const;

export type IconName = (typeof iconNames)[number];
