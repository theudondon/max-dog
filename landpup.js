// Every breed as a real puppy, in the trial (Pup.on, end.js). Made by lands/dogs/pack.py from landpup.src.js: change it there.
// Only the puppy you have is fetched: pups/<breed>.js, about 9 KB on its way. A breed that has no pictures yet keeps the made puppy (Pup.cut).
// He never goes on the big sheet himself, only what he wears: Make.pups holds his pictures, dress() reads them from there.
window.LandPup = (() => {
  const HAVE = new Set('akita beagle bernard bloodhound bulldog cliff cocker collie coton dachshund doberman elk golden husky inuit jindo kees labrador newfoundland pitbull poodle pug pyr ridge rottweiler saluki shihtzu tan thai water xolo'.split(' ')), V = document.currentScript.src.split('?')[1] || '', got = {}, asked = {}; let now = '', n = 0;
  function add(id, C, A, P) {
    C = C.split(' '); const at = Object.fromEntries([...A].map((l, i) => [l, [...[0, 2, 4].map(j => parseInt(C[i].slice(j, j + 2), 16)), 255]]));
    got[id] = Object.entries(P).map(([k, [w, m, s]]) => { const L = [...s]; return [k.startsWith('a-') ? 'a-mp-' + k.slice(2) : 'mp-' + k, m, { w, h: L.length / w, d: L.map(q => q === ' ' ? null : at[q]) }]; }); n++;
  }
  // fetch one breed. Without a connection the made puppy stays, and it is asked for again the next time
  const load = id => got[id] || !HAVE.has(id) ? Promise.resolve(!!got[id]) : asked[id] ||= new Promise(ok => { const s = document.createElement('script'); s.src = `pups/${id}.js${V && '?' + V}`; s.onload = () => ok(true); s.onerror = () => { asked[id] = null; s.remove(); ok(false); }; document.head.append(s); });
  function put(id) { if (now === id) return; Make.forget?.('mp-'); const R = ATLAS.r, M = ATLAS.mid; for (const k in Make.pups) { delete Make.pups[k]; delete R[k]; delete M[k]; } for (const [k, m, q] of got[id]) { Make.pups[k] = q; R[k] = [0, 0, q.w, q.h]; M[k] = m; } now = id; }
  if (window.Pup) {
    const dress = Make.dress, cut = Pup.cut, key = Craft.wearKey, ofPre = p => Object.values(BREED).find(b => b.pre === p)?.id;
    Make.dress = (p, ...a) => { const id = Pup.on && ofPre(p); if (id && got[id]) { put(id); return dress('mp-', ...a); } if (id && HAVE.has(id)) load(id).then(ok => ok && Home.ready.then(() => Home.suit())); return dress(p, ...a); };
    Pup.cut = (L, MID, p) => p === 'mp-' ? undefined : cut(L, MID, p); Craft.wearKey = q => key(q) + '|' + (Pup.on ? n : '');
    if (Pup.on) load(breed().id);
  }
  return { add, load, have: id => HAVE.has(id), got: id => !!got[id] };
})();
