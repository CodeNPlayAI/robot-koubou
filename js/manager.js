// 監督AI。部品づくり、設備、設計、作戦を決める。設計は、設計係の試算（本物の模擬試合）で選ぶ。
import { PART, ROOM, PLAN, SLOT, DIV, DES, DRL } from './data.js';
import { kg } from './phys.js';
import { SHOP } from './sim.js';
export class Manager {
  constructor(s) { this.s = s; this.wait = 1; this.say = '工房をひらきます'; this.why = ''; }
  talk(a, b = '') { if (a !== this.say) { this.say = a; this.why = b; this.s.on({ e: 'say' }); } }
  /** 次に作る物の候補 */
  want() { const s = this.s, o = s.own, L = [], add = (v, k, y, room) => { const c = room ? ROOM[k].c[s.room[k] + 1] : s.cost(k); if (c && !(room ? s.whyRoom(k) : s.why(k) && !/ふさがって/.test(s.why(k)))) L.push({ v, k, c, room, y }); };
    for (const [i, k] of ['wheel', 'light', 'plate', 'fast', 'batt', 'chip'].entries()) if (!o[k]) add(30 - i, k, 'まずは一台分をそろえます'); if (!s.d) return L.sort((a, b) => b.v - a.v);
    const n = p => Object.keys(o).filter(k => PART[k].s === p && !PART[k].free).length, use = k => s.d && Object.values(s.d).some(x => x[0] === k), max = s.room.desk + 1; const few = p => Math.max(0, 1 + Math.min(2, s.div) - n(p)) * 1.5; const base = { hammer: 7, mid: 9, tread: 7.4, torque: 6.6, scoop: 6.8, flip: 5.6, spin: 5.2, walk: s.div === 0 && s.week > 2 || s.div === 1 ? 7.8 : 4.6, claw: 5, omni: 3.6, heavy: s.div > 0 ? 7 : 1, jump: 6.4, anchor: 6, boost: 6.2, smoke: 4.8 }; for (const k in base) if (!o[k]) add(base[k] + few(PART[k].s), k, `${PART[k].d}。相手に合わせて選べます`);
    for (const k in o) if (!PART[k].free && o[k] < Math.min(3, max)) add((use(k) ? 8 : 5) - (o[k] - 1) * .6 + (/chip|batt/.test(k) ? -.3 : 0), k, '使っている部品を、一段良くします'); const rm = { desk: 8.9, gym: 6.3, shop: 6, elec: 5.2 }; for (const r in rm) if (s.room[r] <= s.div) add(rm[r] - .8 + (s.div - s.room[r]) * 1.2, r, ROOM[r].d, 1); return L.sort((a, b) => b.v - a.v); }
  tick(dt) { this.wait -= dt; if (this.wait > 0) return; this.wait = 1.2; const s = this.s; if (s.phase !== 'week') { this.talk(s.phase === 'match' ? `${s.m?.o.team}との試合です` : '一季が終わりました', s.phase === 'match' ? 'あとは、ロボットの頭脳にまかせます' : ''); return; }
    if (!s.d && !s.asm) { const d = { leg: ['wheel', 1], body: ['light', 1], front: ['plate', 1], motor: ['fast', 1], batt: ['batt', 1], head: ['chip', 1], ride: ['std', 1], aux: ['none', 1] }; if (!s.can(d)) { s.fit(d); this.talk('初号機を組み立てます', 'ねじ一本ずつ、確かめながら'); return; } }
    for (const w of this.want()) { if (!w.room && s.why(w.k)) continue; if (s.money >= w.c) { if (w.room ? s.grow(w.k) : s.build(w.k)) { this.talk(w.room ? `${ROOM[w.k].n}を広げます` : `${PART[w.k].n}を作ります`, w.y); return; } } else if (w.v > 6) { if (!this.idle) this.talk(`${w.room ? ROOM[w.k].n : PART[w.k].n}の資金をためています`, `あと ${Math.ceil(w.c - s.money)}`); break; } }
    if (s.lk) { const T = s.train, k = s.wt / DRL; this.talk(k < .28 ? '八つの動きを、一つずつ試しています' : k < .8 ? '場面ごとに、動きを選び分ける特訓です' : '試合前の仕上げです', `${s.opp.bot}を想定した模擬試合 ${T.g}番目${T.h.length ? `。勝率 ${Math.round(T.r * 100)}%` : ''}`); return; }
    if (s.d && !s.asm) { const A = s.adv, left = DES - s.wt; if (!A && s.wt > 4) { s.consult(); this.talk(`${s.opp.bot}に勝てる設計を試算しています`, '手持ちの部品の組み合わせを、模擬試合で比べます'); return; }
      if (A && !A.run && !A.used) { A.used = 1; const b = A.L[0], c = A.L.find(x => Object.keys(SLOT).every(k => x.d[k][0] === s.d[k][0] && x.d[k][1] === s.d[k][1])); if (b && (!c || b.w / b.n > c.w / c.n + .12 || s.can(s.d)) && s.fit(b.d)) { this.talk(`${PART[b.d.front[0]].n}、車高は${PART[b.d.ride[0]].n}で組みます`, `特訓前の勝率は${Math.round(b.w / b.n * 100)}%。ここから動きを磨きます`); return; } }
      if (left <= 0 && A && !A.run) { const m = kg(s.d) / s.D.kg, p = m > .85 ? (s.d.motor[0] === 'torque' ? 'press' : 'wait') : s.d.leg[0] === 'omni' ? 'flank' : s.D.floor === 'ice' ? 'press' : 'rush'; if (p !== s.plan && Math.random() < .7) s.setPlan(p); this.talk('この機体で出場します', `ここからは、${s.bot}${s.gen}号の動きを磨きます`); s.lock(); return; } if (A?.used) this.talk('部品づくりを進めています', '時間になったら、出場機体を確定します'); }
  }
}
