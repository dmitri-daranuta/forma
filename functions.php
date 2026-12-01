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
