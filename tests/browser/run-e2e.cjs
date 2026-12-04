/**
 * Run the browser tests against the local wp-env site.
 *
 * Uses wp-env's public local defaults unless WP_BASE_URL, WP_USERNAME or
 * WP_PASSWORD are already set, then passes any extra arguments to Playwright.
 */
const { spawnSync } = require( 'node:child_process' );
const path = require( 'node:path' );

const env = {
	...process.env,
	WP_BASE_URL: process.env.WP_BASE_URL || 'http://localhost:8888/',
	WP_USERNAME: process.env.WP_USERNAME || 'admin',
	WP_PASSWORD: process.env.WP_PASSWORD || 'password',
};

const result = spawnSync(
	process.execPath,
	[
		require.resolve( '@playwright/test/cli' ),
		'test',
		'--config',
		path.join( __dirname, 'playwright.config.cjs' ),
		...process.argv.slice( 2 ),
	],
	{ env, stdio: 'inherit' }
);

process.exit( result.status ?? 1 );
