<?php
/**
 * Fallback template for posts, pages, and archives.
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
<main id="main"<?php echo is_singular() ? '' : ' class="is-layout-constrained has-global-padding"'; ?>>
	<?php if ( have_posts() ) : ?>
		<?php while ( have_posts() ) : ?>
			<?php the_post(); ?>
			<article id="post-<?php the_ID(); ?>" <?php post_class( is_singular() ? 'is-layout-constrained has-global-padding' : '' ); ?>>
				<?php if ( is_singular() ) : ?>
					<?php the_title( '<h1>', '</h1>' ); ?>
					<?php the_content(); ?>
					<?php wp_link_pages(); ?>
				<?php else : ?>
					<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
					<?php the_excerpt(); ?>
				<?php endif; ?>
			</article>
		<?php endwhile; ?>
		<?php the_posts_pagination(); ?>
	<?php else : ?>
		<p><?php esc_html_e( 'Nothing found.', 'qelvo' ); ?></p>
	<?php endif; ?>
</main>
<?php
get_footer();
