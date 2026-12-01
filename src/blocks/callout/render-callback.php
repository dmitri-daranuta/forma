<?php
/**
 * Render the Callout block.
 *
 * @package Forma
 */

defined( 'ABSPATH' ) || exit;

$forma_message = $attributes['message'] ?? '';

// Check the text, not the markup: an empty RichText can leave tags such as <br>.
if ( '' === trim( wp_strip_all_tags( $forma_message ) ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core escapes the attributes. ?>>
	<p class="wp-block-blocks-callout__message"><?php echo wp_kses_post( $forma_message ); ?></p>
</div>
