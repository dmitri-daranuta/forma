import { __ } from '@wordpress/i18n';

document
	.querySelectorAll( '.wp-block-blocks-disclosure-group' )
	.forEach( ( group ) => {
		const details = Array.from(
			group.querySelectorAll< HTMLDetailsElement >(
				':scope > details.wp-block-details'
			)
		);

		// Named details can be mutually exclusive, so preserve native behavior.
		if (
			details.length < 2 ||
			details.some( ( detail ) => detail.getAttribute( 'name' ) )
		) {
			return;
		}

		const button = document.createElement( 'button' );
		button.type = 'button';
		button.className = 'wp-element-button';

		const allOpen = () => details.every( ( detail ) => detail.open );
		const updateLabel = () => {
			button.textContent = allOpen()
				? __( 'Collapse all details', 'forma' )
				: __( 'Expand all details', 'forma' );
		};

		button.addEventListener( 'click', () => {
			const open = ! allOpen();
			details.forEach( ( detail ) => {
				detail.open = open;
			} );
			updateLabel();
		} );

		details.forEach( ( detail ) =>
			detail.addEventListener( 'toggle', updateLabel )
		);
		updateLabel();
		group.prepend( button );
	} );
