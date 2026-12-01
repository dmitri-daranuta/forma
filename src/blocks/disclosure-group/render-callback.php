<?php
/**
 * Add translated button labels to the saved Disclosure Group markup.
 *
 * The frontend script reads these attributes, so it needs no wp-i18n.
 *
 * @package Forma
 */

defined( 'ABSPATH' ) || exit;

$forma_markup = new WP_HTML_Tag_Processor( $content );

if ( $forma_markup->next_tag() ) {
	$forma_markup->set_attribute( 'data-expand-label', __( 'Expand all details', 'forma' ) );
	$forma_markup->set_attribute( 'data-collapse-label', __( 'Collapse all details', 'forma' ) );
}

echo $forma_markup->get_updated_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Saved block markup; the processor escapes the added attributes.
