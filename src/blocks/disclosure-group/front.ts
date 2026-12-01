document
	.querySelectorAll< HTMLElement >( '.wp-block-blocks-disclosure-group' )
	.forEach( ( group ) => {
		// The block's render callback adds translated labels.
		const {
			expandLabel = 'Expand all details',
			collapseLabel = 'Collapse all details',
		} = group.dataset;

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
			button.textContent = allOpen() ? collapseLabel : expandLabel;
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
