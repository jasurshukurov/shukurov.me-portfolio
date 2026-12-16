# Shukurov.me · Google-inspired developer portfolio

[**Open the live site**](https://shukurov.me/) · [Screenshot tour](docs/screenshots/README.md) · [Run locally](#run-locally) · [Make it yours](#make-it-yours)

What if a personal website worked like the Google ecosystem? Search my projects, star your favorites in Drive, or open the fictional [Gmail-style inbox](https://shukurov.me/email) to read my invitation from the Museum of Unfinished Projects.

<a href="https://shukurov.me/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.webp">
    <img src="docs/screenshots/home.webp" alt="Shukurov.me with an illustrated San Francisco skyline, a project search bar and shortcuts to six portfolio apps" width="100%">
  </picture>
</a>

On the homepage, press `/` to search. Try **`Swift`** for iPhone apps, **`Huffman`** for my compression paper or **`gravity`** to see what happens to my name.

Built with React, TypeScript, Vite and Three.js. This independent portfolio runs without API keys or a Google account.

Inspired by [gfolio](https://github.com/enjeck/gfolio) by Enjeck Cleopatra. The typography and motion take cues from [OFF+BRAND’s work on the Lando Norris site](https://www.itsoffbrand.com/our-work/lando-norris).

## Screenshots

| [Projects](https://shukurov.me/projects) | [Mail](https://shukurov.me/email) |
| --- | --- |
| ![Project cards with app screens, category filters and links to the source](docs/screenshots/projects.webp) | ![A Gmail-style inbox filled with fictional messages, including one from my future self](docs/screenshots/mail.webp) |

| [Drive](https://shukurov.me/drive) | [Fakipedia](https://shukurov.me/about) |
| --- | --- |
| ![Drive view of projects by folder and technology with a star next to each entry](docs/screenshots/drive.webp) | ![A Wikipedia-inspired article about how I built my projects](docs/screenshots/fakipedia.webp) |

| [3D Lab](https://shukurov.me/lab) | [Paper Route](https://shukurov.me/?egg=flight) |
| --- | --- |
| ![An interactive chrome and violet knot beside my name in the WebGL lab](docs/screenshots/lab.webp) | ![A paper plane over the bay at the start of the hidden letter collection game](docs/screenshots/paper-route.webp) |

### On a phone

<p>
  <a href="https://shukurov.me/"><img src="docs/screenshots/phone-search.webp" width="32%" alt="Mobile homepage with a playable skyline and project search"></a>
  <a href="https://shukurov.me/photos"><img src="docs/screenshots/phone-images.webp" width="32%" alt="Mobile project gallery with screenshot search and album filters"></a>
  <a href="https://shukurov.me/?egg=1998"><img src="docs/screenshots/phone-1998.webp" width="32%" alt="The 1998 edition with a working search bar and a directory of projects"></a>
</p>

[See all 20 screenshots](docs/screenshots/README.md) · [Try the Maps quiz](https://shukurov.me/maps) · [Explore Scholar](https://shukurov.me/scholar) · [Read my résumé](https://shukurov.me/resume)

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

[![All eight earlier projects with paired screenshots, from Paris Travel Guide to Poppi Over the Edge](docs/screenshots/earlier-projects.webp)](https://shukurov.me/#earlier-projects)

<details>
<summary>Where the earlier project images came from</summary>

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

</details>

## Run locally

Use Node.js 24 or newer and npm.

```sh
git clone https://github.com/jasurshukurov/shukurov.me-portfolio.git
cd shukurov.me-portfolio
npm ci
npm start
```

Open the local address Vite prints in the terminal.

## Make it yours

Looking for personal website ideas? Try building a few views of the same project list. I enter a project once and add its screenshots. Visitors can then find it in Search, star it in Drive, browse it in Images or ask the local guide about it.

| To change | Start here |
| --- | --- |
| Public links, contact details and app names | [Profile and app directory](src/directory.ts) |
| Project descriptions, repositories, technologies and featured work | [Project registry](src/data/projects.ts) and [search aliases](src/search.ts) |
| Project screenshots | [Full-size WebP files and previews](src/images) and [captions, image dimensions and sources](src/features/projects/screens.ts) |
| The skyline, wordmark and color palette | [Doodle](src/features/layout/Doodle.tsx), [logo](src/features/layout/logo.tsx) and [theme variables](src/shared/theme/variables.css) |
| Work history and publications | [Experience](src/data/experience.ts) and [research](src/data/research.ts) |
| Public biography and fictional inbox | [Fakipedia](src/Wiki.tsx) and [sample messages](src/data/mail.ts) |

Start by editing one project and its matching album. Keep their IDs in sync. The first two images become its cover. Use public screenshots or demo data, and label sample output clearly.

Before publishing your own version, replace my name, domain, site metadata, artwork and contact links throughout the project, including [the HTML template](index.html) and [the page generator](scripts/pages.mjs). Review the [license and credits](#credits-and-license). With Playwright Chromium installed, run `npm run resume:pdf` and `npm run previews` to regenerate the résumé PDF and five sharing images. Check the exported files and refresh the README screenshots before you publish.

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
