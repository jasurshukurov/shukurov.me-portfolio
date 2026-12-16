# Shukurov.me

[Explore the portfolio](https://shukurov.me/) · [Browse all projects](https://shukurov.me/projects) · [Try the 3D lab](https://shukurov.me/lab)

A search engine for my software projects. Type a project name or a technology, press `/` to focus search, or try “I’m Feeling Lucky”. Open a project to see its source, share a link or browse screenshots with the arrow keys.

Inspired by [gfolio](https://github.com/enjeck/gfolio) by Enjeck Cleopatra. The typography and motion also draw inspiration from [OFF+BRAND’s work on the Lando Norris site](https://landonorris.com/).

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
- Type “goooal” for a football celebration, or try the classic Konami code.
- In the 3D lab, switch between Trefoil, Weave and Coil, drag to rotate or use the controls. The lab respects reduced motion and supplies a still image when WebGL is unavailable.

## Run locally

Use Node.js 24 or newer and npm. The portfolio runs without API keys.

```sh
npm ci
npm start
```

Vite prints the local address. The project registry lives in `src/data/projects.ts`, the screenshot captions in `src/features/projects/screens.ts` and the app routes in `src/directory.ts`.

## Test and build

```sh
npm test
npm run build
npx playwright install chromium webkit
npm run qa
npm run preview
```

The build checks TypeScript and writes a static site to `build/`. The browser suite serves that build inside Playwright, checks desktop and mobile behavior, and runs axe accessibility checks. It stubs clipboard writes and printing. Set `QA_DIR` to save screenshots, or `QA_LIVE=1` to check the deployed site.

For each app, publish the contents of `build/routes/<path>/index.html` as HTML at `/<path>`. For example, `build/routes/email/starred/index.html` serves `/email/starred`. Serve `build/index.html` at the root. Keep unknown paths as HTTP 404s. Cache the fingerprinted files under `static/` for a long time and revalidate the HTML on changes.

## What stays in the browser

- [Fakipedia](https://shukurov.me/about) covers public projects. [Mail](https://shukurov.me/email) uses fictional sample messages. Compose opens a local draft and hands off to the visitor’s email app for review and delivery.
- Mail drafts, inbox changes, [Drive](https://shukurov.me/drive) stars and the color theme use local browser storage. Drafts are readable by other people using that browser profile. Discard them or clear site data on a shared device.
- [NotGemini](https://shukurov.me/chat) answers from the project registry. The [Maps quiz](https://shukurov.me/maps) uses bundled map data and public landmarks. Neither needs an account or location access.
- Search runs locally. Project search terms appear in the results URL and may be included in browser history, links or web server requests.

## Credits and license

Copyright (c) 2021 Enjeck Cleopatra. Copyright (c) 2026 Jasur Shukurov.

Jasur Shukurov modified this work on 16 December 2026. This edition includes an animated skyline, project search, app screens, a demo inbox, a project encyclopedia, a city quiz and a WebGL sculpture. The portfolio source is licensed under the [GNU General Public License, version 3](LICENSE) and comes without warranty.

See the [site credits](public/credits.txt) and [third-party notices](public/third-party-notices.txt) for the original project, libraries, fonts, icons and map data. Each linked project has its own terms.
