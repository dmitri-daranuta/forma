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
		const title = 'Forma smoke ' + Date.now();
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

		await page.evaluate( async ( postTitle ) => {
			const { blocks, data } = window.wp;
			const patterns = await data
				.resolveSelect( 'core' )
				.getBlockPatterns();
			const pattern = patterns.find(
				( item ) => item.name === 'forma/intro-with-action'
			);
			if ( ! pattern ) {
				throw new Error(
					'The theme pattern is missing from the inserter.'
				);
			}
			data.dispatch( 'core/editor' ).editPost( { title: postTitle } );
			data.dispatch( 'core/block-editor' ).insertBlocks( [
				...blocks.parse( pattern.content ),
				blocks.createBlock( 'blocks/callout' ),
				blocks.createBlock( 'blocks/disclosure-group' ),
			] );
		}, title );

		const callout = canvas.getByLabel( 'Callout message' );
		const details = '.wp-block-blocks-disclosure-group > details';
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
				visitor.locator( '.wp-block-blocks-callout__message' )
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
