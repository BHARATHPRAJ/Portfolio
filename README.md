# Portfolio

Personal portfolio site for Bharath P., built with React, TypeScript and Vite. The home page shows an original pencil-sketch figure seen from behind, with a "Bharath P." header and side panels.

## Features

- Pencil-style SVG figure with a "Hello" wave on page load.
- Click the left or right side of the figure to engage that arm. Click again to return it to rest.
- Engaged arms reach toward the pointer anywhere on the page.
- The right hand opens an About overlay when clicked.
- A greeting bubble starts on "Hello" and shows a random greeting in another language every 10 seconds.
- Shuffle and Restore buttons rearrange the layout.
- Light and dark themes. The toggle saves the choice, and the first visit follows the system colour scheme.

## Project layout

```
site/
  src/
    App.tsx      Page, figure, arm logic and panels
    index.css    Styles and wave/hover animations
    main.tsx     Entry point
  public/        Static assets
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

## Status

The layout and arm interactions are in place. The About, Experience and Contact panels still contain placeholder text. Replace it in `App.tsx` with real content.