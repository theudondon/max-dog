// In and out of the water without a cut (note, 30 Dec 2026): the camera follows him down through the surface, and up again. He stays in the middle.
// The world (globe.js) and the sea below (its deep part) are two drawings. While he goes through the surface both are made with the same camera, and the line of the water, where it crosses the glass, says which one you see.
// Water.dive(act): act = { pos: () => [s, x, y] in the sea, step(dt), paint(dt) (ends with D.draw), under() }. Water.rise(out): up again; out() when he is at the top. Water.skin(D): the look of the sea, after the dolphin game.
const Water = window.Water = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), K = 1.75, LENS = 210;   // K: how big he is drawn below. LENS: how far before the glass the line of the water is seen
  let G = null, D = null, act = null, phase = '', m = 0, t = 0, clear = 0, room = 0, rt = null, quad = null, last = 0, done = null, skinned = false, k0 = 1;

  /* ---------- the look: turquoise at the top, blue below, bright coral and plants in groups ---------- */
  function skin(d) {
    if (skinned) return; skinned = true; const C = d.course, n2 = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
    const BRIGHT = [['#ff8a4a', '#ffc04a', '#5fd6a0', '#ff5f88'], ['#ff4f80', '#ffa02e', '#c070f0', '#ff6a3a', '#ff7fa8', '#ffc83a', '#2fc8b4'], ['#ff6a3a', '#ffc83a', '#ff4f80', '#4fc8d8'], ['#c070f0', '#ff6a3a', '#ff5f88', '#ffc04a', '#2fc8b4'], ['#8fd8ff', '#c0a8ff', '#ff9ccc', '#eafaff']].map(q => q.map(hex)), SOFT = new Set(['branch', 'brain', 'table', 'tubes', 'fan']);
    const pick = (s, x) => { const L = BRIGHT[C.zoneAt(s)]; return L[n2(s * .013 + 3, x * .017) * L.length | 0]; };
    for (const q of C.items) if (SOFT.has(q.k)) q.tint = pick(q.s, q.x);
    // groups that grow together, close to where he swims
    const KIND = [['kelp', 'kelp', 'fan', 'brain', 'branch'], ['branch', 'brain', 'table', 'tubes', 'fan', 'branch'], ['tubes', 'brain', 'fan', 'branch'], ['branch', 'fan', 'brain', 'tubes', 'kelp'], ['brain', 'fan', 'tubes']];
    for (let s = -1500, i = 0; s < d.LEN + 3000; s += 92, i++) { const w = C.wide(s), x0 = (n2(i, 5) * 2 - 1) * w * .92; if (C.ridges.some(q => s > q.s - 420 && s < q.e + 260) || C.jets.some(q => Math.abs(q.s - s) < 200 && Math.abs(q.x - x0) < 260)) continue; const L = KIND[C.zoneAt(s)], n = 2 + (n2(i, 9) * 4 | 0); for (let j = 0; j < n; j++) { const k = L[n2(i, j + 20) * L.length | 0], a = n2(i, j + 40) * 6.28, o = 50 + n2(i, j + 60) * 95, S_ = s + Math.sin(a) * o, x = x0 + Math.cos(a) * o; C.items.push({ k, s: S_, x, y: C.ground(S_, x) - 7, z: k === 'kelp' ? .55 + n2(i, j) * .9 : .55 + n2(i, j) * .95, r: 0, h: 0, a, low: 1, tint: k === 'kelp' ? [1, 1, 1] : pick(S_ + j * 40, x) }); } }
    C.items.sort((a, b) => a.s - b.s);
  }

  /* ---------- the camera ---------- */
  const inv = (a, b, v) => a + (b - a) * v, kap = () => K / Math.max(.5, G.dog.sz);
  // the camera of the sea, on its way between how the world is seen (m = 0) and how the sea is seen (m = 1)
  function hook(c, mid, fwd, w, h, v) {
    if (!phase || !G || m >= 1) return; const [s, x, y] = act.pos(), P = D.course.pos(s, x, y), e = ease(m), k = k0, st = G.st, off = c.position.clone().sub(mid), d1 = off.length(), p1 = Math.acos(cl(off.y / d1, -1, 1)), f1 = Math.tan(c.fov * Math.PI / 360), f0 = Math.tan(18 * Math.PI / 180) * h / v.h, d0 = st.D * k, p = inv(st.P, p1, e), dist = Math.exp(inv(Math.log(d0), Math.log(d1), e)); mid.lerp(P, 1 - e);
    const lift = 26 * k * (1 - e); c.position.copy(mid).addScaledVector(fwd, -Math.sin(p) * dist); c.position.y = mid.y + lift + Math.cos(p) * dist; const at = mid.clone(); at.y += lift; c.lookAt(at); c.fov = Math.atan(inv(f0, f1, e)) * 360 / Math.PI;
  }
  // where he is in the sea, the camera of the world sinks as far
  function follow() { const y = act.pos()[2], st = G.st; k0 = kap(); st.alt = Math.min(0, (y - D.TOP) / k0); st.hg = G.heightAt(st.F) + st.alt; }
  function shore() { const F = G.st.F, e = new G.V(F.z, 0, -F.x).normalize(), n = F.clone().cross(e); let best = 1600; for (let a = 0; a < 16; a++) for (let l = 60; l < best; l += 60) if (!G.wetAt(F.clone().addScaledVector(e, Math.cos(a * .3927) * l / G.R).addScaledVector(n, Math.sin(a * .3927) * l / G.R).normalize())) { best = l; break; } return best; }
  function make() {
    if (quad) return; const q = D.kit; rt = new q.RT(4, 4, { minFilter: 1003, magFilter: 1003, depthBuffer: true }); const u = { uD: { value: rt.texture }, uRes: { value: new q.V2(1, 1) }, uP: { value: new q.M4() }, uC: { value: new q.V3() }, uMe: { value: new q.V3() }, uT: { value: 0 }, uA: { value: 0 }, uR: { value: 1 }, uTop: { value: D.TOP }, uL: { value: LENS }, uTint: { value: new q.V3(.45, .86, .88) }, uCell: { value: 4 } };
    const mat = new q.Mat({ glslVersion: '300 es', uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; uniform sampler2D uD; uniform vec2 uRes; uniform mat4 uP; uniform vec3 uC, uMe, uTint; uniform float uT, uA, uR, uTop, uL, uCell; out vec4 o;
      float bay(vec2 p){ ivec2 q = ivec2(mod(floor(p / uCell), 4.)); int b[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.y * 4 + q.x]) + .5) / 16.; }
      float wave(vec2 p){ return sin(p.x * .021 + uT * 2.2) * 6. + sin(p.x * .052 - p.y * .03 - uT * 3.1) * 3.; }
      void main(){ vec2 g = (floor(gl_FragCoord.xy / uCell) + .5) * uCell, n = g / uRes * 2. - 1.; vec4 a = uP * vec4(n, -1., 1.), b = uP * vec4(n, 1., 1.); vec3 d = normalize(b.xyz / b.w - a.xyz / a.w), P = uC + d * uL; float s = P.y - uTop - wave(P.xz); vec3 c = texture(uD, gl_FragCoord.xy / uRes).rgb;
        if (s < 0.) { if (s > -5.) c = vec3(.96, 1., 1.); else if (s > -11.) c = mix(c, uTint, .75); else if (s > -34.) c = mix(c, uTint, .32); o = vec4(c, 1.); return; }
        if (d.y > -.01 || uC.y < uTop) discard; float l = (uC.y - uTop) / -d.y; vec2 h = uC.xz + d.xz * l; float r = distance(h, uMe.xz), k = uA * (1. - smoothstep(uR * .45, uR, r)) * smoothstep(.01, .16, -d.y); if (k < bay(g)) discard;
        vec2 q = floor(h / 7.) * 7.; float w = abs(sin(q.x * .02 + sin(q.y * .016 + uT) * 2.) + sin(q.y * .023 - uT * .8 + sin(q.x * .012) * 2.)); c = mix(c, uTint * .8, .2); if (w < .09) c = mix(c, vec3(1.), .45); if (s < 5.) c = vec3(.96, 1., 1.); o = vec4(c, 1.); }` });
    const mesh = new q.Mesh(new q.Plane(2, 2), mat); mesh.frustumCulled = false; const scene = new q.Scene(); scene.add(mesh); quad = { u, scene, mat };
  }

  /* ---------- down and up ---------- */
  const on = () => phase === 'in' || phase === 'out';
  function dive(a) { G = Planet.G; D = G.deep(); skin(D); make(); act = a; phase = 'in'; m = 0; t = 0; clear = 0; done = null; G.st.dip = 1; G.st.vx = G.st.vy = 0; G.st.fly = null; G.st.zt = cl(G.st.zt, .1, .15); room = shore(); D.reset(); D.view.hook = hook; D.view.yaw = D.view.pit = D.view.tun = D.view.far = 0; follow(); }
  function rise(f) { if (!phase || phase === 'up' || phase === 'out') return; done = f; phase = phase === 'in' ? 'out' : 'up'; t = 0; }
  // the world is drawn: now the sea, where you can see into it
  function over() {
    if (!on() || !D) return; const now = performance.now(), dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; const c = G.ren.domElement, w = c.width, h = c.height; if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    D.view.rt = rt; act.paint(dt); D.view.rt = null; const u = quad.u, cam = D.cam, [s, x, y] = act.pos(); u.uP.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert(); u.uC.value.copy(cam.position); D.course.pos(s, x, y, u.uMe.value); u.uRes.value.set(w, h); u.uT.value = now / 1e3 % 600; u.uA.value = clear; u.uR.value = room * k0; u.uCell.value = Math.max(2, Math.round(w / 260)); u.uTint.value.set(...D.kit.up()); const ac = G.ren.autoClear; G.ren.autoClear = false; G.ren.render(quad.scene, cam); G.ren.autoClear = ac;
  }
  // every picture of the world, from sea.js. true: he is going through the surface
  function step(dt) {
    if (!on()) return false; t += dt; G.st.vx = G.st.vy = 0; act.step(dt); follow(); const h = D.cam.position.y - D.TOP, y = act.pos()[2]; G.dog.how = hit ? G.dog.how : { hide: 1, cut: .1, dry: 1 }; if (!hit) G.dog.add = null;
    if (phase === 'in') { clear = Math.min(1, clear + dt * 3.2); if (y < D.TOP - 260) { m = Math.min(1, m + dt * .9); room *= 1 + dt * 2; } if (t > .15 && h < -LENS * .75) { phase = 'down'; G.sleep(true); act.under?.(); requestAnimationFrame(below); } }
    else { m = Math.max(0, m - dt * 1.4); if (y > D.TOP - 34) { clear -= dt * 3.4; if (!hit) { hit = true; top(); } } if (clear <= 0) stop(); }
    return !hit;
  }
  let hit = false; function top() { G.dog.how = null; done?.(); done = null; }
  // under water the world sleeps. The camera comes nearer, and goes back before he is at the top
  let was = 0; function below(n) {
    if (phase !== 'down' && phase !== 'up') { was = 0; return; } const dt = Math.min(.05, (n - was) / 1e3 || .016); was = n; m = cl(m + dt * (phase === 'down' ? .75 : -1.25), 0, 1); act.step(dt); act.paint(dt);
    if (phase === 'up' && m < .5 && D.cam.position.y > D.TOP - LENS * 1.25) { phase = 'out'; hit = false; clear = 1; room = shore(); G.st.zt = G.st.z = cl(G.st.z, .1, .15); follow(); last = 0; was = 0; G.sleep(false); return; } requestAnimationFrame(below);
  }
  function stop() { const p = phase, a = act; if (!p) return; phase = ''; act = null; const h_ = hit; m = 0; clear = 0; hit = false; if (D) { D.view.hook = null; D.view.rt = null; } if (G) { G.st.alt = 0; G.st.dip = 0; G.st.hg = G.heightAt(G.st.F); G.st.zt = Math.max(G.st.zt, .2); if (p === 'down' || p === 'up') G.sleep(false); if (!h_ && G.dog.how?.hide) G.dog.how = null; } a?.end?.(); }
  // for the pond at home, where the garden is a flat picture: the line of the water rises over the glass, and falls again
  function sweep(up, f) { const e = document.getElementById('planet'), t0 = performance.now(), L = 720; const go = n => { const u = ease(cl((n - t0) / L, 0, 1)), y = up ? 104 - 112 * u : -8 + 112 * u, P = []; for (let i = 0; i <= 26; i++) P.push(`${i / 26 * 100}% ${(y + Math.sin(i * .9 + n / 160) * 1.1 + Math.sin(i * .37 - n / 230) * 1.3).toFixed(2)}%`); e.style.clipPath = `polygon(${P.join()},100% 101%,0% 101%)`; if (n - t0 < L) requestAnimationFrame(go); else { if (up) e.style.clipPath = ''; f?.(); if (!up) setTimeout(() => { e.style.clipPath = ''; }, 260); } }; go(t0); }
  return { dive, rise, over, step, stop, skin, sweep, K, get on() { return !!phase; }, get mixing() { return on(); }, get phase() { return phase; }, get m() { return m; }, get info() { return { phase, m, clear, room, t }; } };
})();
