const { defineConfig } = require( '@playwright/test' );

const baseURL = process.env.WP_BASE_URL;

module.exports = defineConfig( {
	testDir: '.',
	testMatch: '*.spec.cjs',
	outputDir: './output',
	// The specs share one WordPress site and account; parallel logins race.
	workers: 1,
	timeout: 90_000,
	use: {
		baseURL: baseURL && new URL( baseURL.replace( /\/?$/, '/' ) ).href,
		browserName: 'chromium',
		// Keep evidence of failures in outputDir, which CI uploads.
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		launchOptions: {
			executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
		},
	},
} );
