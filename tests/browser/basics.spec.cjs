const { expect, test } = require( '@playwright/test' );

/**
 * Check the landmarks and heading every theme view must have exactly once.
 *
 * @param {import('@playwright/test').Page} page Page to check.
 */
async function expectPageStructure( page ) {
	await expect( page.locator( 'h1' ) ).toHaveCount( 1 );
	await expect( page.getByRole( 'main' ) ).toHaveCount( 1 );
	await expect( page.getByRole( 'banner' ) ).toHaveCount( 1 );
	await expect( page.getByRole( 'contentinfo' ) ).toHaveCount( 1 );
}

test( 'renders menus, the 404 and search views, and comments', async ( {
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
	const rest = async ( method, route, data ) => {
		const response = await page.request.fetch( '?rest_route=' + route, {
			method,
			headers,
			data,
		} );
		expect( response.ok(), method + ' ' + route ).toBe( true );
		return response.json();
	};

	const stamp = Date.now();
	const linkText = 'Qelvo menu link ' + stamp;
	let menuId;
	let postId;

	try {
		const menu = await rest( 'POST', '/wp/v2/menus', {
			name: 'Qelvo test menu ' + stamp,
			locations: [ 'primary' ],
		} );
		menuId = menu.id;
		await rest( 'POST', '/wp/v2/menu-items', {
			title: linkText,
			url: new URL( '?qelvo-menu-test', baseURL ).href,
			menus: menuId,
			status: 'publish',
		} );

		const post = await rest( 'POST', '/wp/v2/posts', {
			title: 'Qelvo comments ' + stamp,
			content:
				'<!-- wp:paragraph --><p>Comments are open.</p><!-- /wp:paragraph -->',
			status: 'publish',
			comment_status: 'open',
		} );
		postId = post.id;

		const visitor = await browser.newPage( { baseURL } );
		try {
			// Header menu with its accessible name.
			await visitor.goto( '' );
			const primary = visitor.getByRole( 'navigation', {
				name: 'Primary menu',
			} );
			await expect( primary ).toHaveCount( 1 );
			await expect(
				primary.getByRole( 'link', { name: linkText } )
			).toBeVisible();
			await expectPageStructure( visitor );

			// Unassigned menus print no <nav>.
			await rest( 'DELETE', '/wp/v2/menus/' + menuId + '&force=true' );
			menuId = undefined;
			await visitor.reload();
			await expect( visitor.locator( '.qelvo-header nav' ) ).toHaveCount(
				0
			);
			await expect(
				visitor.getByRole( 'navigation', { name: 'Primary menu' } )
			).toHaveCount( 0 );
			await expectPageStructure( visitor );

			// 404. A query for a missing post reaches WordPress with plain and
			// pretty permalinks alike; an unknown path may be answered by the
			// web server itself when permalinks are plain.
			const missing = await visitor.goto( '?p=' + ( postId + 100000 ) );
			expect( missing.status() ).toBe( 404 );
			await expect(
				visitor.getByRole( 'heading', {
					level: 1,
					name: 'Page not found',
				} )
			).toBeVisible();
			await expect(
				visitor.getByRole( 'main' ).getByRole( 'search' )
			).toBeVisible();
			await expectPageStructure( visitor );

			// Search with no results.
			const term = 'qelvonothing' + stamp;
			await visitor.goto( '?s=' + term );
			await expect(
				visitor.getByRole( 'heading', { level: 1 } )
			).toContainText( term );
			await expect(
				visitor.getByText( 'Nothing matched your search.' )
			).toBeVisible();
			await expect(
				visitor.getByRole( 'main' ).getByRole( 'search' )
			).toBeVisible();
			await expectPageStructure( visitor );

			// Single post with comments open.
			await visitor.goto( '?p=' + postId );
			await expect(
				visitor.getByRole( 'heading', {
					level: 1,
					name: post.title.raw,
				} )
			).toBeVisible();
			await expect( visitor.locator( '#commentform' ) ).toBeVisible();
			await expect(
				visitor.getByRole( 'textbox', { name: 'Comment' } )
			).toBeVisible();
			await expectPageStructure( visitor );

			// Category archive.
			const [ category ] = post.categories;
			await visitor.goto( '?cat=' + category );
			await expect(
				visitor.getByRole( 'heading', { level: 1 } )
			).toContainText( 'Category' );
			await expectPageStructure( visitor );
		} finally {
			await visitor.close();
		}
	} finally {
		if ( menuId ) {
			await rest( 'DELETE', '/wp/v2/menus/' + menuId + '&force=true' );
		}
		if ( postId ) {
			await rest( 'DELETE', '/wp/v2/posts/' + postId + '&force=true' );
		}
	}
} );
