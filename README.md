# Qelvo

A standalone classic WordPress theme that keeps each Gutenberg block in its
own folder. It requires WordPress 6.8+ and PHP 7.4+.

## Start a project

Create a new theme from a tagged release with Composer, replacing `my-theme`
with the folder name you want in `wp-content/themes/`:

```sh
composer create-project dmitri-daranuta/qelvo my-theme --repository='{"type":"vcs","url":"https://github.com/dmitri-daranuta/qelvo.git"}'
```

The copy has no link back to Qelvo. Change `Theme Name`, `Description`,
`Author` and `Author URI` in `style.css`, `name` in `package.json` and
`composer.json`, `authors` in `composer.json`, and replace
`screenshot.png` (1200×900). Change `Update URI` in `style.css` along with
`Theme Name`, pointing it at your project's repository: it stops WordPress
from offering a wordpress.org theme with the same folder name as an update
that would overwrite yours. Nothing else needs renaming: PHP code lives in the `Qelvo` namespace, blocks use the
`qelvo/` namespace, and strings use the `qelvo` text domain. If you want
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

Activate **Qelvo** under **Appearance → Themes** on a development
site. Insert **Callout** in Gutenberg, enter a message, and preview the page.
The example saves its message as a block attribute and renders it in PHP.
`build/` is generated and ignored by Git. Run `npm ci && npm run build` in
your deployment pipeline, or commit `build/` in the project repository if the
server has no build step. Deploy `build/` with the theme and leave
`node_modules/` out.

## PHP structure

`functions.php` registers an autoloader for the `Qelvo` namespace and calls
each class's `register()` method, which adds its hooks:

| Class | File | Purpose |
| --- | --- | --- |
| `Qelvo\Core\Setup` | `inc/core/class-setup.php` | Translations, theme supports (feed links, post thumbnails, custom logo, HTML5 markup), the `primary` and `footer` menu locations, and the editor stylesheet. |
| `Qelvo\Core\Assets` | `inc/core/class-assets.php` | Enqueues the compiled global stylesheet, `build/styles/main.css`. |
| `Qelvo\Blocks\Registration` | `inc/blocks/class-registration.php` | Registers the compiled blocks. |

