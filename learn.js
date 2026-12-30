// The Learn page: your run of days at the top, five mixed questions a day, then the subjects with a bar for each
const runOf = (k = who()) => { const s = stat(k); return s.ls ||= { last: '', run: 0, best: 0, days: [], n: 0 }; };
const dayN = (d = 0) => { const t = D.today(); return D.key(new Date(t.getFullYear(), t.getMonth(), t.getDate() + d)); };
const alive = () => { const l = runOf(); return [dayN(), dayN(-1)].includes(l.last) ? l.run : 0; };
// after a lesson: true if the run of days got longer
function studied() {
  const l = runOf(), h = dayN(); l.n++; if (l.last === h) return false; l.run = l.last === dayN(-1) ? l.run + 1 : 1; l.best = Math.max(l.best, l.run); l.last = h; l.days = [...l.days, h].slice(-120); return true;
}
// the last seven days, today at the end
const week = () => { const l = runOf(); return `<div class="wk" role="img" aria-label="${l.days.filter(k => k > dayN(-7)).length} of the last 7 days">${[-6, -5, -4, -3, -2, -1, 0].map(d => { const k = dayN(d), g = l.days.includes(k); return `<span class="${g ? 'g' : ''}${d ? '' : ' now'}"><i>${g ? ic('tick') : ''}</i>${'SMTWTFS'[D.of(k).getDay()]}</span>`; }).join('')}</div>`; };
const flame = (n, k = 3) => `<img class="sq${n ? '' : ' off'}" src="${Skin.art('fire')}" alt="" style="width:${15 * k}px;height:${17 * k}px">`;
function runCard(grew) { const n = alive(); return `<div class="card run${grew ? ' grew' : ''}"><div class="rtop">${flame(n)}<div><b>${n}</b><p>${n === 1 ? 'day' : 'days'} in a row${grew ? '. It just grew!' : ''}</p></div></div>${week()}</div>`; }
// five questions out of the lessons that are done, a new five each day
function mixed() {
  const M = marks(), L = LESSONS.flatMap((l, i) => i in M ? l.q : []), h = [...dayN()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7 + runOf().n), q = L.map((x, i) => [((i + 1) * 2654435761 ^ h) >>> 0, x]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]);
  return { name: 'Quick five', pose: 'bow', bg: '#e2c878', teach: 'Five questions from the lessons you have done.', q };
}
// trophies (round 24): one for each lesson, a larger one when all lessons of a subject are done. Counted from the lessons themselves, so none can get lost
const lessonsOf = k => k === 'kid' ? S.kidLearn : k === 'you' ? S.learn : {}, wonSubject = (M, L) => L.every(i => i in M), trophies = k => { const M = lessonsOf(k) || {}; return Object.keys(M).length + TOPICS.filter(q => wonSubject(M, q[3])).length; };
const cup = (on_, z = 3) => `<img class="sq" src="${Skin.art(on_ ? 'trophy' : 'trophy-off')}" alt="${on_ ? 'Trophy' : ''}" style="width:${11 * z}px;height:${12 * z}px">`, bigCup = (on_, z = 3) => `<img class="sq" src="${Skin.art(on_ ? 'cup' : 'cup-off')}" alt="${on_ ? 'Large trophy' : ''}" style="width:${18 * z}px;height:${20 * z}px">`;
const opensGame = n => { const k = Object.keys(Steps.OPENS).find(k => Steps.OPENS[k] === n); return k && !Steps.open(k) ? Steps.NAME[k] : ''; };
const winsLine = n => { const g = opensGame(n); return `<p class="mut" style="margin-top:9px">You win a trophy and ${COINS.lesson} coins.${g ? ` It opens a game: ${g}.` : ''}</p>`; };
// the first time a lesson is done. Called when it stands in the marks
function trophyWon(n) {
  const M = marks(), T = TOPICS.find(q => q[3].includes(n)), big = T && wonSubject(M, T[3]), c = COINS.lesson + (big ? COINS.subject : 0); stat().coins += c;
  return `<div class="card won"><span>${big ? bigCup(1, 3) : cup(1, 5)}</span><div><p>${big ? 'A large trophy' : 'A trophy'}</p><h2>${big ? `${T[0]}: all done` : LESSONS[n].name}</h2><p class="coins">+${c}${Home.coin()}</p></div></div>`;
}
const trophyShelf = k => { const M = lessonsOf(k), n = trophies(k); return `<h3 class="gh" style="margin-top:27px">Trophies<span>${n} of ${LESSONS.length + TOPICS.length}</span></h3><p class="mut">One for every lesson, a large one for a finished subject.</p><div class="cups">${TOPICS.map(([name, , , L]) => `<div class="cupr"><span class="cb">${bigCup(wonSubject(M, L), 2)}</span><div><b>${name}</b><span class="cl">${L.map(i => cup(i in M, 2)).join('')}</span></div></div>`).join('')}</div>`; };
TABS.learn[4] = function learnPage() {
  const M = marks(), n = alive(), l = runOf(), nx = LESSONS.findIndex((_, i) => !(i in M)), done = Object.keys(M).length, today_ = l.last === dayN(), pts = L => L.reduce((a, i) => a + (M[i] || 0), 0), all = L => L.reduce((a, i) => a + LESSONS[i].q.length, 0);
  const say_ = today_ ? 'Done for today. Come back tomorrow.' : n ? 'One lesson today keeps it going.' : l.best ? `Your best is ${l.best}. Start again today.` : 'One lesson a day makes it grow.';
  const go_ = nx >= 0 ? `<button class="go" data-l="${nx}">${done ? 'Next lesson' : 'Start the first lesson'}</button>` : '', five = done ? `<button class="${nx < 0 ? 'go' : 'two'}" id="five">Quick five</button>` : '';
  main.innerHTML = `<div class="pad"><h1>Learn</h1><div class="card run"><div class="rtop">${flame(n)}<div><b>${n}</b><p>${n === 1 ? 'day' : 'days'} in a row</p></div><div class="best"><b>${l.best}</b><p>best</p></div></div>${week()}<p class="mut">${say_}</p></div>
    <div class="${go_ && five ? 'pair ' : ''}lgo">${go_}${five}</div>${window.Rank && S.adv ? Rank.card(1) : ''}
    <div class="card teach">${cup(trophies(who()) > 0, 4)}<div><h3>${trophies(who())} of ${LESSONS.length + TOPICS.length} trophies</h3><p class="mut">One for every lesson. A finished subject wins a large one.</p></div></div><h2>Subjects</h2>${TOPICS.map(([name, pose, bg, L], t) => { const p = pts(L), a = all(L), d = L.filter(i => i in M).length; return `<details class="fold topic" data-fold="t${t}"${folds['t' + t] ? ' open' : ''}><summary><span class="p" style="background:${Skin.css(bg)}"><img class="sq" src="${pic(S.dog, pose)}" alt=""></span><span class="who">${name}<span class="bar" role="img" aria-label="${p} of ${a}"><i style="width:${p / a * 100}%"></i></span><small>${p === a ? 'You know it all' : d ? `${p} of ${a} right first time` : `${L.length} lessons, 2 minutes each`}</small></span>${d === L.length ? bigCup(1, 2) : '<span class="plus" aria-hidden="true"></span>'}</summary><div class="in"><div class="group">${L.map(i => `<button class="row" data-l="${i}"><div class="t"><b>${LESSONS[i].name}</b><span class="s">${LESSONS[i].about}</span></div><span class="rt">${cup(i in M, 2)}<span class="stars" aria-label="${i in M ? `${M[i]} of ${LESSONS[i].q.length}` : 'Not done yet'}">${LESSONS[i].q.map((_, j) => `<i class="${j < (M[i] || 0) ? 'on' : ''}"></i>`).join('')}</span></span></button>`).join('')}</div></div></details>`; }).join('')}
    <p class="mut small" style="margin-top:18px">Draft lessons. A vet needs to check them before anyone relies on them.</p></div>`;
  on('[data-l]', b => lesson(Number(b.dataset.l)), main); bind('five', () => lesson('mix')); bindFolds();
};
