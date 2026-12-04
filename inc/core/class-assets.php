<?php
/**
 * Global frontend assets.
 *
 * @package Qelvo
 */

namespace Qelvo\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Enqueues the theme's global styles and scripts.
 */
final class Assets {

	/**
	 * Hook the enqueues into WordPress.
	 */
	public static function register() {
		add_action( 'wp_enqueue_scripts', array( self::class, 'enqueue_styles' ) );
	}

	/**
	 * Enqueue build/styles/main.css, compiled from src/styles/main.scss.
	 *
	 * The theme's style.css holds only its header and is not enqueued. Before the
	 * first `npm run build` there is no asset file, so nothing is enqueued.
	 */
	public static function enqueue_styles() {
		$asset_file = get_template_directory() . '/build/styles/main.asset.php';

		if ( ! is_readable( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_style(
			'qelvo',
			get_template_directory_uri() . '/build/styles/main.css',
			array(),
			isset( $asset['version'] ) ? $asset['version'] : wp_get_theme()->get( 'Version' )
		);
		wp_style_add_data( 'qelvo', 'rtl', 'replace' );
	}
}
