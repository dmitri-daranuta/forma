const { expect, test } = require( '@playwright/test' );

const disclosureScript = 'script[src*="/blocks/disclosure-group/front.js"]';

test( 'authors in Gutenberg and loads the disclosure script only where used', async ( {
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

	await page.goto( 'wp-admin/post-new.php?post_type=page' );
	await page.waitForFunction( () =>
		window.wp?.data?.select( 'core/editor' )?.getCurrentPostId?.()
	);
	const postId = await page.evaluate( () =>
		window.wp.data.select( 'core/editor' ).getCurrentPostId()
	);
	const postIds = [ postId ];

	try {
		const title = 'Qelvo smoke ' + Date.now();
		const message = 'Saved from the Gutenberg iframe.';
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		await expect( canvas.locator( 'body' ) ).toBeVisible();
		// Turn the welcome guide off through preferences instead of racing its
		// dialog, which can appear after the canvas on a fresh site or user.
		await page.evaluate( () =>
			window.wp.data
				.dispatch( 'core/preferences' )
				.set( 'core/edit-post', 'welcomeGuide', false )
		);
		await expect(
			page.getByRole( 'dialog', { name: 'Welcome to the block editor' } )
		).toHaveCount( 0 );

		// Read the pattern from the endpoint the inserter uses, outside the
		// editor page: on a fresh site the request also loads the remote
		// pattern directory, which can take long enough on a slow runner for
		// an in-page await to lose its execution context.
		const nonceResponse = await page.request.get(
			'wp-admin/admin-ajax.php?action=rest-nonce'
		);
		expect( nonceResponse.ok() ).toBe( true );
		const patternsResponse = await page.request.get(
			'?rest_route=/wp/v2/block-patterns/patterns',
			{ headers: { 'X-WP-Nonce': await nonceResponse.text() } }
		);
		expect( patternsResponse.ok() ).toBe( true );
		const pattern = ( await patternsResponse.json() ).find(
			( item ) => item.name === 'qelvo/intro-with-action'
		);
		expect(
			pattern,
			'The theme pattern is missing from the inserter.'
		).toBeTruthy();

		await page.evaluate(
			( { postTitle, patternContent } ) => {
				const { blocks, data } = window.wp;
				data.dispatch( 'core/editor' ).editPost( { title: postTitle } );
				data.dispatch( 'core/block-editor' ).insertBlocks( [
					...blocks.parse( patternContent ),
					blocks.createBlock( 'qelvo/callout' ),
					blocks.createBlock( 'qelvo/disclosure-group' ),
				] );
			},
			{ postTitle: title, patternContent: pattern.content }
		);

		const callout = canvas.getByLabel( 'Callout message' );
		const details = '.wp-block-qelvo-disclosure-group > details';
		await expect(
			canvas.getByText( 'Explore the site', { exact: true } )
		).toBeVisible();
		await expect( canvas.locator( details ) ).toHaveCount( 2 );
		await expect(
			canvas.getByRole( 'button', { name: 'Expand all details' } )
		).toHaveCount( 0 );
		await callout.fill( message );
		await page.evaluate( async () => {
			const editor = window.wp.data.dispatch( 'core/editor' );
			editor.editPost( { status: 'publish' } );
			await editor.savePost();
		} );

		await page.goto( 'wp-admin/post.php?post=' + postId + '&action=edit' );
		await expect( callout ).toHaveText( message );
		await expect( canvas.locator( details ) ).toHaveCount( 2 );

		const plainPageId = await page.evaluate( async ( postTitle ) => {
			const post = await window.wp.apiFetch( {
				path: '/wp/v2/pages',
				method: 'POST',
				data: { title: postTitle, status: 'publish' },
			} );
			return post.id;
		}, title + ' plain page' );
		postIds.push( plainPageId );

		const visitor = await browser.newPage( { baseURL } );
		try {
			await visitor.goto( '?page_id=' + postId );
			await expect(
				visitor.getByRole( 'heading', { name: title, exact: true } )
			).toBeVisible();
			await expect(
				visitor.locator( '.wp-block-qelvo-callout__message' )
			).toHaveText( message );
			await expect(
				visitor.getByRole( 'link', { name: 'Visit the homepage' } )
			).toBeVisible();
			await expect( visitor.locator( disclosureScript ) ).toHaveCount(
				1
			);

			const summaries = visitor.locator( details + ' > summary' );
			await expect( summaries ).toHaveCount( 2 );
			const expand = visitor.getByRole( 'button', {
				name: 'Expand all details',
			} );
			const collapse = visitor.getByRole( 'button', {
				name: 'Collapse all details',
			} );
			await expand.click();
			await expect( visitor.locator( details + '[open]' ) ).toHaveCount(
				2
			);
			await summaries.first().click();
			await expect( expand ).toBeVisible();
			await expand.click();
			await collapse.click();
			await expect( visitor.locator( details + '[open]' ) ).toHaveCount(
				0
			);

			await visitor.goto( '?page_id=' + plainPageId );
			await expect(
				visitor.getByRole( 'heading', { name: title + ' plain page' } )
			).toBeVisible();
			await expect( visitor.locator( disclosureScript ) ).toHaveCount(
				0
			);
		} finally {
			await visitor.close();
		}

		const withoutJavaScript = await browser.newPage( {
			baseURL,
			javaScriptEnabled: false,
		} );
		try {
			await withoutJavaScript.goto( '?page_id=' + postId );
			await withoutJavaScript
				.locator( details + ' > summary' )
				.first()
				.click();
			await expect(
				withoutJavaScript.locator( details + '[open]' )
			).toHaveCount( 1 );
			await expect(
				withoutJavaScript.getByRole( 'button', {
					name: 'Expand all details',
				} )
			).toHaveCount( 0 );
		} finally {
			await withoutJavaScript.close();
		}
	} finally {
		await page.evaluate( async ( ids ) => {
			for ( const id of ids ) {
				await window.wp.apiFetch( {
					path: '/wp/v2/pages/' + id + '?force=true',
					method: 'DELETE',
				} );
			}
		}, postIds );
	}
} );
