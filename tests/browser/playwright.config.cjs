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
		launchOptions: {
			executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
		},
	},
} );
