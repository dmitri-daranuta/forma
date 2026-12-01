import { registerBlockType } from '@wordpress/blocks';
import type { BlockConfiguration } from '@wordpress/blocks';

import Edit from './admin';
import type { CalloutAttributes } from './admin';
import metadata from './block.json';
import './style.scss';
import './admin.scss';

registerBlockType( metadata as BlockConfiguration< CalloutAttributes >, {
	edit: Edit,
	save: () => null,
} );
