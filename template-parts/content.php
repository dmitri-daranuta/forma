<?php
/**
 * One post: the full entry on singular views, a summary in listings.
 *
 * @package Qelvo
 */

?>
<?php if ( is_singular() ) : ?>
	<article id="post-<?php the_ID(); ?>" <?php post_class( 'qelvo-entry is-layout-constrained has-global-padding' ); ?>>
		<?php the_title( '<h1 class="qelvo-entry__title">', '</h1>' ); ?>
		<?php if ( has_post_thumbnail() ) : ?>
			<?php the_post_thumbnail( 'large', array( 'class' => 'qelvo-entry__thumbnail' ) ); ?>
		<?php endif; ?>
		<?php the_content(); ?>
		<?php wp_link_pages(); ?>
		<?php
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
		?>
	</article>
<?php else : ?>
	<article id="post-<?php the_ID(); ?>" <?php post_class( 'qelvo-entry' ); ?>>
		<?php if ( has_post_thumbnail() ) : ?>
			<?php the_post_thumbnail( 'medium', array( 'class' => 'qelvo-entry__thumbnail' ) ); ?>
		<?php endif; ?>
		<h2 class="qelvo-entry__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
		<p class="qelvo-entry__meta">
			<time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
		</p>
		<?php the_excerpt(); ?>
	</article>
<?php endif; ?>
