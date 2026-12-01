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

function register_blocks() {
	$build = dirname( __DIR__ ) . '/build/blocks';

	if ( ! is_dir( $build ) ) {
		return;
	}

	$files = new RecursiveIteratorIterator(
		new RecursiveDirectoryIterator( $build, FilesystemIterator::SKIP_DOTS )
	);

	foreach ( $files as $file ) {
		if ( 'block.json' === $file->getFilename() && $file->isFile() ) {
			register_block_type( $file->getPathname() );
		}
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_blocks' );
