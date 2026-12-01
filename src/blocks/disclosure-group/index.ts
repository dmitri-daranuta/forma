import { registerBlockType } from '@wordpress/blocks';
import type { BlockConfiguration } from '@wordpress/blocks';

import { Edit, Save } from './admin';
import metadata from './block.json';

registerBlockType( metadata as BlockConfiguration, {
	edit: Edit,
	save: Save,
} );
