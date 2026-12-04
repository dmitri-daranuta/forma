<?php
/**
 * Site footer: footer landmark and closing body markup.
 *
 * @package Qelvo
 */

?>
<footer class="qelvo-footer is-layout-constrained has-global-padding">
	<div class="qelvo-footer__inner">
		<?php if ( has_nav_menu( 'footer' ) ) : ?>
			<nav class="qelvo-nav qelvo-footer__nav" aria-label="<?php esc_attr_e( 'Footer menu', 'qelvo' ); ?>">
				<?php
				wp_nav_menu(
					array(
						'theme_location' => 'footer',
						'container'      => false,
						'menu_class'     => 'qelvo-nav__list',
						'depth'          => 1,
						'fallback_cb'    => false,
					)
				);
				?>
			</nav>
		<?php endif; ?>
		<p class="qelvo-footer__info">
			<?php
			echo esc_html(
				sprintf(
					/* translators: 1: current year, 2: site name. */
					__( '© %1$s %2$s', 'qelvo' ),
					wp_date( 'Y' ),
					get_bloginfo( 'name' )
				)
			);
			?>
		</p>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
