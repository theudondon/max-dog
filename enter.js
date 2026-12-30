// Tap a building and he goes in (note, 30 Dec 2026): the 15 places of lands.js, and your own house, on the map. In the garden the walls and the roof of the house do what the front door did (edits/enter.py, world.js).
// Names come first, and an animal, a plane or a boat when the finger is right on it. He runs to the door, and what is too far or behind something he skips in the dark moment of the door.
const Enter = window.Enter = (() => {
  const X = Home.X, K = Home.kit; let going = null;
  // what a tap may touch: [x1, z1, x2, z2, how high], from the middle of the building. The others: their biggest wall
  const REG = { igloo: [-58, -66, 58, 76, 54], hare: [-108, -72, 108, 0, 54], ring: [-62, -52, 92, 50, 96], cave: [-92, -64, 92, 26, 104], 'cave-b': [-92, -64, 92, 26, 104], bats: [-70, -52, 70, 20, 80], stilt: [-75, -58, 75, 62, 120], tent: [-104, -50, 104, 24, 62], mill: [-60, -58, 60, 60, 176] };
  const region = o => REG[o.id] || (([a, b, c, d]) => [a - 8, b - 8, c + 8, d + 8, o.I.size[1]])(o.I.boxes[0]);
  // is the point in the shape round these corners?
  function hit(P, x, y) {
    if (P.some(q => !q.on)) return false; P.sort((a, b) => a.x - b.x || a.y - b.y); const half = L => { const H = []; for (const p of L) { while (H.length > 1 && (H.at(-1).x - H.at(-2).x) * (p.y - H.at(-2).y) - (H.at(-1).y - H.at(-2).y) * (p.x - H.at(-2).x) <= 0) H.pop(); H.push(p); } H.pop(); return H; }, H = [...half(P), ...half([...P].reverse())];
    return H.length > 2 && H.every((a, i) => { const b = H[(i + 1) % H.length]; return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= 0; });
  }
  const corners = (G, at, [a, b, c, d, h], floor) => [[a, b], [a, d], [c, b], [c, d]].flatMap(([u, w]) => { const q = at(u, w), g = floor - G.heightAt(q); return [G.screen(q, g), G.screen(q, g + h)]; });
  function home(G, x, y) {
    if (!World3.rooms?.length || G.st.z > .6) return false; const V = (u, w) => new G.V(...G.appDir(u, w)), L = World3.rooms; if (V(30, 0).dot(G.st.F) < .97) return false;
    if (!L.some(r => hit(corners(G, V, [r.x1 - 5, r.z1 - 5, r.x2 + 5, r.z2 + 5, 150], G.heightAt(V(30, 0))), x, y))) return false; if (Sea.ride) Sea.out(true); return X.goHome?.() || false;
  }
  // right on somebody: him, an animal or a dog that lives there, a plane
  function body(G, x, y) { const n = (d, h) => { const q = G.screen(d, h); return q.on && Math.hypot(q.x - x, q.y - y) < 12; }; if (n(G.dog.d, 14)) return true; for (const a of Herd.list()) if (a.d && a.n && !a.n.startsWith('em-') && a.d.dot(G.st.F) > .97 && n(a.d, Math.max(0, a.h - G.heightAt(a.d)) + 12)) return true; for (const q of window.Plane?.planes || []) if (q.d.dot(G.st.F) > .97 && n(q.d, 12)) return true; return false; }
  function tap(x, y) {
    const G = Planet.G; if (!G || G.st.fly || G.lands?.room || G.lands?.busy || window.Plane?.on || window.Sub?.on || window.Race?.going || window.Help?.on || window.Mates?.now || body(G, x, y)) return false; if (home(G, x, y)) return true;
    if (!G.lands || G.st.z > .5) return false; let best = null, m = 1e9; for (const o of G.lands.L) { if (!o.in || o.D.dot(G.st.F) < .97) continue; if (!hit(corners(G, (u, w) => G.lands.by(o, u, w), region(o), o.h), x, y)) continue; const l = o.D.distanceTo(G.st.F); if (l < m) { m = l; best = o; } } if (!best) return false;
    if (Sea.ride) Sea.out(true); const [a, b] = best.I.door; going = { o: best, d: G.lands.by(best, a, b + 6), t: 0 }; going.l = going.d.distanceTo(G.st.F) * G.R; if (G.st.z > .36) G.st.zt = .32; for (let i = 0; i < 3; i++) G.bit('star', (Math.random() - .5) * 20, 26, (Math.random() - .5) * 16, 12, .7); if (S.sound !== false) MiniGames.api.beep(620, .09, 'sine', .05, 880); return true;
  }
  function step(dt) {
    const G = Planet.G; if (!going || !G) return; const g = going, e = g.d.clone().sub(G.st.F).multiplyScalar(G.R), x = e.dot(G.dog.rt), y = e.dot(G.st.T), l = Math.hypot(x, y); g.t += dt;
    if (G.hand.n || G.st.fly || G.lands.room || G.lands.busy) { going = null; return; }
    if (l < 22 || g.t > 1.5) { going = null; G.st.vx = G.st.vy = 0; G.lands.go(g.o.id, 1); return; } const q = Math.max(150, g.l / .9) / G.R; G.st.vx = x / l * q; G.st.vy = y / l * q;
  }
  { const s = Sea.step; Sea.step = (dt, ...q) => { step(dt); return s(dt, ...q); }; }
  return { tap, step, region, get going() { return going?.o.id || ''; } };
})();
