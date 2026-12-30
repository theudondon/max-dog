// The colour looks for everything outside the room: names for colours in style.css (data-tone), pictures and the games here.
// Skin.set() after a change, Skin.art('coin') a picture, Skin.url(canvas), Skin.css('#abc123'), Skin.paint(g, canvas), Skin.v('--ink')
const Skin = (() => {
  // the four shades pictures are drawn in on pages. Dark looks start higher, so a black dog still shows
  const PIC = { green: ['#0f380f', '#306230', '#6f930f', '#d3e66a'], grey: ['#5a5a5a', '#8a8a8a', '#bdbdbd', '#f7f7f2'], ink: ['#17171a', '#6b6a66', '#b3ae9f', '#fbf9f0'], mint: ['#0a2229', '#2f6f66', '#6fb394', '#f0fbe8'], amber: ['#8a4300', '#b86000', '#e8912a', '#ffd88a'] };
  // hearts and needs: a full one stands out from the page, an empty one hardly does
  const NONE = { green: ['#7d9c12', '#87a614', '#8fae18', '#98b81c'], grey: ['#2e2e2e', '#3c3c3c', '#484848', '#585858'], ink: ['#a9a495', '#b9b4a4', '#c6c1b1', '#d3cebf'], mint: ['#86bfa2', '#95ccae', '#a3d6b8', '#b2e0c4'], amber: ['#4a2000', '#592800', '#6b3000', '#7d3a00'] }, DARK = ['grey', 'amber'], FULL = /^(s-heart|s-half|s-empty|(n-)?(poo|bone|drop|ball|paw)(-half|-empty)?)$/;
  function level(n) {
    const c = raw[n], P = PIC[tone], full = DARK.includes(tone) ? [P[1], P[3], P[3], P[3]] : [P[0], P[0], P[1], P[2]], q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const x = q.getContext('2d'); x.drawImage(c, 0, 0);
    const parts = /empty/.test(n) ? [[0, c.width, NONE[tone]]] : /half/.test(n) ? [[0, Math.round(c.width / 2), full], [Math.round(c.width / 2), c.width, NONE[tone]]] : [[0, c.width, full]];
    for (const [a, b, p] of parts) { const i = x.getImageData(a, 0, b - a, c.height); map(i.data, p); x.putImageData(i, a, 0); } return q.toDataURL();
  }
  const NAMES = ['g-dog', 'g-learn', 'g-today', 'g-you', 'coin', 'fire', 'max', 'today', 'learn', 'you', 'more', 'trophy', 'medal', 'trophy-off', 'medal-off', 'cup', 'cup-off', 'star', 'star-off', 's-heart', 's-half', 's-empty', 's-white', 'j-home', 'j-door', ...['poo', 'bone', 'drop', 'ball', 'paw', 'n-poo', 'n-bone', 'n-drop', 'n-ball', 'n-paw'].flatMap(k => ['', '-half', '-empty', '-white'].map(q => k + q))];
  const raw = {}, made = {}, vars = {}, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 + .03); let tone = '';
  const now = () => { try { const k = S.setup ? look().tone : 'full'; return k && k !== 'full' && TONES[k] ? k : ''; } catch { return ''; } };
  const lum = (a, b, c) => (a * .3 + b * .59 + c * .11) / 255;
  function map(d, P, dither, w) { const L = P.map(rgb), m = L.length - 1; for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const f = Math.min(1, Math.max(0, (lum(d[i], d[i + 1], d[i + 2]) - .1) * 1.22)) * m, p = i / 4, k = dither ? Math.min(m, Math.floor(f) + ((f % 1 - .5) * dither + .5 > BAY[(p / w & 3) * 4 + (p % w & 3)] ? 1 : 0)) : Math.round(f), o = L[k]; d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; } }
  function url(c) { c.urls ||= {}; if (c.urls[tone]) return c.urls[tone]; if (!tone) return c.urls[''] = c.toDataURL(); const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const x = q.getContext('2d'); x.drawImage(c, 0, 0); const i = x.getImageData(0, 0, q.width, q.height); map(i.data, PIC[tone]); x.putImageData(i, 0, 0); return c.urls[tone] = q.toDataURL(); }
  const own = {}, get_ = n => own[n] || raw[n];
  const put = (n, c) => { if (own[n] === c || !c && !own[n]) return; own[n] = c; for (const k in made) if (k.endsWith(n)) delete made[k]; }, size = n => { const c = get_(n); return c ? [c.width * 2, c.height * 2] : [30, 30]; };
  const art = n => own[n] ? url(own[n]) : tone && raw[n] ? FULL.test(n) ? made[tone + n] ||= level(n) : url(raw[n]) : PICS[n];
  function css(h) { if (!tone || !/^#[0-9a-f]{6}$/i.test(h)) return h; const P = PIC[tone].map(rgb), f = lum(...rgb(h)) * 3, i = Math.min(2, Math.floor(f)), t = f - i; return `rgb(${P[i].map((q, j) => Math.round(q + (P[i + 1][j] - q) * t)).join()})`; }
  // the finished picture of a game, in the same colours as the room. The bar at the top takes the colour of the pages
  // k: the dogs, people and things alone. They get a dark rim with a light line round it, and with two colours the picture behind them goes pale
  function clear(d, k, c, two) {
    const W = c.width, H = c.height, m = k.getImageData(0, 0, W, H).data, on = p => m[p * 4 + 3] > 99;
    for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) { const q = p * 4, near = (x && on(p - 1)) + (x < W - 1 && on(p + 1)) + (y && on(p - W)) + (y < H - 1 && on(p + W)); if (d[q] === 255 && d[q + 1] === 250 && d[q + 2] === 240 || d[q] === 227 && d[q + 1] === 216 && d[q + 2] === 189) continue; if (on(p)) { if (near < 4) for (let i = 0; i < 3; i++) d[q + i] *= two ? 0 : .3; } else if (near || two) for (let i = 0; i < 3; i++) d[q + i] = near ? 254 : 100 + d[q + i] * .58; }
  }
  function paint(g, c, k) { if (!tone) return; const i = g.getImageData(0, 0, c.width, c.height), d = i.data, bg = rgb(hex6(v('--bg'))), lo = rgb(hex6(v('--lo'))); const bar = []; if (k) clear(d, k, c, TONES[tone].c.length < 3); for (let p = 0; p < d.length; p += 4) { if (d[p] === 255 && d[p + 1] === 250 && d[p + 2] === 240) bar.push(p, 0); else if (d[p] === 227 && d[p + 1] === 216 && d[p + 2] === 189) bar.push(p, 1); } map(d, TONES[tone].c, TONES[tone].c.length < 3 ? 1.4 : 3, c.width); for (let k = 0; k < bar.length; k += 2) { const o = bar[k + 1] ? lo : bg, p = bar[k]; d[p] = o[0]; d[p + 1] = o[1]; d[p + 2] = o[2]; } g.putImageData(i, 0, 0); }
  const hex6 = h => h.length === 4 ? '#' + [...h.slice(1)].map(q => q + q).join('') : h;
  const v = n => vars[tone + n] ||= getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function set() { const k = now(), e = document.documentElement; e.classList.toggle('calm', S.calm === true); if (k === tone) return; tone = k; if (k) e.dataset.tone = k; else delete e.dataset.tone; }
  const ready = Promise.all(NAMES.map(n => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); raw[n] = c; ok(); }; i.onerror = ok; i.src = PICS[n]; }))).then(() => { if (tone && S.setup) render(); });
  return { set, art, put, size, url, css, paint, v, on: () => tone, ready };
})();

// the text style. Game: game letters everywhere. Clean: plain letters and round corners on My jobs, Learn, You and the settings (clean.css); Max's own tab, the world and the games keep the game letters
const Type = { now: () => look().text ?? 'clean', set() { const full = !!window.Full?.on, on = full || !!S.setup && Type.now() === 'clean', page = full || Menu.SOLID.includes(S.tab); $('menu').classList.toggle('clean', on); for (const e of [$('sheet'), $('note')]) e.classList.toggle('clean', on && page); document.documentElement.classList.toggle('plain', on && (page || Menu.ghost)); } };
