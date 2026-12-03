<?php
/**
 * Render the Callout block.
 *
 * @package Qelvo
 */

defined( 'ABSPATH' ) || exit;

$qelvo_message = $attributes['message'] ?? '';

// Check the text, not the markup: an empty RichText can leave tags such as <br>.
if ( '' === trim( wp_strip_all_tags( $qelvo_message ) ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core escapes the attributes. ?>>
	<p class="wp-block-qelvo-callout__message"><?php echo wp_kses_post( $qelvo_message ); ?></p>
</div>
