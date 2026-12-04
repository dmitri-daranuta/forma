<?php
/**
 * Comments list and form, loaded by comments_template().
 *
 * @package Qelvo
 */

if ( post_password_required() ) {
	return;
}

$qelvo_comment_count = (int) get_comments_number();
?>
<section id="comments" class="qelvo-comments">
	<?php if ( have_comments() ) : ?>
		<h2 class="qelvo-comments__title">
			<?php
			printf(
				/* translators: %s: number of comments. */
				esc_html( _n( '%s comment', '%s comments', $qelvo_comment_count, 'qelvo' ) ),
				esc_html( number_format_i18n( $qelvo_comment_count ) )
			);
			?>
		</h2>
		<ol class="qelvo-comments__list">
			<?php
			wp_list_comments(
				array(
					'style'       => 'ol',
					'format'      => 'html5',
					'short_ping'  => true,
					'avatar_size' => 48,
				)
			);
			?>
		</ol>
		<?php the_comments_pagination(); ?>
	<?php endif; ?>

	<?php if ( ! comments_open() && $qelvo_comment_count ) : ?>
		<p class="qelvo-comments__closed"><?php esc_html_e( 'Comments are closed.', 'qelvo' ); ?></p>
	<?php endif; ?>

	<?php
	comment_form(
		array(
			'title_reply_before' => '<h2 id="reply-title" class="comment-reply-title">',
			'title_reply_after'  => '</h2>',
		)
	);
	?>
</section>
