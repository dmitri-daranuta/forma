<?php
/**
 * Fallback template for posts, pages, archives and search results.
 *
 * @package Qelvo
 */

get_header();
?>
<?php
/*
 * Layout classes go on the element that directly wraps the posts' content:
 * the <article> on singular views, so wide and full aligned blocks can break
 * out of it, and <main> on listings, which constrains each post as a whole.
 */
?>
<main id="main" tabindex="-1"<?php echo is_singular() ? '' : ' class="is-layout-constrained has-global-padding"'; ?>>
	<?php if ( is_archive() ) : ?>
		<?php the_archive_title( '<h1 class="qelvo-page-title">', '</h1>' ); ?>
		<?php the_archive_description( '<div class="qelvo-page-description">', '</div>' ); ?>
	<?php elseif ( is_search() ) : ?>
		<h1 class="qelvo-page-title">
			<?php
			printf(
				/* translators: %s: search query. */
				esc_html__( 'Search results for “%s”', 'qelvo' ),
				esc_html( get_search_query( false ) )
			);
			?>
		</h1>
	<?php elseif ( is_home() && ! is_front_page() ) : ?>
		<h1 class="qelvo-page-title"><?php single_post_title(); ?></h1>
	<?php endif; ?>

	<?php if ( have_posts() ) : ?>
		<?php while ( have_posts() ) : ?>
			<?php the_post(); ?>
			<?php get_template_part( 'template-parts/content' ); ?>
		<?php endwhile; ?>
		<?php the_posts_pagination(); ?>
	<?php else : ?>
		<?php get_template_part( 'template-parts/content', 'none' ); ?>
	<?php endif; ?>
</main>
<?php
get_footer();
