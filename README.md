# Portfolio

Personal portfolio site for Bharath P., built with React, TypeScript and Vite. The home page shows an original pencil-sketch figure seen from behind, with a "Bharath P." header and side panels.

![Portfolio home page](docs/screenshot.png)
## Features

- Pencil-style SVG figure with a "Hello" wave on page load.
- Click the left or right side of the figure to engage that arm. Click again to return it to rest.
- Engaged arms reach toward the pointer. On touch screens the arms do not track the finger.
- The right hand opens the About popup when clicked, and also when focused with Tab and activated with Enter or Space.
- Tap (touch), double-click (mouse), or focus a panel with Tab and press Enter or Space to open it in a popup (About, Experience, Skills, Projects, Contact). Press Escape, click Close or click the backdrop to close it. While the popup is open, the page behind it is `inert`, so focus stays in the popup. Focus returns to the element that opened the popup.
- Contact links in the sidebar work with a single click. A double-click opens the popup instead, and the link does not open.
- Experience and Projects show a short summary in the sidebar. Their popups list every role's bullet points, and each project's problem, role, stack and link (when provided).
- Skills show a short preview in the sidebar. Tap (touch) or double-click (mouse) them to see the full list, grouped by category. Skills with a matching logo show a monochrome icon.
- A greeting bubble starts on "Hello" and shows a random greeting in another language every 10 seconds.
- Shuffle and Restore buttons rearrange the layout.
- Light and dark themes. The toggle saves the choice, and the first visit follows the system colour scheme.

## Project layout

```
site/
  src/
    App.tsx      Page, figure, arm logic and panels
    content.ts   All text: headline, roles, skills, projects and contact links
    index.css    Styles and wave/hover animations
    main.tsx     Entry point
  public/
    skills/      Monochrome SVG logos used by the skills list
  tests/
    interactions.spec.ts  Playwright tests for touch, desktop and keyboard interactions
  playwright.config.ts    Playwright config (uses installed Chrome)
```

## Getting started

Run these commands from the `site/` folder.

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check with `tsc -b`, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |
| `npm run test:e2e` | Run the Playwright tests in `tests/` (desktop and 390×844 touch) |

The Playwright tests use the installed Google Chrome (`channel: 'chrome'` in `playwright.config.ts`), so no browser download is needed. They start the dev server on port 5173 automatically.

## Deployment

The site deploys to GitHub Pages from `.github/workflows/deploy-pages.yml` on every push to `main`. The workflow builds `site/` with `GITHUB_ACTIONS=true`, which sets the Vite base to `/Portfolio/`.

One-time setup: in the repository's Settings > Pages, set Source to "GitHub Actions". The site is then available at https://bharathpraj.github.io/Portfolio/.

If the site URL or repository name changes, update the `base` in `site/vite.config.ts` and the `og:url` and image URLs in `site/index.html`.

## Status

The layout, arm interactions, keyboard access, theme toggle, popups, skills and mobile layout are in place, and the end-to-end tests pass. Experience and projects in `src/content.ts` hold the real content.

Before deploying:

- The resume is `public/resume.pdf`, linked as "Download resume" in the contact list in `src/App.tsx`. Replace that file to update the resume.
- `index.html` sets `og:image` and `twitter:image` to `/og-image.png` (a relative path). Change them to the absolute URL of the deployed site. `og:url` is not set yet and should be added once the domain is known.
- Project links and roles in `src/content.ts` are optional and empty for now. Fill them in when they are available.
