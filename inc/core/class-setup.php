<?php
/**
 * Theme setup.
 *
 * @package Qelvo
 */

namespace Qelvo\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Loads translations and registers theme supports.
 */
final class Setup {

	/**
	 * Hook the setup into WordPress.
	 */
	public static function register() {
		add_action( 'after_setup_theme', array( self::class, 'setup' ) );
	}

	/**
	 * Load translations and register theme supports.
	 */
	public static function setup() {
		load_theme_textdomain( 'qelvo', get_template_directory() . '/languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'responsive-embeds' );

		// Load the compiled global base styles into the block editor canvas.
		add_theme_support( 'editor-styles' );
		add_editor_style( 'build/styles/editor.css' );
	}
}
