import { defineConfig } from 'vite-plus';

export default defineConfig({
	pack: {
		clean: true,
		dts: true,
		entry: ['src/index.ts'],
		// `package.json` publishes `dist/index.js` and `dist/index.d.ts`, not `.mjs` and `.d.mts`.
		fixedExtension: false,
		format: ['esm'],
		minify: true,
		target: 'es2022',
	},
	test: { name: 'copy' },
});
