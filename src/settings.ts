import {
	PluginSettingTab,
	type App,
	type SettingDefinitionItem,
} from 'obsidian';
import type { IndicatorStyle } from './decoration/status-decorator';
import type WorkholicPlugin from './main';
import {
	CUSTOM_DATE_FORMAT,
	DEFAULT_DATE_FORMAT,
	dateFormatOptions,
} from './titles/date-format';
import {
	CREATED_PROPERTIES,
	DATE_PROPERTIES,
	UPDATED_PROPERTIES,
} from './titles/label-index';

export interface WorkholicSettings {
	property: string;
	showIndicators: boolean;
	indicatorStyle: IndicatorStyle;
	dimCompleted: boolean;
	sortByStatus: boolean;
	sortBySeries: boolean;
	seriesProperty: string;
	seriesOrderProperty: string;
	showTitles: boolean;
	titleProperty: string;
	showDay: boolean;
	/** A preset Moment.js format, or `custom` to use `customDateFormat`. */
	dateFormat: string;
	customDateFormat: string;
	showCategory: boolean;
	categoryProperty: string;
	sortByLabel: boolean;
}

export const DEFAULT_SETTINGS: WorkholicSettings = {
	property: 'status',
	showIndicators: true,
	indicatorStyle: 'icon',
	dimCompleted: true,
	sortByStatus: true,
	sortBySeries: true,
	seriesProperty: 'series',
	seriesOrderProperty: 'seriesOrder',
	showTitles: true,
	titleProperty: 'title',
	showDay: true,
	dateFormat: DEFAULT_DATE_FORMAT,
	customDateFormat: '',
	showCategory: true,
	categoryProperty: 'category',
	sortByLabel: true,
};

/** Text settings that name a frontmatter property, and must not be blank. */
export const PROPERTY_SETTINGS = [
	'property',
	'seriesProperty',
	'seriesOrderProperty',
	'titleProperty',
	'categoryProperty',
] as const;

export type PropertySetting = (typeof PROPERTY_SETTINGS)[number];

const quoted = (properties: readonly string[]): string =>
	properties.map((property) => `"${property}"`).join(', ');

const validateProperty = (value: string): string | undefined =>
	value.trim().length > 0 ? undefined : 'Enter a property name.';

