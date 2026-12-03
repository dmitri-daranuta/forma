<?php
/**
 * Add translated button labels to the saved Disclosure Group markup.
 *
 * The frontend script reads these attributes, so it needs no wp-i18n.
 *
 * @package Qelvo
 */

defined( 'ABSPATH' ) || exit;

$qelvo_markup = new WP_HTML_Tag_Processor( $content );

if ( $qelvo_markup->next_tag() ) {
	$qelvo_markup->set_attribute( 'data-expand-label', __( 'Expand all details', 'qelvo' ) );
	$qelvo_markup->set_attribute( 'data-collapse-label', __( 'Collapse all details', 'qelvo' ) );
}

echo $qelvo_markup->get_updated_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Saved block markup; the processor escapes the added attributes.
