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
	 * Enqueue style.css, which holds the theme's global rules.
	 */
	public static function enqueue_styles() {
		wp_enqueue_style( 'qelvo', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
	}
}
