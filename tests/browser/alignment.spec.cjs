const { expect, test } = require( '@playwright/test' );

// Allowed difference, in pixels, between a measured and an expected width.
const tolerance = 2;

const content = `
<!-- wp:paragraph {"className":"qelvo-align-normal"} -->
<p class="qelvo-align-normal">A paragraph at the content width.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"qelvo-align-wide","backgroundColor":"pale-cyan-blue","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide qelvo-align-wide has-pale-cyan-blue-background-color has-background"><!-- wp:paragraph -->
<p>A group at the wide width.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"align":"full","className":"qelvo-align-full","backgroundColor":"pale-pink","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull qelvo-align-full has-pale-pink-background-color has-background"><!-- wp:paragraph {"className":"qelvo-align-full-text"} -->
<p class="qelvo-align-full-text">A group at the full width.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->
`;

test( 'lays out content, wide and full aligned blocks on the frontend', async ( {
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

	const title = 'Qelvo alignment ' + Date.now();
	const created = await page.request.post( '?rest_route=/wp/v2/pages', {
		headers,
		data: { title, content, status: 'publish' },
	} );
	expect( created.ok() ).toBe( true );
	const pageId = ( await created.json() ).id;

	try {
		const visitor = await browser.newPage( {
			baseURL,
			viewport: { width: 1440, height: 900 },
		} );
		try {
			await visitor.goto( '?page_id=' + pageId );
			await expect(
				visitor.getByRole( 'heading', { name: title, exact: true } )
			).toBeVisible();

			// The article carries .has-global-padding, so its computed padding
			// is the root padding resolved to pixels.
			const { rem, viewportWidth, rootPadding } = await visitor.evaluate(
				( id ) => {
					const root = window.getComputedStyle(
						document.documentElement
					);
					const article = window.getComputedStyle(
						document.getElementById( 'post-' + id )
					);
					return {
						rem: parseFloat( root.fontSize ),
						viewportWidth: document.documentElement.clientWidth,
						rootPadding: parseFloat( article.paddingLeft ),
					};
				},
				pageId
			);

			const normal = await visitor
				.locator( '.qelvo-align-normal' )
				.boundingBox();
			const wide = await visitor
				.locator( '.qelvo-align-wide' )
				.boundingBox();
			const full = await visitor
				.locator( '.qelvo-align-full' )
				.boundingBox();
			const fullText = await visitor
				.locator( '.qelvo-align-full-text' )
				.boundingBox();
			const siteTitle = await visitor
				.locator( '.qelvo-header__inner' )
				.boundingBox();

			// Content width (42rem), centered.
			expect( Math.abs( normal.width - 42 * rem ) ).toBeLessThanOrEqual(
				tolerance
			);
			expect(
				Math.abs( normal.x * 2 + normal.width - viewportWidth )
			).toBeLessThanOrEqual( tolerance );

			// Wide width (72rem), centered.
			expect( Math.abs( wide.width - 72 * rem ) ).toBeLessThanOrEqual(
				tolerance
			);
			expect(
				Math.abs( wide.x * 2 + wide.width - viewportWidth )
			).toBeLessThanOrEqual( tolerance );

			// Full width, edge to edge.
			expect( Math.abs( full.x ) ).toBeLessThanOrEqual( tolerance );
			expect(
				Math.abs( full.width - viewportWidth )
			).toBeLessThanOrEqual( tolerance );

			// Content inside the full group keeps the root padding.
			expect( rootPadding ).toBeGreaterThan( 0 );
			const fullPadding = await visitor
				.locator( '.qelvo-align-full' )
				.evaluate( ( element ) =>
					parseFloat( window.getComputedStyle( element ).paddingLeft )
				);
			expect( Math.abs( fullPadding - rootPadding ) ).toBeLessThanOrEqual(
				tolerance
			);
			expect( fullText.x ).toBeGreaterThanOrEqual(
				rootPadding - tolerance
			);

			// The site title lines up with the content column.
			expect( Math.abs( siteTitle.x - normal.x ) ).toBeLessThanOrEqual(
				tolerance
			);
			expect(
				Math.abs( siteTitle.width - normal.width )
			).toBeLessThanOrEqual( tolerance );

			// Listings still constrain each post to the content width.
			await visitor.goto( '?s=' + encodeURIComponent( title ) );
			const listed = await visitor
				.locator( '#post-' + pageId )
				.boundingBox();
			expect( Math.abs( listed.width - 42 * rem ) ).toBeLessThanOrEqual(
				tolerance
			);
			expect(
				Math.abs( listed.x * 2 + listed.width - viewportWidth )
			).toBeLessThanOrEqual( tolerance );
		} finally {
			await visitor.close();
		}
	} finally {
		await page.request.delete(
			'?rest_route=/wp/v2/pages/' + pageId + '&force=true',
			{ headers }
		);
	}
} );
