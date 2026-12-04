<?php
/**
 * Message for a listing with no posts.
 *
 * @package Qelvo
 */

?>
<div class="qelvo-none">
	<?php if ( is_search() ) : ?>
		<p><?php esc_html_e( 'Nothing matched your search. Try different words.', 'qelvo' ); ?></p>
		<?php get_search_form(); ?>
	<?php else : ?>
		<p><?php esc_html_e( 'Nothing found.', 'qelvo' ); ?></p>
	<?php endif; ?>
</div>
