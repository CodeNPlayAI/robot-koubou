// 監督AIに任せて、世界一までの道のりを確かめる。node test/balance.mjs [回数]
import { Sim } from '../js/sim.js';
import { Manager } from '../js/manager.js';
let ok = 0; const N = +process.argv[2] || 2;
for (let k = 0; k < N; k++) { const s = new Sim(null, 100 + k), m = new Manager(s); while (s.done.length < 8 && s.t < 3 * 3600) { s.tick(.1); m.tick(.1); } if (s.done.length === 8) ok++; console.log(`${s.team} 目標${s.done.length}/8 ${s.season}季 ${s.wins}勝${s.losses}敗 部品${s.made} 約${Math.round(s.t / 60)}分`); }
if (ok < N) process.exit(1);
