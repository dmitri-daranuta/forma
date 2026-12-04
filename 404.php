<?php
/**
 * Page not found.
 *
 * @package Qelvo
 */

get_header();
?>
<main id="main" tabindex="-1" class="is-layout-constrained has-global-padding">
	<h1 class="qelvo-page-title"><?php esc_html_e( 'Page not found', 'qelvo' ); ?></h1>
	<p><?php esc_html_e( 'The page you are looking for does not exist. Try a search instead.', 'qelvo' ); ?></p>
	<?php get_search_form(); ?>
</main>
<?php
get_footer();
