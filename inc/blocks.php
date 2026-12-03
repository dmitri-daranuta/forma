<?php
/**
 * Register blocks from the compiled build tree.
 *
 * @package Qelvo
 */

namespace Qelvo;

defined( 'ABSPATH' ) || exit;

/**
 * Register every compiled block listed in build/blocks-manifest.php.
 *
 * `npm run build` writes the manifest, so WordPress reads one cached PHP file
 * instead of scanning folders and parsing each block.json on every request.
 */
function register_blocks() {
	$build    = dirname( __DIR__ ) . '/build';
	$manifest = $build . '/blocks-manifest.php';

	if ( ! is_readable( $manifest ) ) {
		return;
	}

	wp_register_block_types_from_metadata_collection( $build . '/blocks', $manifest );

	$registry = \WP_Block_Type_Registry::get_instance();

	foreach ( require $manifest as $metadata ) {
		$block_type = $registry->get_registered( $metadata['name'] );

		if ( $block_type ) {
			set_script_translations( $block_type );
		}
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_blocks' );

/**
 * Point a block's scripts at the theme's languages folder.
 *
 * WordPress registers block.json script translations from WP_LANG_DIR
 * only, so JSON files generated into languages/ need an explicit path.
 * Scripts that do not use wp-i18n are skipped, because registering
 * translations would add wp-i18n as a dependency.
 *
 * @param \WP_Block_Type $block_type Registered block type.
 */
function set_script_translations( $block_type ) {
	$handles = array_merge( $block_type->editor_script_handles, $block_type->view_script_handles );

	foreach ( $handles as $handle ) {
		$script = wp_scripts()->query( $handle );

		if ( ! $script || ! in_array( 'wp-i18n', $script->deps, true ) ) {
			continue;
		}

		wp_set_script_translations( $handle, 'qelvo', get_template_directory() . '/languages' );
	}
}
