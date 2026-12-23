#!/usr/bin/env node
// Compares the versions this skill was written against with the latest on npm, and checks which packages accept the latest three.js.
// Usage: node check-versions.mjs
const pinned = {
  three: '0.188.0', '@react-three/fiber': '9.8.2', '@react-three/drei': '10.7.9', '@react-three/postprocessing': '3.2.2', postprocessing: '6.39.6',
  '@react-three/rapier': '2.2.0', '@dimforge/rapier3d-compat': '0.21.0', 'three-html-render': '0.2.1', '@google/model-viewer': '4.4.0', 'three.quarks': '0.18.0', '@sparkjsdev/spark': '2.4.0', gsap: '3.15.1',
  lenis: '1.3.32', motion: '15.0.3', animejs: '5.1.0', '@tsparticles/slim': '4.6.0', echarts: '6.1.0', 'echarts-gl': '2.1.0',
};
const parts = v => v.split('-')[0].split('.').map(Number);
const cmp = (a, b) => { const x = parts(a), y = parts(b); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0); return 0; };
// Handles the range styles these packages use: >=a <b, ^0.x.y, joined by ||
const accepts = (range, v) => range.split('||').some(r => [...r.matchAll(/(>=|<=|<|>|\^|~)?\s*(\d+(?:\.\d+){0,2})/g)].every(([, op, n]) => {
  const c = cmp(v, n);
  if (op === '>=') return c >= 0; if (op === '<') return c < 0; if (op === '<=') return c <= 0; if (op === '>') return c > 0;
  if (op === '^') return c >= 0 && parts(v)[0] === parts(n)[0] && (parts(n)[0] > 0 || parts(v)[1] === parts(n)[1]);
  if (op === '~') return c >= 0 && parts(v)[0] === parts(n)[0] && parts(v)[1] === parts(n)[1];
  return c === 0;
}));
const rows = await Promise.all(Object.keys(pinned).map(async name => {
  try {
    const r = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}/latest`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json(); return { name, latest: j.version, needs: j.peerDependencies?.three };
  } catch (e) { return { name, error: e.message }; }
}));
const three = rows.find(r => r.name === 'three')?.latest;
for (const { name, latest, needs, error } of rows) {
  if (error) { console.log(`${name.padEnd(30)} lookup failed: ${error}`); continue; }
  const major = parts(latest)[0] !== parts(pinned[name])[0] ? '  MAJOR CHANGE, read the changelog' : latest !== pinned[name] ? '  newer' : '';
  const clash = needs && three && !accepts(needs, three) ? `  DOES NOT ACCEPT three ${three} (needs ${needs})` : '';
  console.log(`${name.padEnd(30)} ${pinned[name].padEnd(9)} -> ${latest}${major}${clash}`);
}
