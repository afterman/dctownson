#!/usr/bin/env node
// Converts figma/variables.snapshot.json into W3C DTCG token files in tokens/source/.
// Aliases are preserved as {path.to.token}. Extra modes (e.g. dark) go in $extensions["dct.modes"].
//
// Naming rule (must match the WEB code syntax set in Figma):
//   primitives / spacing / border / font / text / motion : --dct-{collection}-{path}
//   sys (semantic)                                       : --dct-{path without leading "color"}
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const snapshot = JSON.parse(fs.readFileSync(path.join(root, 'figma/variables.snapshot.json'), 'utf8'));

export const kebab = (s) =>
  s.replace(/_/g, '-').replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/\s+/g, '-').toLowerCase();

/** Token path for a Figma variable. */
export function tokenPath(collection, name) {
  let parts = name.split('/').map(kebab);
  if (collection === 'sys') return parts[0] === 'color' ? parts.slice(1) : parts;
  return parts[0] === collection ? parts : [collection, ...parts];
}

/** The CSS custom property name Figma should carry as WEB code syntax. */
export const cssName = (collection, name) => `--dct-${tokenPath(collection, name).join('-')}`;

const round = (n) => Math.round(n * 1000) / 1000;

function typeOf(collection, name, kind) {
  if (kind === 'C') return 'color';
  const parts = name.split('/').map(kebab);
  const [group, last] = [parts[0], parts[parts.length - 1]];
  if (collection === 'motion') return group === 'duration' ? 'duration' : 'cubicBezier';
  if (collection === 'spacing' || collection === 'border') return 'dimension';
  const key = collection === 'font' ? group : last;
  if (key === 'family') return 'fontFamily';
  if (key === 'weight') return 'fontWeight';
  if (key === 'size') return 'dimension';
  if (key === 'letter-spacing' || key === 'tracking') return 'dimension';
  if (key === 'line-height' || key === 'leading') return kind === 'S' ? 'string' : 'number';
  return 'string';
}

function convertValue(type, raw) {
  if (typeof raw === 'string' && raw.startsWith('{')) {
    const [, col, name] = raw.match(/^\{([^:]+):(.+)\}$/);
    return `{${tokenPath(col, name).join('.')}}`;
  }
  switch (type) {
    case 'dimension': return `${round(raw)}px`;
    case 'duration': return `${raw}ms`;
    case 'number': return round(raw);
    case 'fontWeight': return raw;
    case 'cubicBezier': {
      if (raw === 'linear') return [0, 0, 1, 1];
      return raw.match(/cubic-bezier\(([^)]+)\)/)[1].split(',').map((n) => Number(n.trim()));
    }
    default: return raw;
  }
}

function setDeep(obj, parts, leaf) {
  let o = obj;
  parts.slice(0, -1).forEach((p) => (o = o[p] ??= {}));
  o[parts[parts.length - 1]] = leaf;
}

const files = { color: 'color.json', sys: 'semantic.json', spacing: 'spacing.json', border: 'border.json', font: 'font.json', text: 'text.json', motion: 'motion.json' };
const outDir = path.join(root, 'tokens/source');
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
for (const [collection, def] of Object.entries(snapshot)) {
  const tree = {};
  for (const [name, kind, value] of def.vars) {
    const type = typeOf(collection, name, kind);
    const values = Array.isArray(value) ? value : [value];
    const leaf = { $type: type, $value: convertValue(type, values[0]) };
    const modes = {};
    def.modes.slice(1).forEach((m, i) => {
      const v = values[i + 1] ?? values[0];
      if (JSON.stringify(v) !== JSON.stringify(values[0])) modes[m] = convertValue(type, v);
    });
    if (Object.keys(modes).length) leaf.$extensions = { 'dct.modes': modes };
    leaf.$extensions = { ...(leaf.$extensions ?? {}), 'dct.figma': `${collection}:${name}` };
    setDeep(tree, tokenPath(collection, name), leaf);
    count++;
  }
  fs.writeFileSync(path.join(outDir, files[collection]), JSON.stringify(tree, null, 2) + '\n');
}
console.log(`figma-to-dtcg: wrote ${count} tokens to tokens/source/`);
