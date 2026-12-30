<p align="center">
  <img src="public/favicon.svg" width="72" alt="WaxLab monogram">
</p>

<h1 align="center">WaxLab</h1>
<p align="center">A Bee Swarm Simulator field guide for buying and waxing Beequips.</p>

<p align="center">
  <a href="https://github.com/its-nfx/WaxLab/actions/workflows/pages.yml"><img alt="Pages deployment" src="https://github.com/its-nfx/WaxLab/actions/workflows/pages.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-ffcb35"></a>
  <img alt="English and Russian" src="https://img.shields.io/badge/languages-EN%20%2F%20RU-285e49">
</p>

<p align="center">
  <a href="https://its-nfx.github.io/WaxLab/"><strong>Open WaxLab</strong></a> ·
  <a href="https://its-nfx.github.io/WaxLab/#Basics">Buying guide</a> ·
  <a href="https://its-nfx.github.io/WaxLab/#Beequips">Beequip catalogue</a>
</p>

![WaxLab homepage in English](docs/home.png)

## Using the guide

1. Check **Basics** for minimum potential at Dapper Bear’s Shop and when to save your wax.
2. Search **Beequips** by name or stat. The catalogue covers 34 items in English and Russian.
3. Find your next wax slot and match your stats to a condition. Expand the optional Debug Wax section for advanced thresholds where available.

**Analyzer** reads cropped English Beequip cards locally using Tesseract.js. Include the red close button and wax row. Check the editable results against the screenshot, especially small digits and wax types. No screenshots are uploaded. **Values** links to BSS Index. In-app price comparisons are still in development.

## Local development

Use Node.js 24 and npm. The site runs entirely in the browser.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, including the `/WaxLab/` path.

| Command | Result |
| --- | --- |
| `npm run build` | Type-check the project and build the static site in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run offline` | Build and bundle the app, fonts and images into `WaxLab-preview.html`. |
| `npm run format` | Format source files and configuration with Prettier. |

Pushes to `main` trigger the [GitHub Pages workflow](.github/workflows/pages.yml).

## Project layout

| Directory | Contents |
| --- | --- |
| [src/pages](src/pages) | Home, Basics, Beequips, Analyzer and Values |
| [src/components](src/components) · [src/utils](src/utils) | Shared UI and icon lookup |
| [src/data](src/data) | Waxing routes and Debug Wax thresholds |
| [src/locales](src/locales) | Russian copy and English translations |
| [src/styles](src/styles) | Layout, responsive styles and motion |
| [public](public) | Beequip and wax icons, illustrations and favicon |
| [scripts](scripts) | Offline packaging |

## Credits and license

WaxLab is an unofficial fan project. The original code uses the [MIT license](LICENSE). Third-party artwork and reference material belong to their respective owners.

- [BSS Wiki](https://www.bsswiki.com/wiki/beequips) for Beequip and [wax icons](https://www.bsswiki.com/wiki/items/swirled-wax).
- [Beequip Waxing Guide](https://docs.google.com/document/d/1J3QtI17Pl3fgjF0Z1FFeqx65A_Rt29iN-m55oAuKYow/edit) for the waxing recommendations adapted here.
