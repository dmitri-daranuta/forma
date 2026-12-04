<?php
/**
 * Theme setup.
 *
 * @package Qelvo
 */

namespace Qelvo\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Loads translations, registers theme supports and menu locations.
 */
final class Setup {

	/**
	 * Hook the setup into WordPress.
	 */
	public static function register() {
		add_action( 'after_setup_theme', array( self::class, 'setup' ) );
	}

	/**
	 * Load translations, register theme supports and menu locations.
	 */
	public static function setup() {
		load_theme_textdomain( 'qelvo', get_template_directory() . '/languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'automatic-feed-links' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support(
			'custom-logo',
			array(
				'height'      => 96,
				'width'       => 320,
				'flex-height' => true,
				'flex-width'  => true,
			)
		);
		add_theme_support(
			'html5',
			array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' )
		);

		register_nav_menus(
			array(
				'primary' => __( 'Primary menu', 'qelvo' ),
				'footer'  => __( 'Footer menu', 'qelvo' ),
			)
		);

		// Load the compiled global base styles into the block editor canvas.
		add_theme_support( 'editor-styles' );
		add_editor_style( 'build/styles/editor.css' );
	}
}
