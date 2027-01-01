import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { rollup } from 'rollup';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import copy from './index';

const FILES = {
	'.hidden.svg': '<svg id="hidden" />',
	'data.json': '{}',
	'icons/logo.svg': '<svg id="logo" />',
	'icons/skip/draft.svg': '<svg id="draft" />',
	'main.js': 'export default 1;',
} as const;

// oxlint-disable-next-line vitest/require-hook -- set by `beforeEach`
let rootDir = '';

/**
 * Bundles `main.js` with the plugin.
 *
 * @param patterns - The patterns to copy.
 * @param exclude - The patterns to leave out.
 * @returns The emitted assets, sorted by their file name.
 */
async function bundleAssets(
	patterns: string | readonly string[],
	exclude: string | readonly string[] = [],
): Promise<{ content: string; fileName: string }[]> {
	const bundle = await rollup({
		input: path.join(rootDir, 'main.js'),
		plugins: [copy({ exclude, patterns, rootDir })],
	});
	const { output } = await bundle.generate({ format: 'es' });
	await bundle.close();

	return output
		.filter((file) => file.type === 'asset')
		.map(({ fileName, source }) => ({ content: Buffer.from(source).toString(), fileName }))
		.toSorted((a, b) => a.fileName.localeCompare(b.fileName));
}

describe(copy, () => {
	beforeEach(async () => {
		rootDir = await mkdtemp(path.join(tmpdir(), 'rollup-plugin-copy-'));
		await mkdir(path.join(rootDir, 'icons/skip'), { recursive: true });
		await Promise.all(
			Object.entries(FILES).map(async ([name, content]) =>
				writeFile(path.join(rootDir, name), content),
			),
		);
	});

	afterEach(async () => {
		await rm(rootDir, { force: true, recursive: true });
	});

	it('keeps the folder structure and the content, dotfiles included', async () => {
		await expect(bundleAssets('**/*.svg')).resolves.toStrictEqual([
			{ content: FILES['.hidden.svg'], fileName: '.hidden.svg' },
			{ content: FILES['icons/logo.svg'], fileName: 'icons/logo.svg' },
			{ content: FILES['icons/skip/draft.svg'], fileName: 'icons/skip/draft.svg' },
		]);
	});

	it('takes several patterns and leaves out excluded files', async () => {
		const assets = await bundleAssets(['icons/**/*.svg', '*.json'], ['**/skip/**']);

		expect(assets.map(({ fileName }) => fileName)).toStrictEqual(['data.json', 'icons/logo.svg']);
	});

	it('skips directories', async () => {
		const assets = await bundleAssets('icons/**');

		expect(assets.map(({ fileName }) => fileName)).toStrictEqual([
			'icons/logo.svg',
			'icons/skip/draft.svg',
		]);
	});
});
