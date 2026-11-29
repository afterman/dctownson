# @afterman/dct-tokens

Figma variables (file `dct.design`) → W3C DTCG source → CSS, JS/TS, JSON and a Tailwind v3 preset.

```
npm i
npm run build          # figma/variables.snapshot.json -> tokens/source/*.json -> build/
```

## Updating from Figma
1. Run `scripts/export-from-figma.js` against the dct.design file (Plugin API) and save the result to `figma/variables.snapshot.json`.
2. `npm run build`, review the diff of `tokens/source/`, commit.

## Naming (matches the WEB code syntax on every Figma variable)
| Figma collection | Figma variable | CSS custom property |
|---|---|---|
| `color` (primitives) | `gray/950` | `--dct-color-gray-950` |
| `sys` (semantic) | `color/bg/default` | `--dct-bg-default` |
| `sys` | `color/status/success/bg-subtle` | `--dct-status-success-bg-subtle` |
| `spacing` | `spacing/0_5` | `--dct-spacing-0-5` |
| `border` | `width/thin` | `--dct-border-width-thin` |
| `font` | `size/2xs` | `--dct-font-size-2xs` |
| `text` | `h1/leading` | `--dct-text-h1-leading` |
| `motion` | `duration/fast` | `--dct-motion-duration-fast` |

Rules: segments are kebab-cased (`onAccent` → `on-accent`, `_` → `-`); the collection name is the prefix unless the Figma name already starts with it; `sys` has no prefix and drops its leading `color/`. Primitives always start with `color-` and semantics never do, so they cannot collide.

## Themes
`sys` has `light` and `dark` modes. The first mode is the token's `$value`; other modes live in `$extensions["dct.modes"]`. `build/css/dct.css` emits light in `:root`, dark in `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` and in `:root[data-theme="dark"]`. Aliases are kept as `var(--dct-color-…)`.

## Known gaps in the Figma source
- `text/caption` uses `line-height` / `letter-spacing` where every other style uses `leading` / `tracking`.
- Dark `status/*/bg-subtle` is lighter than dark `status/*/bg` (inverted).
