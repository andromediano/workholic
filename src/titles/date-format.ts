import { moment as obsidianMoment } from 'obsidian';

/** The part of a Moment.js date this module uses. */
interface ParsedDate {
	isValid(): boolean;
	format(format: string): string;
}

/**
 * Obsidian re-exports Moment.js, but its typings come from the `moment`
 * package, which is only a transitive dependency. Where that package is not
 * installed (such as in automated plugin review), the export resolves to an
 * error type and every use of it is reported as unsafe. Declaring the one
 * call this module makes keeps it type-checked either way.
 */
const moment = obsidianMoment as unknown as (
	input: string,
	formats: string[],
	strict: boolean,
) => ParsedDate;

/** The dropdown value that switches to a format the user types in. */
export const CUSTOM_DATE_FORMAT = 'custom';

/** Used when the setting holds nothing usable. Shows the day, such as 11. */
export const DEFAULT_DATE_FORMAT = 'DD';

/** Preset formats, as Moment.js format strings, in dropdown order. */
export const DATE_FORMAT_PRESETS = [
	'DD',
	'MM-DD',
	'MM/DD',
	'YYYY-MM-DD',
	'YY.MM.DD',
	'MMM D',
] as const;

/** The date the dropdown renders each preset with, so the options show what they do. */
const SAMPLE = '2026-11-05';

/** Dropdown options: each preset shown with its sample, then Custom. */
export function dateFormatOptions(): Record<string, string> {
	const options: Record<string, string> = {};
	for (const format of DATE_FORMAT_PRESETS) {
		options[format] = `${format} (${formatDate(SAMPLE, format)})`;
	}
	options[CUSTOM_DATE_FORMAT] = 'Custom';
	return options;
}

/**
 * The Moment.js format to show dates with: the chosen preset, or the custom
 * format when Custom is chosen. Blank or unknown values fall back to the
 * default, so stored data from any version still renders.
 */
export function resolveDateFormat(choice: string, custom: string): string {
	if (choice === CUSTOM_DATE_FORMAT) {
		const format = custom.trim();
		return format.length > 0 ? format : DEFAULT_DATE_FORMAT;
	}

	return (DATE_FORMAT_PRESETS as readonly string[]).includes(choice)
		? choice
		: DEFAULT_DATE_FORMAT;
}

/**
 * Formats a normalized date (`YYYY-MM-DD`, optionally with `THH:mm:ss`) with
 * a Moment.js format. A date without a time formats its time as midnight.
 * Returns null for an empty result, so the row shows no date part.
 */
export function formatDate(date: string, format: string): string | null {
	const parsed = moment(date, ['YYYY-MM-DDTHH:mm:ss', 'YYYY-MM-DD'], true);
	if (!parsed.isValid()) return null;

	const text = parsed.format(format).trim();
	return text.length > 0 ? text : null;
}
