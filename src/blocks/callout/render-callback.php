<?php
/**
 * Render the Callout block.
 *
 * @package Forma
 */

defined( 'ABSPATH' ) || exit;

$message = $attributes['message'] ?? '';

if ( '' === trim( $message ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes(); ?>>
	<p class="wp-block-blocks-callout__message"><?php echo wp_kses_post( $message ); ?></p>
</div>
