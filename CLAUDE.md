# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static multi-page site for **Luna**, a period tracker app for teens. Hosted on GitHub Pages at `lunatracker.app` (see `CNAME`).

## Development

Every `.html` page is **generated**. Edit the sources in `_build/`, then run:
```
node _build/build.mjs
```
No dependencies. Commit the generated HTML; GitHub Pages ignores `_build/` (underscore folder). Don't hand-edit generated pages; changes get overwritten.

After pushing changes to the live site, run the `search-resubmit` skill to tell the user whether to resubmit URLs to Google Search Console and Bing Webmaster Tools.

Preview with any static server (the Reproductive System diagram's click detection needs http, not file://):
```
python -m http.server 8080
```

## Architecture

- **`_build/content.mjs`**: all copy that isn't layout: Learn articles, Question Box, home FAQ, store links, app color tokens. Articles and questions are copied from the Luna app (`C:/dev/Luna/apps/mobile/app/screens/Learn`); keep them in sync by hand. Don't edit the app from here.
- **`_build/interactives.mjs`**: content for the Interactives section (copy, receptor/label positions, questions). Ported from All About You: The Puberty App (`Documents/Phaser/cordova/allaboutyou/www/js`); its references to sex are deliberately left out.
- **`_build/build.mjs`**: page templates (shared nav/footer) and page bodies for home, features, parents, learn hub, articles, interactives, questions, privacy, terms; also writes `sitemap.xml`. Bump `CSS_VERSION` to cache-bust `styles.css` and `site.js`.
- **`_build/content/privacy.html`, `terms.html`**: legal page bodies.
- **`_build/icons.json`**: Material Design Icons SVG paths (same icon set the app uses).
- Pages: `index.html`, `features.html`, `parents.html`, `learn.html` (hub), `learn/<slug>.html` (7 articles), `interactives.html` (hub), `interactives/<slug>.html` (6 interactives), `questions.html` (Question Box, with search), `privacy.html`, `terms.html`.
- Identity: `ORG` (Dotty Apps LLC, with both store developer pages) and `appEntity()` (the app, with every store title in `APP_ALSO_KNOWN_AS` and a `disambiguatingDescription` saying it is made by Dotty Apps and not affiliated with other apps named Luna; by choice it names no other company) are defined once at the top of `build.mjs`. When a store title changes, update `APP_ALSO_KNOWN_AS`; `llms.txt` and the JSON-LD follow.
- JSON-LD: home has `MobileApplication` + `FAQPage` (generated from `homeFaq`, so it always matches the visible FAQ); parents has `FAQPage` (from its own FAQ list); articles have `Article`; learn hub and interactives hub have `ItemList`; interactives have `LearningResource` + `FAQPage`.
- **`styles.css`**: all styles. **`site.js`**: store campaign links (badges become App Store / Play campaign links, tagged by the allowlisted `?ref=` the app's ask-a-parent text carries; no cookies or storage, see its COPPA note), mobile menu, scroll reveal, Question Box search, and the two interactives (reproductive-system diagram, menstrual-cycle stepper).
- **`interactives.js`**: the Interactives pages only (drag-and-drop hormones, 28-day cycle wheel, feelings sorter, puberty-begins steps). Plain DOM, no Phaser. The labeled reproductive-system diagram reuses `setupBodyDiagram` in `site.js`. Interactive pages end with a "See more in the app" download band instead of the default one.
- **`images/`**: screenshots, store badges, app icon; `images/learn/` and `images/symptoms/` are illustrations copied from the app's assets; `images/interactives/` is art from the puberty app.
- **`assets/`**: legacy HTML5 UP template, unused except `assets/webfonts/BRLNSDB.TTF` (the "Luna" wordmark font).

## Styling Notes

Follows the app's "Learn look" (`design.md` in the app repo): beige ground `#fff0db`, bright hero cards with lopsided corners (36/16) plus dot-and-arc decoration, white tiles, one app color token per surface. Tokens are in `:root` in `styles.css`; accents are passed per element as `--accent`. Titles on colored cards are always white (`tone-light`).

Fonts: **Assistant** (the app's font, Google Fonts), **Caveat** (handwritten accents), **Berlin Sans FB Demi** (wordmark, local).

Breakpoints: `1000px`, `960px` (nav collapses), `860px` (grids stack), `768px`, `480px`, `406px`.

Copy rule: Luna is no longer free; never say "free" about the app. Luna+ is the subscription (backup, photo backgrounds, stickers, covers a linked child's backup). Don't state prices.

## App Store Links

- iOS: `https://apps.apple.com/us/app/luna-period-tracker-for-teens/id1607897488`
- Android: `https://play.google.com/store/apps/details?id=com.evolutus.luna`