The autoloader maps the namespace after `Qelvo\` to a folder under `inc/` and
the class name to a `class-*.php` file, in lower case with underscores turned
into hyphens: `Qelvo\Some_Dir\Some_Class` → `inc/some-dir/class-some-class.php`.
A new class in the right place needs no `require`; add its `register()` call
to `functions.php` if it hooks into WordPress. Composer's autoloader is not
used at runtime, so `vendor/` stays a development dependency.

## Templates

| File | Purpose |
| --- | --- |
| `header.php` | Skip link, site logo or name, and the primary menu. |
| `footer.php` | Footer menu and the © site info line. |
| `index.php` | Every view except 404: singular entries, the blog index, archives and search results. It prints the archive or search heading, then the loop. |
| `template-parts/content.php` | One post: the full entry with its thumbnail and comments on singular views, a summary (thumbnail, title link, date, excerpt) in listings. |
| `template-parts/content-none.php` | The "nothing found" message, with a search form on search results. |
| `404.php` | Page not found, with a search form. |
| `comments.php` | Comment list, pagination and form, loaded by `comments_template()`. |

Archives, search and singular views differ from each other only in their
heading and in how one post is shown, so `index.php` and the template parts
cover them without `archive.php`, `search.php` or `singular.php`. Add one of
those when a view needs markup of its own, and reuse the template parts in it.

Menus print one level of links. Submenus need a disclosure toggle, which
needs JavaScript the theme doesn't ship yet. A menu location with no menu
assigned prints no `<nav>` element.

**Headings:** every page has exactly one `<h1>`. Singular views use the post
or page title, archives the archive title, search results the search heading,
the 404 page "Page not found", and a separate posts page its page title. The
front page that lists the latest posts has no title of its own, so only there
the site name in the header is the `<h1>`; everywhere else it is a `<p>`.
Post titles in listings are `<h2>`, as are the comments headings.

## Styles

Global styles are written in SCSS under `src/styles/` and built with the
blocks by `npm run build` and `npm run dev`:

```text
src/styles/
├── abstracts/        # variables, mixins, functions: outputs NO CSS
│   ├── _breakpoints.scss
│   └── _mixins.scss
├── base/             # HTML element styles
│   ├── _media.scss
│   └── _typography.scss
├── components/       # parts rendered by PHP templates
│   ├── _footer.scss
│   ├── _header.scss
│   ├── _nav.scss
│   ├── _root-padding.scss
│   ├── _screen-reader-text.scss
│   └── _skip-link.scss
├── main.scss         # frontend entry → build/styles/main.css
└── editor.scss       # editor entry → build/styles/editor.css
```

`Qelvo\Core\Assets` enqueues `build/styles/main.css` (and `main-rtl.css` for
right-to-left languages) on the frontend. `Qelvo\Core\Setup` loads
`build/styles/editor.css` into the editor canvas with `add_editor_style()`,
so the editor gets the same base styles. `editor.scss` uses `base/` only,
because PHP-rendered components don't appear in the editor. `webpack.config.js`
adds both entries to the default `@wordpress/scripts` config and removes the
empty `.js` files webpack would otherwise emit for them.

| What | Where |
| --- | --- |
| Design tokens: colors, fonts, sizes, spacing | `theme.json`, used in SCSS as `var(--wp--preset--…)` |
| Breakpoints, mixins | `src/styles/abstracts/`. SCSS variables are fine here: `theme.json` has no breakpoints and `var()` doesn't work in media queries. |
| HTML element styles | `src/styles/base/` |
| PHP-rendered parts (header, footer, nav) | `src/styles/components/` |
| Anything that belongs to one block | `src/blocks/<slug>/style.scss`, never the global files |
| Editor-only rules | The block's `admin.scss`, or `src/styles/editor.scss` for global ones |

PHP-rendered components use BEM class names with a `qelvo-` prefix, such as
`.qelvo-header`, `.qelvo-header__nav` and `.qelvo-footer__info`; never
generic names like `.header` or `.menu`. Both menus share `.qelvo-nav` and
`.qelvo-nav__list`. `_screen-reader-text.scss` styles core's
`.screen-reader-text` class, which the search form, pagination and comments
use for labels meant only for screen readers.

Files in `abstracts/` must never output CSS, because every file that uses them
would get its own copy. Blocks can use them, for example in
`src/blocks/callout/style.scss`:

```scss
@use "../../styles/abstracts/breakpoints" as *;

.wp-block-qelvo-callout {
	@include from(lg) {
		padding-inline-start: var(--wp--preset--spacing--50);
	}
}
```

Add a new partial to the matching folder and `@use` it from `main.scss`
(and from `editor.scss` if it is a base style). `npm run lint:css` checks
every `.scss` file under `src/`.

## Design tokens

`theme.json` defines the theme's own presets and turns off core's default
palette, gradients, duotone filters, font sizes and spacing sizes, so the
editor offers only these. Global SCSS and block styles use the presets
through their CSS variables; `theme.json` styles use the `var:preset|…` form.

| Preset | Slugs | CSS variable example | Used in |
| --- | --- | --- | --- |
| Color | `base`, `surface`, `contrast`, `muted`, `accent`, `accent-contrast` | `var(--wp--preset--color--accent)` | Page background and text, links, buttons, captions, the skip link |
| Font family | `system-sans`, `monospace` | `var(--wp--preset--font-family--system-sans)` | Body and headings; code, Code and Preformatted blocks |
| Font size | `small`, `medium`, `large`, `x-large`, `xx-large` | `var(--wp--preset--font-size--small)` | Body (`medium`), `h1`–`h6`, captions, `<small>`, site title, footer |
| Spacing | `20`, `30`, `40`, `50`, `60`, `70`, `80` | `var(--wp--preset--spacing--40)` | Page inset (`40`), button padding, header, menus, footer, Callout, skip link |

The colors are neutral placeholders. Every text and background pair the
theme uses meets WCAG 2.2 AA: `contrast` on `base` 17.7:1, `muted` on `base`
7.7:1, `accent` on `base` 6.7:1 and `accent-contrast` on `accent` 6.7:1
(`surface` behind any of them stays above 6:1). Links keep their underline,
because `accent` differs from body text by color alone. Links and buttons get
a 2px outline on focus. Custom colors stay enabled so editors can pick a
one-off color; set `settings.color.custom` to `false` to limit them to the
palette.

Spacing uses `spacingSizes` rather than `spacingScale`: a scale can only
multiply or add a fixed step, while explicit sizes allow `clamp()` values,
used here from `50` up so larger gaps shrink on small screens. Font sizes use
fluid typography with explicit minimum and maximum values from `large` up.

**Replacing the tokens:** change the values (`color`, `fontFamily`, `size`)
and names in `theme.json`, but keep the slugs. Saved content and block markup
store presets by slug, for example `has-accent-background-color` or
`var:preset|spacing|50`, so renaming or removing a slug silently drops those
styles from existing posts. Add new slugs for new tokens. After changing a
color, check the contrast pairs above again.

Core's default presets are hidden, not removed: WordPress still prints their
CSS variables and classes, so content saved with a core preset (for example
`has-vivid-red-color`) keeps its color.

**Adding a local font:** put a WOFF2 file in the theme, for example
`assets/fonts/inter-variable.woff2`, and add a family with `fontFace` to
`settings.typography.fontFamilies`:

```json
{
	"slug": "inter",
	"name": "Inter",
	"fontFamily": "Inter, system-ui, sans-serif",
	"fontFace": [
		{
			"fontFamily": "Inter",
			"fontStyle": "normal",
			"fontWeight": "400 700",
			"fontDisplay": "swap",
			"src": [ "file:./assets/fonts/inter-variable.woff2" ]
		}
	]
}
```

Then point `styles.typography.fontFamily` (or a heading's) at
`var:preset|font-family|inter`. WordPress prints the `@font-face` rules in
`<head>` for classic themes too, resolving `file:./` to the theme folder.
Ship only the weights and styles the design uses: one variable file, or a
regular and a bold file. `font-display: swap` shows the fallback font until
the file loads instead of hiding the text.

## Add a block

Copy `src/blocks/callout/` to `src/blocks/<slug>/`. Change the block name to
`qelvo/<slug>`, update its title and attributes, and rename the
block-specific classes in the editor, styles, and renderer. WordPress adds
the wrapper class `wp-block-qelvo-<slug>`; name inner elements
`wp-block-qelvo-<slug>__<element>`.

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

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main`,
every `v*` tag and every pull request. A newer push to a pull request cancels
its older run.

