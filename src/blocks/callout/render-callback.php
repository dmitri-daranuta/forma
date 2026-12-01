<?php
/**
 * Render the Callout block.
 *
 * @package Forma
 */

defined( 'ABSPATH' ) || exit;

$forma_message = $attributes['message'] ?? '';

if ( '' === trim( $forma_message ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core escapes the attributes. ?>>
	<p class="wp-block-blocks-callout__message"><?php echo wp_kses_post( $forma_message ); ?></p>
</div>
