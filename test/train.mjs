// 特訓前の「ひととおりの心得」を作る。いろいろな機体、会場どうしの模擬試合で、両者が学ぶ。node test/train.mjs [番数]
import fs from 'fs';
import { PART, DIV, FIELD, PLAN, GENE } from '../js/data.js';
import { lesson, kg } from '../js/phys.js';
const N = +process.argv[2] || 30000, r = Math.random, pk = a => a[r() * a.length | 0], P = s => Object.keys(PART).filter(k => PART[k].s === s);
const mk = dv => { for (;;) { const lv = [1, 1, 2, 3][dv], x = pk(P('aux')), d = { leg: [pk(P('leg')), lv], body: [pk(P('body')), lv], front: [pk(P('front')), lv], motor: [pk(P('motor')), lv], batt: ['batt', lv], head: ['chip', lv], ride: [pk(P('ride')), 1], aux: [x, x === 'none' ? 1 : lv] }; if (kg(d) <= DIV[dv].kg) return d; } };
const b = { q: Array(216).fill(0), g: [.5, .4, .5, .6, .4], n: Array(216).fill(0), p: 'none' }; let t = 0;
for (let i = 0; i < N; i++) { const dv = i % 4, k = 1 - i / N, me = { d: mk(dv), b: { ...b, p: 'none' }, pow: 1 }, fo = { d: mk(dv), b: { ...b, p: 'none' }, pow: 1 }; const e = lesson(me, fo, dv, i + 1, { k: pk(Object.keys(FIELD)), s: r() * 1e6 | 0 }, { lr: .01 + .05 * k, flr: .01 + .05 * k, eps: .1 + .4 * k }); t += e.t; const g = [0, 1, 2, 3, 4].map(j => (me.b.g[j] + fo.b.g[j]) / 2); b.g = g; b.r = me.b.r; }
fs.writeFileSync(new URL('../js/base.js', import.meta.url), `// 特訓を始める前の、ひととおりの心得。test/train.mjs で、いろいろな機体どうしの模擬試合から作る。\nexport const BASE = { g: [0.45,0.35,0.6,0.75,0.45], q: ${JSON.stringify(b.q.map(v => +v.toFixed(3)))} };\n`);
console.log('平均', (t / N).toFixed(1), '秒', GENE.map((n, i) => n + b.g[i].toFixed(2)).join(' '));