| Job | What it runs |
| --- | --- |
| `assets` | `npm ci`, build, typecheck, JS and CSS lint. |
| `php` | On PHP 7.4, 8.1, 8.3 and 8.4: `composer validate`, `composer install` and `php -l` on every theme PHP file. PHPCS runs once, on 7.4; `PHPCompatibilityWP` with `testVersion 7.4-` already checks every newer version. |
| `e2e` | After `assets` passes: the browser tests (see "Browser tests") on wp-env, once with WordPress 6.8 and PHP 7.4 (the minimum supported) and once with the latest WordPress and PHP 8.4. Traces and screenshots are uploaded as an artifact when a run fails. |

## Translations

Strings use the `qelvo` text domain. The theme loads PHP translations and the
blocks' JavaScript translations from `languages/`. The Composer scripts use
WP-CLI's i18n command, which needs PHP's `mbstring` extension:

```sh
npm run build          # make-pot reads strings from the compiled JavaScript
composer make-pot      # update languages/qelvo.pot
composer make-mo       # compile languages/<locale>.po into .mo files
composer make-json     # create the JSON files the block scripts load
```

Translate `qelvo.pot` into `languages/<locale>.po` (for example `de_DE.po`),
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

## Browser tests

The Playwright tests in `tests/browser/` run against a real WordPress site as
an administrator and as a visitor. They create the pages, posts and menus they
need through the REST API, delete them afterwards, and run one at a time.

### With wp-env

`@wordpress/env` starts WordPress in Docker with Qelvo mapped to
`wp-content/themes/qelvo` and activated (`.wp-env.json`). With Docker running,
from the theme directory:

```sh
npm ci
npm run build
npx playwright install chromium
npm run env:start   # http://localhost:8888, user admin, password password
npm run test:e2e
npm run env:stop
```

`test:e2e` uses wp-env's public local defaults unless `WP_BASE_URL`,
`WP_USERNAME` or `WP_PASSWORD` are set; extra arguments go to Playwright, for
example `npm run test:e2e -- tokens`. `npm run env:clean` resets the
databases. To test other versions, set `WP_ENV_CORE` (a source such as
`https://wordpress.org/wordpress-6.8.13.zip`; empty means the latest release)
and `WP_ENV_PHP_VERSION` (for example `7.4`) before `env:start`, and run
`env:clean` when moving between WordPress versions, because a database from a
newer version asks for an update. Keep personal settings in
`.wp-env.override.json`, which Git ignores.

