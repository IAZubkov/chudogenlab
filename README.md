# Chudogen Lab

Chudogen Lab is a static website for an original animated comedy project. It presents the project universe, character profiles, short-form videos, audience and media-kit information, merchandise previews, and contact options.

## Project structure

The site is served directly from the repository root. There is no bundler or framework build step.

| Path | Responsibility |
| --- | --- |
| `index.html` | Living Universe home page and latest/trending Shorts carousel |
| `shorts.html` | Video catalog, filters, favorites controls, and on-demand player |
| `characters.html` | Character gallery and profile dialogs |
| `about.html` | Project overview and introductory video |
| `shop.html` | Merchandise preview; purchases are not enabled |
| `work-with-us.html` | Brand partnership information, audience statistics, and media kit |
| `contact.html` | Contact details and email-based forms |
| `support.html` | Favorites page (the heart icon in the shared header) |
| `cast.html` | Compatibility redirect to `characters.html` |
| `css/` | Shared styles and page-specific layouts |
| `css/living-universe/` | Living Universe header, home, responsive, and decorative layers |
| `scripts/` | Page behavior, catalog handling, project data, and utilities |
| `scripts/living-universe/` | Shared language, motion, account UI, and Living Universe effects |
| `data/shorts.json` | Source catalog for published Shorts |
| `data/shorts-preview.js` | Local-file preview of the Shorts catalog, synchronized by the CLI |
| `images/`, `videos/`, `fonts/` | Site media and font assets |
| `assets/media-kit/` | Downloadable media-kit PDF |

### Runtime architecture

- Pages use semantic HTML, separate CSS files, and browser-native JavaScript; there are no client-side framework dependencies.
- Shared header behavior is provided by `scripts/living-universe/home.js`. `scripts/living-universe/i18n.js` owns language selection, translations, locale formatting, and RTL document direction. `scripts/living-universe/motion.js` controls decorative motion preferences.
- Shorts are read from `data/shorts.json` over HTTP. The `file://` preview path loads `data/shorts-preview.js`, because browsers block `fetch()` of local JSON files in that context.
- `scripts/project-stats.js` is the shared source for project and audience statistics. Media-kit paths and rendering are handled by `scripts/media-kit.js`.
- Character profile content is maintained in `scripts/characters.js`; translations are maintained in the localization data.
- The home page's environment, transport, globe, and carousel effects are separate modules so they can be maintained independently.

## Features

- Ten language options: English, Russian, Hindi, Simplified Chinese, Arabic, German, French, Spanish (Spain), Portuguese (Brazil), and Spanish (Mexico).
- Responsive layouts for desktop, tablet, and mobile viewports.
- Motion ON/OFF preference shared between pages and compatible with reduced-motion preferences.
- Shorts catalog with filtering, favorite controls, a video dialog, lazy-loaded covers, and videos loaded only when opened.
- Browser-local favorites stored in `localStorage`.
- Character profile dialogs with previous/next navigation.
- Media-kit viewing and download links.

## Development

### Requirements

- A modern browser.
- Node.js for the optional Shorts catalog command.
- A local HTTP server for normal site testing. Opening HTML directly with `file://` only supports the limited Shorts preview fallback.

### Run locally

From the repository root, start a static server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. WebStorm's built-in preview server can also serve the project.

### Add a Short

Run:

```sh
npm run add-short
```

The command prompts for the title, video path or URL, cover path or URL, publication date, view count, and Popular flag. It assigns an ID, checks for an existing video entry, and adds the record to `data/shorts.json`. The local preview file can be synchronized with:

```sh
node scripts/add-short.js --sync-preview
```

Provide real media paths and project data; the command does not create video or cover assets.

## Localization and content

The language selector is populated from the central language configuration in `scripts/living-universe/i18n.js`. Store translations against stable English source keys; do not translate brand names, account handles, URLs, or email addresses. Media-kit PDF content is maintained separately and remains in English. Project statistics are centralized in `scripts/project-stats.js` and should be updated only from a confirmed source.

## Resource and performance practices

- Prefer the supplied WebP variants for page imagery where available; retain originals as source assets.
- The home-page background and first-screen characters are prioritized by the page markup. Off-screen imagery uses lazy loading where applicable.
- Short-form video elements use deferred loading and do not start playback until a visitor opens a video.
- Keep `width` and `height` attributes on content images to reduce layout shifts, and provide meaningful alternative text for informative images. Decorative images should use empty `alt` text.
- Avoid fixed background attachment and full-page animation. Decorative movement must respect the shared Motion control and the user's reduced-motion preference.

## Deployment

The project is published as a static GitHub Pages site from the repository root. Relative resource paths support the project-site base path (`/chudogenlab/`). No build artifact or server-side runtime is required.

Before publishing, check internal resource paths, browser console errors, the language selector (including Arabic RTL), video playback, responsive layouts, and the media-kit links. Publish reviewed changes through the repository's normal branch and release process; do not commit credentials or local environment files.

## Service availability and security

- Account UI is present, but Supabase authentication is explicitly disabled in the current release. Registration, sign-in, and password recovery must not be presented as working until the integration is deliberately enabled and configured.
- A Supabase publishable key is intended for browser use. Never place a secret key, `service_role` key, password, or private token in this static repository.
- Contact and collaboration forms use the visitor's email application; they do not submit to a project server.
- Favorites are stored in the visitor's browser and are not synced between devices.
- The shop is a coming-soon preview. It has no checkout, payment processing, or active product sales.

## Licensing and attribution

Keep third-party font, library, media, and source-data licenses and notices with the assets they cover. In particular, preserve the source attribution comments in `scripts/living-universe/globe-map.js`.
