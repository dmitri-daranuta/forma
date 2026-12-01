<?php
/**
 * Register blocks from the compiled build tree.
 *
 * @package Forma
 */

namespace Forma;

use FilesystemIterator;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;

defined( 'ABSPATH' ) || exit;

/**
 * Register every compiled block found under build/blocks.
 */
function register_blocks() {
	$build = dirname( __DIR__ ) . '/build/blocks';

	if ( ! is_dir( $build ) ) {
		return;
	}

	$files = new RecursiveIteratorIterator(
		new RecursiveDirectoryIterator( $build, FilesystemIterator::SKIP_DOTS )
	);

	foreach ( $files as $file ) {
		if ( 'block.json' !== $file->getFilename() || ! $file->isFile() ) {
			continue;
		}

		$block_type = register_block_type( $file->getPathname() );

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
 *
 * @param \WP_Block_Type $block_type Registered block type.
 */
function set_script_translations( $block_type ) {
	$handles = array_merge( $block_type->editor_script_handles, $block_type->view_script_handles );

	foreach ( $handles as $handle ) {
		wp_set_script_translations( $handle, 'forma', get_template_directory() . '/languages' );
	}
}
