<?php
/**
 * Site header: document head and opening body markup.
 *
 * The site name is the page's <h1> only on the front page when it lists the
 * latest posts, the one view without a title of its own. Every other view
 * prints its own <h1> inside <main>.
 *
 * @package Qelvo
 */

$qelvo_title_tag = is_front_page() && is_home() ? 'h1' : 'p';
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php esc_html_e( 'Skip to content', 'qelvo' ); ?></a>
<header class="qelvo-header is-layout-constrained has-global-padding">
	<div class="qelvo-header__inner">
		<<?php echo esc_html( $qelvo_title_tag ); ?> class="qelvo-header__title">
			<?php if ( has_custom_logo() ) : ?>
				<?php the_custom_logo(); ?>
			<?php else : ?>
				<a href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><?php bloginfo( 'name' ); ?></a>
			<?php endif; ?>
		</<?php echo esc_html( $qelvo_title_tag ); ?>>
		<?php if ( has_nav_menu( 'primary' ) ) : ?>
			<nav class="qelvo-nav qelvo-header__nav" aria-label="<?php esc_attr_e( 'Primary menu', 'qelvo' ); ?>">
				<?php
				// One level: submenus need a disclosure toggle, which needs JavaScript.
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'container'      => false,
						'menu_class'     => 'qelvo-nav__list',
						'depth'          => 1,
						'fallback_cb'    => false,
					)
				);
				?>
			</nav>
		<?php endif; ?>
	</div>
</header>
