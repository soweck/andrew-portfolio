export interface Theme {
	/** Matches a [data-theme] block in src/styles/tokens.css. */
	id: string;
	/** Shown in the toggle as "Theme: <label>". */
	label: string;
	/** Matched against the visitor's system setting on a first visit. */
	scheme: 'light' | 'dark';
}

/** The first entry is the default. */
export const themes: Theme[] = [
	{ id: 'light', label: 'light', scheme: 'light' },
	{ id: 'dark', label: 'dark', scheme: 'dark' },
];

/** The toggle and head script are only rendered when there is something to switch between. */
export const hasThemeChoice = themes.length > 1;

export const themeStorageKey = 'theme';
