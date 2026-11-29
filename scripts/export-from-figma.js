// Run through the Figma Plugin API (use_figma, or any plugin console in the dct.design file).
// Returns the object to save as figma/variables.snapshot.json.
// Shape: { [collection]: { modes: [...], vars: [[name, 'C'|'F'|'S', value | [value per mode]]] } }
// Aliases are written as "{collection:variable/name}".
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const byId = {};
for (const c of cols) for (const id of c.variableIds) byId[id] = { v: await figma.variables.getVariableByIdAsync(id), c: c.name };
const h = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
const hex = (c) => '#' + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : '');
const out = {};
for (const c of cols) {
  const vars = c.variableIds.map((id) => {
    const { v } = byId[id];
    const vals = c.modes.map((m) => {
      const x = v.valuesByMode[m.modeId];
      if (x && x.type === 'VARIABLE_ALIAS') return `{${byId[x.id].c}:${byId[x.id].v.name}}`;
      if (v.resolvedType === 'COLOR') return hex(x);
      return typeof x === 'number' ? Math.round(x * 10000) / 10000 : x;
    });
    const same = vals.every((a) => JSON.stringify(a) === JSON.stringify(vals[0]));
    return [v.name, v.resolvedType[0], same ? vals[0] : vals];
  });
  out[c.name] = { modes: c.modes.map((m) => m.name), vars };
}
return out;
