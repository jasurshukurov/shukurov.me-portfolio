# Shukurov.me

[Explore the portfolio](https://shukurov.me/) · [Projects](https://shukurov.me/projects) · [Images](https://shukurov.me/photos) · [Résumé](https://shukurov.me/resume) · [Research](https://shukurov.me/scholar)

A search engine for my software projects. Type a project name or a technology, press `/` to focus search, or try “I’m Feeling Lucky”. Open a project to see its source, share a link or browse screenshots with the arrow keys.

Inspired by [gfolio](https://github.com/enjeck/gfolio) by Enjeck Cleopatra. The typography and motion also draw inspiration from [OFF+BRAND’s work on the Lando Norris site](https://www.itsoffbrand.com/our-work/lando-norris).

[![Portfolio home with the illustrated Shukurov skyline and app shortcuts](public/preview.png)](https://shukurov.me/)

## Selected work

| Project | Source |
| --- | --- |
| [JARVIS](https://shukurov.me/projects?project=jarvis) | [iPhone and Omi voice assistant](https://github.com/jasurshukurov/jarvis-assistant-omi) |
| [GMAT Prep and Quiz](https://shukurov.me/projects?project=gmat-prep) | [Offline exam practice](https://github.com/jasurshukurov/GMAT-free-prep-app) |
| [Edit My Run](https://shukurov.me/projects?project=edit-my-run) | [GPS and workout editor](https://github.com/jasurshukurov/edit-my-run-strava) |
| [Football Quiz](https://shukurov.me/projects?project=football-quiz) · [Play](https://footballtrivia.app/) | [Daily football puzzles](https://github.com/jasurshukurov/FootballQuiz) |

## Things to try

- Search for “soccer” or “Strava” to find projects by their aliases.
- Search for “Huffman” or paste an arXiv link to find [the compression paper](https://arxiv.org/abs/2404.08669) or [the accessibility paper](https://arxiv.org/abs/2404.00043). The Scholar page includes BibTeX citations.
- Tap the illustrated Shukurov logo to play [Paper Route](https://shukurov.me/?egg=flight). Steer with the arrow keys, number keys or a tap. Try Untimed to play at your own pace. A completed flight leaves a clue in the demo inbox when storage is available.
- Press `?` outside a text field for shortcuts and secret searches. Try “gravity” or [visit 1998](https://shukurov.me/?egg=1998).
- Type “goooal” for a football celebration, or try the classic Konami code.
- In the [3D lab](https://shukurov.me/lab), switch between Trefoil, Weave and Coil, drag to rotate or use the controls. The lab respects reduced motion and supplies a still image when WebGL is unavailable.

## Inside the gallery

In [Projects](https://shukurov.me/projects), select a cover to open its album or the project title to see details and source code. The homepage also has a grid of [eight earlier projects](https://shukurov.me/#earlier-projects).

The [gallery](https://shukurov.me/photos) has 35 images across 12 projects. Filter by project or search the captions. Open one to swipe, step through the album with the arrow keys, or copy a [link to that exact frame](https://shukurov.me/photos?project=poppi-over-the-edge&screen=4). The grids use small WebP previews. Full-size images load on demand.

| Older project | Where the images came from |
| --- | --- |
| [Paris Travel Guide](https://github.com/jasurshukurov/paris-travel-guide-app) | Desktop and mobile captures with a fictional itinerary, budget and forecast. |
| [Reddit Stock Analysis Bot](https://github.com/jasurshukurov/reddit-stock-analysis-bot) | Sample output from the aggregation function using four fictional symbols. |
| [Gen AI Avatars](https://github.com/jasurshukurov/Gen-AI-Avatars) | Speech timing and frame counts from the renderer, visualized for the portfolio. |
| [Car Recognition](https://github.com/jasurshukurov/CarRecognition) | An archived input screen and a fresh offline preview of the Android result layout with an example car. The recognition service is retired. |
| [Safe Travels](https://github.com/jasurshukurov/SafeTravels) | Offline Android layout previews with no personal photos or filled fields. |
| [Posture Detection](https://github.com/jasurshukurov/PostureDetection) | PoseNet running on an illustration in the extension’s camera demo with the detection thresholds lowered. |
| [Izohli Lug‘at](https://github.com/jasurshukurov/izohli_lugat) | Original screenshots from an earlier Android release. |
| [Poppi Over the Edge](https://github.com/jasurshukurov/Poppi-Over-the-Edge) | The archived mountain scene and offline browser captures using the original game components and a fallback font. |

## Run locally

Use Node.js 24 or newer and npm. The portfolio runs without API keys.

```sh
npm ci
npm start
```

Vite prints the local address. The project registry lives in `src/data/projects.ts`, the screenshot captions in `src/features/projects/screens.ts` and the app routes in `src/directory.ts`.

Work history and preprints live in `src/data/experience.ts` and `src/data/research.ts`. After editing the résumé, run `npm run resume:pdf` with Playwright Chromium installed. Check the one-page output in `public/resume.pdf`. Run `npm run previews` to refresh the five sharing cards. Both generators read the local build in a fresh browser.

## Test and build

```sh
npm test
npm run build
npx playwright install chromium webkit
npm run qa
npm run preview
```

The build checks TypeScript and writes a static site to `build/` with route-specific metadata, preload hints and a readable fallback for browsers without JavaScript. The browser suite checks desktop and mobile behavior, including cross-tab draft changes, and runs axe accessibility checks. It stubs clipboard writes and printing. Set `QA_DIR` to save screenshots, or `QA_LIVE=1` to check the deployed site.

For each app, publish the contents of `build/routes/<path>/index.html` as HTML at `/<path>`. For example, `build/routes/email/starred/index.html` serves `/email/starred`. Serve `build/index.html` at the root. Keep unknown paths as HTTP 404s. Cache the fingerprinted files under `static/` for a long time and revalidate the HTML on changes.

## What stays in the browser

- [Fakipedia](https://shukurov.me/about) covers public projects. [Mail](https://shukurov.me/email) uses fictional sample messages. Compose opens a local draft and hands off to the visitor’s email app for review and delivery.
- Mail drafts, inbox changes, [Drive](https://shukurov.me/drive) stars, the latest Paper Route receipt and the color theme use local browser storage. Drafts are readable by other people using that browser profile. Discard them or clear site data on a shared device.
- [NotGemini](https://shukurov.me/chat) answers from the project registry. The [Maps quiz](https://shukurov.me/maps) uses bundled map data and public landmarks. Neither needs an account or location access.
- Search runs locally. Project search terms appear in the results URL and may be included in browser history, links or web server requests.

## Credits and license

Copyright (c) 2021 Enjeck Cleopatra. Copyright (c) 2026 Jasur Shukurov.

Jasur Shukurov modified this work on 16 December 2026. This edition includes an animated skyline, project search, app galleries, a demo inbox, a project encyclopedia, a research index, a printable résumé, Paper Route, a 1998 theme, a city quiz and a WebGL sculpture. The portfolio source is licensed under the [GNU General Public License, version 3](LICENSE) and comes without warranty.

See the [site credits](public/credits.txt) and [third-party notices](public/third-party-notices.txt) for the original project, libraries, fonts, icons and map data. Each linked project has its own terms.
