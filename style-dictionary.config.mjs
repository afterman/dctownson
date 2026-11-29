// Style Dictionary v4 config for @afterman/dct-tokens
// Source: tokens/source/*.json (W3C DTCG, generated from Figma by scripts/figma-to-dtcg.mjs)
// Output: build/css/dct.css (light + dark), build/js/*, build/json/dct.tokens.json, build/tailwind/preset.cjs
import StyleDictionary from 'style-dictionary';
import { fileHeader, formattedVariables } from 'style-dictionary/utils';

const MODE_KEY = 'dct.modes';

/** One CSS file: :root (light), then dark overrides for the OS setting and for [data-theme="dark"]. */
StyleDictionary.registerFormat({
  name: 'css/dct-themes',
  format: async ({ dictionary, file }) => {
    const header = await fileHeader({ file });
    const base = { format: 'css', outputReferences: true, usesDtcg: true };

    const light = formattedVariables({ ...base, dictionary });

    // Dark overrides. Style Dictionary resolves references inside $extensions, so the resolved
    // colour is in t.$extensions and the alias ("{color.gray.950}") is in t.original.$extensions.
    // Keep the alias as the original value so it is emitted as var(--dct-...).
    const darkTokens = dictionary.allTokens
      .filter((t) => t.original.$extensions?.[MODE_KEY]?.dark)
      .map((t) => ({
        ...t,
        $value: t.$extensions[MODE_KEY].dark,
        original: { ...t.original, $value: t.original.$extensions[MODE_KEY].dark },
      }));
    const dark = formattedVariables({ ...base, dictionary: { ...dictionary, allTokens: darkTokens } });

    const indent = (css, n) => css.split('\n').map((l) => ' '.repeat(n) + l.trim()).join('\n');
    return [
      header,
      ':root {',
      indent(light, 2),
      '}',
      '',
      '@media (prefers-color-scheme: dark) {',
      '  :root:not([data-theme="light"]) {',
      '    color-scheme: dark;',
      indent(dark, 4),
      '  }',
      '}',
      '',
      ':root[data-theme="dark"] {',
      '  color-scheme: dark;',
      indent(dark, 2),
      '}',
      '',
    ].join('\n');
  },
});

/** Tailwind v3 preset that points at the CSS variables, so themes switch without a rebuild. */
StyleDictionary.registerFormat({
  name: 'tailwind/dct-preset',
  format: ({ dictionary }) => {
    const v = (t) => `var(--${t.name})`;
    const pick = (root, sub) => {
      const out = {};
      dictionary.allTokens
        .filter((t) => t.path[0] === root && (!sub || t.path[1] === sub))
        .forEach((t) => {
          const keys = t.path.slice(sub ? 2 : 1);
          let o = out;
          keys.slice(0, -1).forEach((k) => (o = o[k] ??= {}));
          o[keys[keys.length - 1]] = v(t);
        });
      return out;
    };
    const semantic = {};
    dictionary.allTokens
      .filter((t) => t.$type === 'color' && t.path[0] !== 'color')
      .forEach((t) => {
        let o = semantic;
        t.path.slice(0, -1).forEach((k) => (o = o[k] ??= {}));
        o[t.path[t.path.length - 1]] = v(t);
      });
    const preset = {
      theme: {
        extend: {
          colors: { ...pick('color'), ...semantic, static: { ...pick('color').static, ...semantic.static } },
          spacing: pick('spacing'),
          borderRadius: pick('border', 'radius'),
          borderWidth: pick('border', 'width'),
          fontFamily: pick('font', 'family'),
          fontSize: pick('font', 'size'),
          fontWeight: pick('font', 'weight'),
          lineHeight: pick('font', 'line-height'),
          letterSpacing: pick('font', 'letter-spacing'),
          transitionDuration: pick('motion', 'duration'),
          transitionTimingFunction: pick('motion', 'easing'),
        },
      },
    };
    return `module.exports = ${JSON.stringify(preset, null, 2)};\n`;
  },
});

// Keep px / ms as authored (no rem or seconds conversion).
const transforms = ['name/kebab', 'color/css', 'fontFamily/css', 'cubicBezier/css'];

export default {
  source: ['tokens/source/**/*.json'],
  usesDtcg: true,
  log: { warnings: 'error', verbosity: 'default' },
  platforms: {
    css: {
      prefix: 'dct',
      transforms,
      buildPath: 'build/css/',
      files: [{ destination: 'dct.css', format: 'css/dct-themes' }],
    },
    json: {
      prefix: 'dct',
      transforms,
      buildPath: 'build/json/',
      files: [{ destination: 'dct.tokens.json', format: 'json/flat' }],
    },
    js: {
      prefix: 'dct',
      transforms: ['name/camel', 'color/css', 'fontFamily/css', 'cubicBezier/css'],
      buildPath: 'build/js/',
      files: [
        { destination: 'tokens.mjs', format: 'javascript/es6' },
        { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' },
      ],
    },
    tailwind: {
      prefix: 'dct',
      transforms,
      buildPath: 'build/tailwind/',
      files: [{ destination: 'preset.cjs', format: 'tailwind/dct-preset' }],
    },
  },
};