export class WorkholicSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: WorkholicPlugin,
	) {
		super(app, plugin);
	}

	override getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Status property',
				desc: 'Frontmatter property that holds the workflow status.',
				aliases: ['frontmatter', 'BACKLOG', 'IN_PROGRESS', 'DONE'],
				control: {
					type: 'text',
					key: 'property',
					placeholder: DEFAULT_SETTINGS.property,
					validate: validateProperty,
				},
			},
			{
				name: 'Status indicators',
				desc: 'Mark files in the file explorer with their status color.',
				control: { type: 'toggle', key: 'showIndicators' },
			},
			{
				name: 'Indicator style',
				visible: () => this.plugin.settings.showIndicators,
				control: {
					type: 'dropdown',
					key: 'indicatorStyle',
					defaultValue: DEFAULT_SETTINGS.indicatorStyle,
					options: {
						icon: 'Status icon',
						bar: 'Left accent bar',
						badge: 'Text badge',
						'bar-icon': 'Accent bar and icon',
					},
				},
			},
			{
				name: 'Dim completed files',
				desc: 'Fade files marked DONE so unfinished work stands out.',
				control: { type: 'toggle', key: 'dimCompleted' },
			},
			{
				name: 'Sort by status',
				desc: 'Group files in the file explorer by status, keeping your existing sort order within each group. Files without a status go last.',
				control: { type: 'toggle', key: 'sortByStatus' },
			},
			{
				name: 'Sort by series',
				desc: 'Group files in the file explorer by series, right after status. Series are in descending order, and files in the same series are in ascending order of their series order. Files without a series go after the ones that have it.',
				control: { type: 'toggle', key: 'sortBySeries' },
			},
			{
				name: 'Series property',
				desc: 'Frontmatter property that holds the series name.',
				visible: () =>
					this.plugin.settings.sortBySeries ||
					this.plugin.settings.showCategory,
				control: {
					type: 'text',
					key: 'seriesProperty',
					placeholder: DEFAULT_SETTINGS.seriesProperty,
					validate: validateProperty,
				},
			},
			{
				name: 'Series order property',
				desc: 'Frontmatter property that holds the position within the series, as a number.',
				visible: () =>
					this.plugin.settings.sortBySeries ||
					this.plugin.settings.showCategory,
				control: {
					type: 'text',
					key: 'seriesOrderProperty',
					placeholder: DEFAULT_SETTINGS.seriesOrderProperty,
					validate: validateProperty,
				},
			},
			{
				name: 'Show titles',
				desc: 'Show a frontmatter title in place of the file name in the file explorer. Hover a file to see its real name. Files without a title keep their file name.',
				control: { type: 'toggle', key: 'showTitles' },
			},
			{
				name: 'Title property',
				desc: 'Frontmatter property that holds the display title.',
				visible: () => this.plugin.settings.showTitles,
				control: {
					type: 'text',
					key: 'titleProperty',
					placeholder: DEFAULT_SETTINGS.titleProperty,
					validate: validateProperty,
				},
			},
			{
				name: 'Show date',
				desc: 'Show the note date ahead of the name, in the date format below. Only notes with a status show the date.',
				aliases: ['day'],
				control: { type: 'toggle', key: 'showDay' },
			},
			{
				name: 'Date format',
				desc: 'How the date is shown. Choose Custom to enter your own format.',
				visible: () => this.plugin.settings.showDay,
				control: {
					type: 'dropdown',
					key: 'dateFormat',
					defaultValue: DEFAULT_SETTINGS.dateFormat,
					options: dateFormatOptions(),
				},
			},
			{
				name: 'Custom date format',
				desc: 'A Moment.js format, such as YYYY-MM-DD or MMM D. A date without a time shows its time as 00:00. Leave blank to show the day.',
				visible: () =>
					this.plugin.settings.showDay &&
					this.plugin.settings.dateFormat === CUSTOM_DATE_FORMAT,
				control: {
					type: 'text',
					key: 'customDateFormat',
					placeholder: DEFAULT_DATE_FORMAT,
				},
			},
			{
				name: 'Date properties',
				desc: `A note's date is its modified date when it has one, otherwise its created date. The modified date is read from ${quoted(UPDATED_PROPERTIES)}, with "updated" as the main property. The created date is read from ${quoted(CREATED_PROPERTIES)}, with "created" as the main property. Within each, properties are read in that order and the first valid date wins. Both the shown date and the sort use this date. Date and datetime values both work, such as 2026-11-11 or 2026-11-11T09:30.`,
				aliases: [...DATE_PROPERTIES],
				visible: () => this.plugin.settings.showDay,
			},
			{
				name: 'Show category',
				desc: 'Show a category property ahead of the name. Notes in a series show the series name instead.',
				control: { type: 'toggle', key: 'showCategory' },
			},
			{
				name: 'Category property',
				desc: 'Frontmatter property that holds the category.',
				visible: () => this.plugin.settings.showCategory,
				control: {
					type: 'text',
					key: 'categoryProperty',
					placeholder: DEFAULT_SETTINGS.categoryProperty,
					validate: validateProperty,
				},
			},
			{
				name: 'Sort by date, category, and title',
				desc: 'When the file explorer is sorted by name, order files by date when Show date is on, then by category when categories are shown, then by their displayed title. Files without a date or category go after the ones that have it. Notes in a series are not ordered by category.',
				visible: () =>
					this.plugin.settings.showTitles ||
					this.plugin.settings.showDay ||
					this.plugin.settings.showCategory,
				control: { type: 'toggle', key: 'sortByLabel' },
			},
		];
	}

	override async setControlValue(
		key: string,
		value: unknown,
	): Promise<void> {
		await this.plugin.updateSetting(key, value);

		// Toggling indicators, series sorting, or labels changes which rows
		// are visible, so re-evaluate the `visible` predicates.
		this.update();
	}
}
