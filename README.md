# dctownson.com

Personal portfolio site for Daniel Townson, a product designer building interfaces for health and fitness software. Live at [dctownson.com](https://dctownson.com).

## About

A vanilla HTML, CSS and JavaScript static site, deployed on Cloudflare Pages. No framework and no build step for the site itself, just plain files served directly.

The site dogfoods `dct`, Daniel's own design token system (color, type, spacing, motion), sourced from Figma and built with Style Dictionary into CSS custom properties.

## Structure

- `index.html`, `style.css`, `components.js`: the homepage and shared site styles/logic
- Case study pages, one folder per project (`ods/`, `mfpinsights/`, `ua-baselayer/`, `ua-samsung/`)
- `resume/`: resume page
- `tokens/`, `foundations.tokens.json`, `default.tokens.json`, `style-dictionary.config.mjs`: design token source and build config
- `figma/`: supporting Figma exports and assets

## Built with

Designed in Figma, built with Claude Code, using the `dct` design token system and Tabler icons.

## Contact

Daniel C Townson. Links to LinkedIn and email are on the site.

© 2026 Daniel C Townson