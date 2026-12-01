# Forma

A standalone classic WordPress theme that keeps each Gutenberg block in its
own folder. It requires WordPress 6.8+ and PHP 7.4+.

## Start a project

Create a new theme from a tagged release with Composer, replacing `my-theme`
with the folder name you want in `wp-content/themes/`:

```sh
composer create-project dmitri-daranuta/forma my-theme --repository='{"type":"vcs","url":"https://github.com/dmitri-daranuta/forma.git"}'
```

The copy has no link back to Forma. Change `Theme Name` and `Description` in
`style.css`, `name` in `package.json` and `composer.json`, and replace
`screenshot.png` (1200×900). Nothing else
needs renaming: PHP code lives in the `Forma` namespace, blocks use the
`blocks/` namespace, and strings use the `forma` text domain. If you want
project-specific identifiers, change them before any content is saved,
because block names are stored in post content.

The repository does not include `build/`, so build the theme once before
activating it (see below). Until then WordPress loads the theme without its
custom blocks.

## Develop

Use Node 24 (`nvm use`) and run these commands from the theme directory:

```sh
npm ci
npm run build
```

Activate **Forma** under **Appearance → Themes** on a development
site. Insert **Callout** in Gutenberg, enter a message, and preview the page.
The example saves its message as a block attribute and renders it in PHP.
`build/` is generated and ignored by Git. Run `npm ci && npm run build` in
your deployment pipeline, or commit `build/` in the project repository if the
server has no build step. Deploy `build/` with the theme and leave
`node_modules/` out.

## Add a block

Copy `src/blocks/callout/` to `src/blocks/<slug>/`. Change the block name to
`blocks/<slug>`, update its title and attributes, and rename the
block-specific classes in the editor, styles, and renderer. WordPress adds
the wrapper class `wp-block-blocks-<slug>`; name inner elements
`wp-block-blocks-<slug>__<element>`.

| File | Purpose |
| --- | --- |
| `block.json` | Shared block metadata, attributes, and paths to compiled assets. |
| `index.ts` | Registers the editor component and imports styles. |
| `admin.tsx` | Controls and markup shown in Gutenberg. |
| `style.scss` | Styles shared by the frontend and editor canvas. |
| `admin.scss` | Editor-only rules. If this file is omitted, also remove its import and the `editorStyle` field. |
| `render-callback.php` | Optional dynamic markup. Use `get_block_wrapper_attributes()` and escape output. |

Use `npm run dev` for watch mode. The build discovers entries from
`block.json`, copies PHP renderers, and emits the JavaScript, CSS, and script
dependency manifests into `build/blocks/`. It also writes
`build/blocks-manifest.php`, which lists every block's metadata; the theme
registers all blocks from it on `init` with
`wp_register_block_types_from_metadata_collection()`, so adding a block
requires no registration list. For a static block, remove the `render` field
and return markup from `save` using `useBlockProps.save()`. For frontend
JavaScript, add a `front.ts` and set `"viewScript": "file:./front.js"` in the
metadata. Frontend scripts should avoid `@wordpress/*` imports: pass
translated text from PHP instead, as Disclosure Group does.

## Checks

`npm run typecheck`, `npm run lint:js`, and `npm run lint:css` check the
source. `npm run format` applies WordPress JavaScript and JSON formatting.
Types come from the `@wordpress/*` packages themselves; WordPress provides
those packages at runtime, so the build does not bundle them.

PHP follows the WordPress Coding Standards and is checked for PHP 7.4
compatibility. `composer install` adds the tools, then:

```sh
composer lint:php    # report violations
composer format:php  # fix what can be fixed automatically
```

The rules live in `phpcs.xml.dist`; a local `phpcs.xml` overrides them.
`.editorconfig` sets tabs, LF line endings and final newlines for editors.

GitHub Actions (`.github/workflows/ci.yml`) runs the build, typecheck, JS and
CSS lint, `composer validate`, a PHP 7.4 syntax check and PHPCS on every push
to `main`, every `v*` tag and every pull request.

## Translations

Strings use the `forma` text domain. The theme loads PHP translations and the
blocks' JavaScript translations from `languages/`. The Composer scripts use
WP-CLI's i18n command, which needs PHP's `mbstring` extension:

```sh
npm run build          # make-pot reads strings from the compiled JavaScript
composer make-pot      # update languages/forma.pot
composer make-mo       # compile languages/<locale>.po into .mo files
composer make-json     # create the JSON files the block scripts load
```

Translate `forma.pot` into `languages/<locale>.po` (for example `de_DE.po`),
then run `make-mo` and `make-json`. Commit the `.pot`, `.po`, `.mo` and
`.json` files.

## Patterns and frontend behavior

Find **Intro with action** under Patterns in the inserter. WordPress discovers
the pattern file in `patterns/`. It composes the core Group, Heading,
Paragraph, and Buttons blocks so editors can change the copy and link with
the usual block controls.

Insert **Disclosure Group** to start with two core Details blocks. Its
`front.ts` is built as `front.js` and registered through `viewScript`. Its
`render-callback.php` adds the translated button labels to the saved markup
as `data-expand-label` and `data-collapse-label`, so the script loads no
WordPress libraries. On the frontend it adds an expand or collapse button to groups of at least
two Details blocks with no names set. Individual Details controls work on
their own with JavaScript disabled. Named Details keep their native grouping
behavior.

## Gutenberg smoke test

Use a disposable WordPress site with Forma active, an English editor,
and an account that can publish and delete pages. From the theme directory,
after `npm ci` and `npm run build`, install Chromium and run the test:

```sh
PLAYWRIGHT_BROWSERS_PATH=0 npm exec -- playwright install chromium
export WP_BASE_URL=http://localhost:8080/
export WP_USERNAME=admin
read -rsp 'WordPress password: ' WP_PASSWORD
export WP_PASSWORD
PLAYWRIGHT_BROWSERS_PATH=0 npm run test:smoke
```

The test inserts the theme pattern, edits a Callout in the Gutenberg iframe,
reloads the editor, and checks the published page as a visitor. It also
checks that the Disclosure Group works, that the script is absent on a
page without the block, and that individual Details work with JavaScript
disabled. The test deletes the pages it creates.

## Release

Tag a version (for example `git tag v1.1.0 && git push --tags`) so
`composer create-project` can install it. Keep `Version` in `style.css` and
`version` in `package.json` in step with the tag. Wait for CI to pass on
`main`, and run `composer make-pot` if strings changed, before tagging.

## License

Forma is licensed under the GNU General Public License v2 or later. See
`LICENSE`.

## Style ownership

`theme.json` owns the theme's content widths and uses WordPress's spacing
preset for the page inset. Callout inherits typography and text color, and
uses the same spacing preset for its inset. Its leading border and paragraph
spacing belong to the block; its editor-only minimum height keeps an empty
message editable.

The pattern and Disclosure Group use native block markup. Core owns the
Group layout, Details appearance, and button styling. The Disclosure Group
uses the existing `wp-element-button` class for its frontend button and
adds no stylesheet.

`header.php` starts with a "Skip to content" link to `#main`. Its styles live
in `style.css`, which the theme enqueues for global rules: hidden until it
receives keyboard focus, then shown at the top of the page. (WordPress prints
`theme.json` custom CSS only for block themes, so it can't hold these rules.)
