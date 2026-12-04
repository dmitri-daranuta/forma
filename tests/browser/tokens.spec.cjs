const { expect, test } = require( '@playwright/test' );

const content = `
<!-- wp:paragraph -->
<p>A paragraph with <a href="#qelvo-token-link" class="qelvo-token-link">a link</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"className":"qelvo-token-button"} -->
<div class="wp-block-button qelvo-token-button"><a class="wp-block-button__link wp-element-button" href="#qelvo-token-button">A button</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->
`;

test( 'uses the theme design tokens instead of core defaults', async ( {
	baseURL,
	browser,
	page,
} ) => {
	const { WP_USERNAME, WP_PASSWORD } = process.env;
	if ( ! baseURL || ! WP_USERNAME || ! WP_PASSWORD ) {
		throw new Error( 'Set WP_BASE_URL, WP_USERNAME and WP_PASSWORD.' );
	}

	await page.goto( 'wp-login.php' );
	await page.locator( '#user_login' ).fill( WP_USERNAME );
	await page.locator( '#user_pass' ).fill( WP_PASSWORD );
	await page.locator( '#wp-submit' ).click();
	await page.waitForURL( '**/wp-admin/**' );

	// The request context shares the login cookies; REST also needs a nonce.
	const nonceResponse = await page.request.get(
		'wp-admin/admin-ajax.php?action=rest-nonce'
	);
	expect( nonceResponse.ok() ).toBe( true );
	const headers = { 'X-WP-Nonce': await nonceResponse.text() };

	const title = 'Qelvo tokens ' + Date.now();
	const created = await page.request.post( '?rest_route=/wp/v2/pages', {
		headers,
		data: { title, content, status: 'publish' },
	} );
	expect( created.ok() ).toBe( true );
	const pageId = ( await created.json() ).id;

	try {
		const visitor = await browser.newPage( { baseURL } );
		try {
			await visitor.goto( '?page_id=' + pageId );
			await expect(
				visitor.getByRole( 'heading', { name: title, exact: true } )
			).toBeVisible();

			const tokens = await visitor.evaluate( () => {
				const body = window.getComputedStyle( document.body );
				const variable = ( name ) =>
					body.getPropertyValue( name ).trim();

				// Resolve a color preset to the browser's rgb() notation.
				const probe = document.createElement( 'span' );
				document.body.append( probe );
				const resolve = ( slug ) => {
					probe.style.color = `var(--wp--preset--color--${ slug })`;
					return window.getComputedStyle( probe ).color;
				};
				const colors = {
					base: resolve( 'base' ),
					contrast: resolve( 'contrast' ),
					accent: resolve( 'accent' ),
					accentContrast: resolve( 'accent-contrast' ),
				};
				probe.remove();

				const link = window.getComputedStyle(
					document.querySelector( '.qelvo-token-link' )
				);
				const button = window.getComputedStyle(
					document.querySelector(
						'.qelvo-token-button .wp-element-button'
					)
				);

				return {
					variables: {
						base: variable( '--wp--preset--color--base' ),
						contrast: variable( '--wp--preset--color--contrast' ),
						accent: variable( '--wp--preset--color--accent' ),
						spacing: variable( '--wp--preset--spacing--40' ),
						small: variable( '--wp--preset--font-size--small' ),
					},
					colors,
					body: {
						background: body.backgroundColor,
						color: body.color,
					},
					link: link.color,
					button: {
						background: button.backgroundColor,
						color: button.color,
					},
				};
			} );

			// Theme presets exist.
			expect( tokens.variables.base ).not.toBe( '' );
			expect( tokens.variables.contrast ).not.toBe( '' );
			expect( tokens.variables.accent ).not.toBe( '' );
			expect( tokens.variables.spacing ).not.toBe( '' );
			expect( tokens.variables.small ).not.toBe( '' );

			// Global and element styles use the presets.
			expect( tokens.body.background ).toBe( tokens.colors.base );
			expect( tokens.body.color ).toBe( tokens.colors.contrast );
			expect( tokens.link ).toBe( tokens.colors.accent );
			expect( tokens.button.background ).toBe( tokens.colors.accent );
			expect( tokens.button.color ).toBe( tokens.colors.accentContrast );
		} finally {
			await visitor.close();
		}

		/*
		 * The default* flags hide core's presets from the editor. Core still
		 * prints their CSS variables and classes on purpose, so content saved
		 * with a core preset keeps its styles; the check is the editor UI.
		 */
		await page.goto( 'wp-admin/post.php?post=' + pageId + '&action=edit' );
		await page.waitForFunction(
			() =>
				window.wp?.data?.select( 'core/block-editor' )?.getSettings()
					?.__experimentalFeatures
		);
		const editor = await page.evaluate( () => {
			const settings = window.wp.data
				.select( 'core/block-editor' )
				.getSettings();
			const features = settings.__experimentalFeatures;
			const slugs = ( presets ) =>
				( presets || [] ).map( ( preset ) => preset.slug );
			return {
				colors: slugs( settings.colors ),
				fontSizes: slugs( settings.fontSizes ),
				flags: [
					features.color.defaultPalette,
					features.color.defaultGradients,
					features.color.defaultDuotone,
					features.typography.defaultFontSizes,
					features.spacing.defaultSpacingSizes,
				],
			};
		} );
		expect( editor.colors ).toEqual( [
			'base',
			'surface',
			'contrast',
			'muted',
			'accent',
			'accent-contrast',
		] );
		expect( editor.fontSizes ).toEqual( [
			'small',
			'medium',
			'large',
			'x-large',
			'xx-large',
		] );
		expect( editor.flags ).toEqual( [ false, false, false, false, false ] );
	} finally {
		await page.request.delete(
			'?rest_route=/wp/v2/pages/' + pageId + '&force=true',
			{ headers }
		);
	}
} );
