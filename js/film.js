// 工房のあゆみ。約1分の振り返り映像の台本と、動画の録画・保存。
import { DIV } from './data.js';
const yen = n => Math.floor(n).toLocaleString();
export function honor(s) { const c = {}; for (const b of s.best) c[b.how] = (c[b.how] || 0) + 1; if (s.losses <= s.wins * .15) return ['無敵の工房', '数えるほどしか負けなかった、強い工房です']; if (s.season <= 6) return ['疾風の工房', 'またたく間に、頂まで駆け上がりました']; if (s.losses >= 14) return ['不屈の工房', '負けるたびに作り直し、頂に立ちました']; if (s.train.g > 260) return ['学びの工房', '数えきれない特訓が、強さになりました']; return ['手しごとの工房', 'ひとつずつの部品が、世界に届きました']; }
export function script(s, ending) { const by = d => s.best.filter(b => b.dv === d).sort((a, b) => b.w - a.w)[0], B = [0, 1, 2, 3].map(by).filter(Boolean), more = s.best.filter(b => !B.includes(b)).slice(0, Math.max(0, 3 - B.length)), h = honor(s), c = s.crew; return { name: s.team, ending, bouts: [...B, ...more].sort((a, b) => a.s - b.s).slice(0, 4), honor: h, line: s.bots.length > 1 ? `${s.bots.length}台が、工房の歴史です` : 'ここから、次の一台へ', last: `${s.bot}${s.gen}号と、${c.length}人の仲間`, crew: [c.map(m => m.n).slice(0, 3).join('、') + (c.length > 3 ? 'ほか' : ''), '削る人、つなぐ人、教える人'], open: { s: `${s.season}季の記録`, b: s.team, l: [] }, stats: { s: '工房が残したもの', b: `${s.wins}勝 ${s.losses}敗`, l: [`作った部品 ${s.made}個　歴代 ${s.gen}台`, `特訓 ${yen(s.train.g)}回　模擬試合 ${yen(s.bouts)}番`] }, fin: { s: ending ? 'この工房に贈る名は' : `${s.team}の称号`, b: h[0], l: [h[1], ending ? '遊んでくれて、ありがとう' : ''].filter(Boolean) } }; }

/** 画面と同じ内容を、文字も入れて録画する */
export class Recorder {
  static type() { if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return ''; return ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || ''; }
  constructor(src, sound) {
    this.src = src; const tall = src.clientWidth < src.clientHeight; const c = this.c = document.createElement('canvas'); c.width = tall ? 720 : 1280; c.height = tall ? 1280 : 720; this.x = c.getContext('2d'); this.tall = tall; this.x.fillRect(0, 0, c.width, c.height);
    const st = c.captureStream(30); if (sound) for (const t of sound.getAudioTracks()) st.addTrack(t); this.st = st; this.parts = []; const type = Recorder.type(); this.r = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 6e6, audioBitsPerSecond: 128000 }); this.ext = type.includes('mp4') ? 'mp4' : 'webm'; this.r.ondataavailable = e => { if (e.data.size) this.parts.push(e.data); }; this.r.start(1000);
  }
  stop() { return new Promise((ok, ng) => { const end = () => { this.st.getVideoTracks().forEach(t => t.stop()); const b = new Blob(this.parts, { type: 'video/' + this.ext }); b.size ? ok(b) : ng(new Error('empty')); }; if (this.r.state === 'inactive') return end(); this.r.onstop = end; this.r.onerror = ng; this.r.stop(); }); }
  wrap(t, w) { const x = this.x, out = []; let l = ''; for (const ch of t) { if (x.measureText(l + ch).width > w && l) { if (/[、。」）]/.test(ch)) { l += ch; continue; } out.push(l); l = ch; } else l += ch; } if (l) out.push(l); return out; }
  frame(cap, card, name) {
    const { x, c, src } = this, W = c.width, H = c.height, k = Math.max(W / src.width, H / src.height), w = src.width * k, h = src.height * k, D = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif', M = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif'; x.drawImage(src, (W - w) / 2, (H - h) / 2, w, h); x.textBaseline = 'top';
    const text = (t, X, Y, f, a = 'left') => { x.font = f; x.textAlign = a; x.fillStyle = '#fff'; x.shadowColor = 'rgba(5,30,36,.85)'; x.shadowBlur = 10; x.shadowOffsetY = 2; x.fillText(t, X, Y); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0; };
    if (card) { x.fillStyle = 'rgba(20,38,48,.55)'; x.fillRect(0, 0, W, H); const big = this.tall ? 62 : 80; x.font = `800 ${big}px ${D}`; const L = this.wrap(card.b, W * .88); x.font = `700 28px ${M}`; const R = card.l.flatMap(t => this.wrap(t, W * .88)); let y = H / 2 - (46 + L.length * big * 1.2 + 16 + R.length * 42) / 2; text(card.s, W / 2, y, `700 28px ${M}`, 'center'); y += 46; for (const t of L) { text(t, W / 2, y, `800 ${big}px ${D}`, 'center'); y += big * 1.2; } y += 16; for (const t of R) { text(t, W / 2, y, `700 28px ${M}`, 'center'); y += 42; } }
    else if (cap.a) { const P = this.tall ? 36 : 56, big = this.tall ? 44 : 50; x.font = `700 26px ${M}`; const B = cap.b ? this.wrap(cap.b, W - P * 2) : []; x.font = `800 ${big}px ${D}`; const L = this.wrap(cap.a, W - P * 2); let y = H - P - B.length * 38 - L.length * big * 1.22 - 58; x.font = `700 24px ${M}`; const tw = x.measureText(cap.k).width + 28; x.fillStyle = '#d2473a'; x.beginPath(); x.roundRect ? x.roundRect(P, y, tw, 40, 10) : x.rect(P, y, tw, 40); x.fill(); x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(cap.k, P + 14, y + 8); y += 52; for (const t of L) { text(t, P, y, `800 ${big}px ${D}`); y += big * 1.22; } y += 4; for (const t of B) { text(t, P, y, `700 26px ${M}`); y += 38; } }
    text('ロボット工房リーグ', W - 28, 24, `700 24px ${D}`, 'right');
  }
}
/** 動画を保存する。Claude の中では専用の保存機能、スマホでは共有画面、それ以外はダウンロード */
export async function saveVideo(blob, name, dl) {
  if (window.claude?.use) { const d = await dl; if (!d) throw { code: 'unavailable' }; return d.save({ filename: name, data: blob }); }
  const f = new File([blob], name, { type: blob.type }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
