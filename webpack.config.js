/**
 * Extends the @wordpress/scripts webpack config with the global SCSS entries.
 */
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const RemoveEmptyScriptsPlugin = require( 'webpack-remove-empty-scripts' );

/**
 * Add the global style entries to a script config, keeping its own entries.
 *
 * @param {Object} config Webpack config from @wordpress/scripts.
 * @return {Object} Extended config.
 */
function withGlobalStyles( config ) {
	return {
		...config,
		entry: async () => {
			const entries =
				typeof config.entry === 'function'
					? await config.entry()
					: config.entry;

			return {
				...entries,
				'styles/main': './src/styles/main.scss',
				'styles/editor': './src/styles/editor.scss',
			};
		},
		plugins: [
			...config.plugins,
			// Drop the empty .js files webpack emits for SCSS-only entries.
			new RemoveEmptyScriptsPlugin( {
				stage: RemoveEmptyScriptsPlugin.STAGE_AFTER_PROCESS_PLUGINS,
			} ),
		],
	};
}

// The config is an array only with the experimental modules flag; then the
// first item is the script config and the module config stays as it is.
module.exports = Array.isArray( defaultConfig )
	? [ withGlobalStyles( defaultConfig[ 0 ] ), ...defaultConfig.slice( 1 ) ]
	: withGlobalStyles( defaultConfig );