### Against another site

Use a disposable WordPress site with Qelvo active, an English editor, and an
account that can publish and delete pages:

```sh
PLAYWRIGHT_BROWSERS_PATH=0 npm exec -- playwright install chromium
export WP_BASE_URL=http://localhost:8080/
export WP_USERNAME=admin
read -rsp 'WordPress password: ' WP_PASSWORD
export WP_PASSWORD
PLAYWRIGHT_BROWSERS_PATH=0 npm run test:smoke
```

### What they check

- `gutenberg.spec.cjs` inserts the theme pattern, edits a Callout in the
  Gutenberg iframe, reloads the editor, and checks the published page as a
  visitor. It also checks that the Disclosure Group works, that its script is
  absent on a page without the block, and that individual Details work with
  JavaScript disabled.
- `alignment.spec.cjs` checks the widths and positions of a paragraph, a wide
  Group and a full Group at a 1440px viewport, the site title's alignment with
  the content column, and the post width on a search listing.
- `basics.spec.cjs` assigns a menu to `primary` and checks the labelled header
  `<nav>`, then removes it and checks that no `<nav>` is printed. It also
  checks the 404 view, an empty search, the comment form on a post with
  comments open, and that every page has exactly one `<h1>`, `<main>`, banner
  and content info landmark.
- `tokens.spec.cjs` checks that the page uses the theme's color, spacing and
  font-size presets for the background, text, links and buttons, and that the
  editor offers only the theme's presets.
- `accessibility.spec.cjs` scans the content page (Callout, Disclosure Group
  and the theme pattern), a post with comments open, the blog index on the
  front page, a static front page, a posts page, search results, an empty
  search and a 404 with axe-core (WCAG 2.0, 2.1 and 2.2 A and AA rules) and
  expects no violations; a failure lists each rule, its impact, the elements
  and a help link. It also checks with the keyboard that the first Tab
  focuses a visible skip link and Enter moves focus to `<main>`, that every
  focused link and button shows an outline or shadow, and that the Disclosure
  Group button is reachable with Tab and toggles all details with Enter and
  Space.

## Release

Tag a version (for example `git tag v1.1.0 && git push --tags`) so
`composer create-project` can install it. Keep `Version` in `style.css` and
`version` in `package.json` in step with the tag. Wait for CI to pass on
`main`, and run `composer make-pot` if strings changed, before tagging.

## License

Qelvo is licensed under the GNU General Public License v2 or later. See
`LICENSE`.

## Style ownership

`theme.json` owns the theme's design tokens (see "Design tokens"), its
content and wide widths (42rem and 72rem), and the page inset, which uses the
`40` spacing preset. It turns on
`useRootPaddingAwareAlignments`, so core applies the side inset to elements
with the `has-global-padding` class instead of `body`, and full-width blocks
reach the viewport edges with negative margins while their content keeps the
inset. Core moves the top and bottom inset to `.wp-site-blocks`, a wrapper
only block themes render, so `src/styles/components/_root-padding.scss` puts
it back on `body` using core's `--wp--style--root--padding-*` properties.

The templates put `is-layout-constrained has-global-padding` on the element
that directly wraps the content. On a single post or page that is the
`<article>` around the title, `the_content()` and the page links, so blocks
inside it get the content width, `alignwide` blocks the wide width and
`alignfull` blocks the full viewport width. On listings it is `<main>`, which
constrains each post to the content width. The header uses the same classes,
so the site title lines up with the content column.

Callout inherits typography and text color, and
uses the same spacing preset for its inset. Its leading border and paragraph
spacing belong to the block; its editor-only minimum height keeps an empty
message editable.

The pattern and Disclosure Group use native block markup. Core owns the
Group layout, Details appearance, and button styling. The Disclosure Group
uses the existing `wp-element-button` class for its frontend button and
adds no stylesheet.

`header.php` starts with a "Skip to content" link to `#main`. Its styles live
in `src/styles/components/_skip-link.scss` and reach the frontend through
`build/styles/main.css`: hidden until it receives keyboard focus, then shown
at the top of the page. (WordPress prints `theme.json` custom CSS only for
block themes, so it can't hold these rules.) `style.css` holds only the theme
header and is not enqueued.
