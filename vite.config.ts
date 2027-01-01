import { baseConfig as fmtBaseConfig } from '@mheob/oxfmt-config';
import { baseConfig, baseJsConfig, vitePlusConfig } from '@mheob/oxlint-config';
import { defineConfig } from 'vite-plus';

export default defineConfig({
	fmt: {
		...fmtBaseConfig,
		// Changesets writes the changelogs.
		ignorePatterns: ['**/CHANGELOG.md'],
	},
	lint: {
		extends: [baseConfig, baseJsConfig, vitePlusConfig],
		ignorePatterns: ['**/coverage/**', '**/dist/**'],
	},
	staged: {
		'*': 'vp check --fix',
		'**/package.json': 'pnpm check:catalog',
	},
	test: {
		// One run over all packages, so a single report covers the whole repository.
		coverage: {
			exclude: ['packages/*/src/**/*.test.ts'],
			include: ['packages/*/src/**/*.ts'],
			provider: 'v8',
			reporter: ['text', 'lcov'],
			reportsDirectory: 'coverage',
		},
		projects: ['packages/*'],
	},
});
