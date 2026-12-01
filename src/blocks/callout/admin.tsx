import { RichText, useBlockProps } from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

export type CalloutAttributes = {
	message: string;
};

export default function Edit( {
	attributes: { message },
	setAttributes,
}: BlockEditProps< CalloutAttributes > ) {
	const blockProps = useBlockProps();

	return (
		<div { ...blockProps }>
			<RichText
				tagName="p"
				className="wp-block-blocks-callout__message"
				aria-label={ __( 'Callout message', 'forma' ) }
				placeholder={ __( 'Write a callout…', 'forma' ) }
				value={ message }
				onChange={ ( value ) => setAttributes( { message: value } ) }
			/>
		</div>
	);
}
