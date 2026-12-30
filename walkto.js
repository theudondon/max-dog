// Tap a spot and he walks there (note, 30 Dec 2026): on the map at every zoom, and in the garden. Whatever you can already tap (a name, an animal, a door, a boat) keeps its own tap; this is for the open ground.
// On the map he goes straight at it and feels his way round what is solid; in the garden he takes the paths of World3.route. A small ring shows where. A finger on the screen, a door or a flight ends it.
const WalkTo = window.WalkTo = (() => {
  const X = Home.X, K = Home.kit; let go_ = null;
  const blip = () => { if (S.sound !== false) MiniGames.api.beep(520, .07, 'sine', .04, 700); };
  const top_ = () => Math.max(0, -document.getElementById('stage').offsetTop);
  // the spot on the ball under a point of the screen: from where he stands, closer and closer. Next to the ball there is nothing
  function under(G, x, y) {
    const d = G.st.F.clone(), at = q => G.screen(q, G.heightAt(q)); let s = at(d);
    for (let i = 0; i < 24; i++) {
      const ex = x - s.x, ey = y - s.y; if (Math.hypot(ex, ey) < 1.5) return s.on ? d : null;
      const a = G.dog.rt.clone().addScaledVector(d, -G.dog.rt.dot(d)).normalize(), b = d.clone().cross(a), e = Math.min(.004, .02 / Math.max(.02, G.at().scale)), A = at(d.clone().addScaledVector(a, e).normalize()), B = at(d.clone().addScaledVector(b, e).normalize());
      const ax = (A.x - s.x) / e, ay = (A.y - s.y) / e, bx = (B.x - s.x) / e, by = (B.y - s.y) / e, D = ax * by - ay * bx; if (Math.abs(D) < 1e-6) return null; let u = (ex * by - ey * bx) / D, w = (ax * ey - ay * ex) / D; const l = Math.hypot(u, w), m = Math.min(1, .3 / l); d.addScaledVector(a, u * m).addScaledVector(b, w * m).normalize(); s = at(d);
    }
    return Math.hypot(x - s.x, y - s.y) < 6 && s.on ? d : null;
  }
  const busy = G => G.st.fly || G.lands?.room || G.lands?.busy || window.Plane?.on || window.Sub?.on || window.Race?.on || window.Help?.on || window.Mates?.now || window.Enter?.going;
  function tap(x, y) {
    const G = Planet.G; if (!G || busy(G)) return false; const d = under(G, x, y); if (!d) return false; const l = d.angleTo(G.st.F) * G.R; if (l < 10) return false;
    go_ = { d, l, v: Math.max(170, l / 4), t: 0, near: l, look: 0, side: 0, till: 0, tries: 0 }; if (X.card) X.mapCard(0); blip(); return true;
  }
  const stop = G => { go_ = null; if (G) G.st.vx = G.st.vy = 0; };
  function step(dt) {
    const G = Planet.G; if (!go_) return; if (!G || !K.gl.on || G.hand.n || busy(G)) { go_ = null; return; }
    const g = go_, e = g.d.clone().sub(G.st.F).multiplyScalar(G.R), x = e.dot(G.dog.rt), y = e.dot(G.st.T), m = Math.hypot(x, y) || 1, l = g.d.angleTo(G.st.F) * G.R; g.t += dt; g.look += dt;
    if (l < Math.max(7, g.v * dt * 1.1) || g.t > 14) return stop(G);
    // not getting nearer: something solid. First to one side, then to the other, and after a few times he stays
    if (g.look > .35) { if (g.near - l < g.v * .35 * .2 && g.t > g.till) { if (++g.tries > 7) return stop(G); g.side = (g.tries % 2 ? 1 : -1) * (g.tries > 4 ? 1.9 : 1.25); g.till = g.t + .35 + g.tries * .12; } g.look = 0; g.near = l; } const a = g.t < g.till ? g.side : 0, c = Math.cos(a), s = Math.sin(a), q = Math.min(g.v, Math.max(120, l * 4)) / G.R;
    G.st.vx = (x * c - y * s) / m * q; G.st.vy = (x * s + y * c) / m * q;
  }
  { const s = Sea.step; Sea.step = (dt, ...q) => { step(dt); return s(dt, ...q); }; }
  // in the garden and round it. i: what is under the finger (0: the ground), p: where, in the squares of the picture
  function ground(i, p) {
    if (!p || K.out !== 2 || K.mode !== 'garden' || S.tab !== 'dog' || K.gl.on || X.edit || window.Edit?.on || K.busy === 'swim' || X.swim || K.asleep() || K.fly || Tour_() || i && i < 60 && i !== 28 && i !== 39) return false;
    const g = K.E.ground(p.x, p.y); if (!g || Math.hypot(g.x - K.d.x, g.z - K.d.z) > 1500) return false; const q = World3.near(g.x, g.z); if (!q || Math.hypot(q.x - K.d.x, q.z - K.d.z) < 14 || Math.hypot(q.x - g.x, q.z - g.z) > 160) return false;
    blip(); K.walkTo(q); at = q; watch(); return true;
  }
  let at = null; const watch = () => { if (!at) return; if (!K.way || K.out !== 2 || K.gl.on || Math.hypot(K.d.x - at.x, K.d.z - at.z) < 12) { at = null; return; } requestAnimationFrame(watch); };
  return { tap, ground, under, stop, get on() { return !!(go_ || at); } };
})();
