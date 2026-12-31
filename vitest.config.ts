import { defineConfig } from 'vitest/config';

// an own file: the plugins of the build (types, banner) are not needed for the tests
export default defineConfig({
	test: {
		environment: 'jsdom',
		environmentOptions: { jsdom: { url: 'https://example.com/' } },
		include: ['tests/**/*.test.ts'],
		restoreMocks: true,
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			reporter: ['text', 'html', 'json-summary']
		}
	}
});
