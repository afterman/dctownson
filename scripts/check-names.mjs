// Prints every CSS custom property the build will emit, one per line, sorted.
// Compare with Figma's WEB code syntax (export it with scripts/export-from-figma.js style code) when names change.
import fs from 'node:fs';
const css = fs.readFileSync(new URL('../build/css/dct.css', import.meta.url), 'utf8').split('@media')[0];
const names = [...css.matchAll(/^\s*(--dct-[a-z0-9-]+):/gm)].map((m) => m[1]).sort();
const dupes = names.filter((n, i) => names.indexOf(n) !== i);
console.log(names.join('\n'));
console.error(`${names.length} properties, ${dupes.length} duplicates`);
process.exit(dupes.length ? 1 : 0);
