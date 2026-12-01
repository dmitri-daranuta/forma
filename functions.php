<?php
/**
 * Theme setup.
 *
 * @package Forma
 */

namespace Forma;

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/inc/blocks.php';

/**
 * Load translations and register theme supports.
 */
function setup() {
	load_theme_textdomain( 'forma', get_template_directory() . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'responsive-embeds' );
}
add_action( 'after_setup_theme', __NAMESPACE__ . '\\setup' );

/**
 * Enqueue style.css, which holds the theme's global rules.
 */
function enqueue_styles() {
	wp_enqueue_style( 'forma', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
}
add_action( 'wp_enqueue_scripts', __NAMESPACE__ . '\\enqueue_styles' );
