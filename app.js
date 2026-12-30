const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ls = (k, d) => localStorage.getItem('cpa.' + k) ?? d;
let lang = ls('lang', 'both'), theme = ls('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let sub = ls('sub', 'aaa');
const L = (en, vi) => lang === 'en' ? en : vi;              // interface text
const B = (en, vi) => lang === 'en' ? esc(en) : lang === 'vi' ? esc(vi) : `${esc(en)}<span class="vi">${esc(vi)}</span>`; // study content

const now = () => Date.now();
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const subj = () => SUBJECTS[sub];
const content = m => CONTENT[sub]?.[m] || { o: ['', ''], c: [], q: [] };

function xp(n) {
  const d = state.days[day()] ||= {};
  d[device] = (d[device] || 0) + n;
}
const xpOf = d => Object.values(state.days[d] || {}).reduce((a, b) => a + b, 0);
function streak() {
  let n = 0; const d = new Date();
  if (!xpOf(day(d))) d.setDate(d.getDate() - 1);
  while (xpOf(day(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// Cards: built-in ones from content/, plus the ones you add.
function cards(m) {
  const out = [];
  subj().modules.forEach((_, i) => content(i).c.forEach((c, j) =>
    out.push({ id: `${sub}/${i}/c${j}`, m: i, en: c[0], vi: c[1], den: c[2], dvi: c[3] })));
  for (const [id, v] of Object.entries(state.custom)) {
    const [s, mod, term, def, deleted] = v;
    if (s === sub && !deleted) out.push({ id, m: mod, en: term, vi: term, den: def, dvi: def, own: true });
  }
  return m == null || m === 'all' ? out : out.filter(c => c.m === +m);
}
const isDue = c => !state.cards[c.id] || state.cards[c.id][1] <= now();
const questions = m => content(m).q.map((q, j) => ({ id: `${sub}/${m}/q${j}`, m, q }));
const allQuestions = () => subj().modules.flatMap((_, i) => questions(i));

function progress(i) {
  const secs = subj().modules[i].sections;
  const read = secs.filter((_, j) => state.read[`${sub}/${i}/${j}`]?.[0]).length / secs.length;
  const qs = questions(i), cs = cards(i);
  const quiz = qs.length ? qs.filter(q => state.quiz[q.id]?.[0]).length / qs.length : 0;
  const card = cs.length ? cs.filter(c => (state.cards[c.id]?.[0] || 0) >= 3).length / cs.length : 0;
  return { read, quiz, card, all: .4 * read + .35 * quiz + .25 * card };
}
const readiness = () => Math.round(subj().modules.reduce((a, m, i) => a + m.weight * progress(i).all, 0));
const bar = p => `<div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div>`;
const modName = (m, i) => `Module ${i + 1}: ${B(m.title, m.vi)}`;
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

/* ---------- layout ---------- */
const NAV = [
  [null, [['', '🏠', 'Dashboard', 'Tổng quan']]],
  [['Learn', 'Học'], [['lessons', '📘', 'Lessons', 'Bài giảng'], ['flashcards', '🃏', 'Flashcards', 'Flashcards'], ['dictionary', '🔤', 'Dictionary', 'Thuật ngữ']]],
  [['Practice', 'Luyện'], [['practice', '🎯', 'Practice', 'Luyện tập'], ['exam', '⏱️', 'Mock exam', 'Thi thử']]],
  [['Progress', 'Tiến độ'], [['progress', '📈', 'Progress', 'Tiến độ'], ['settings', '⚙️', 'Settings & sync', 'Cài đặt & đồng bộ']]]
];

function layout(route) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = lang === 'en' ? 'en' : 'vi';
  $('#side').innerHTML = `<a class="brand" href="#/">CPA <span>Study Hub</span></a>
    <div class="subjects">${Object.entries(SUBJECTS).map(([id, s]) =>
      `<button data-sub="${id}" class="${id === sub ? 'on' : ''}" title="${esc(s.name)}">${s.code}</button>`).join('')}</div>
    <nav>${NAV.map(([g, items]) => (g ? `<div class="group">${L(...g)}</div>` : '') + items.map(([r, icon, en, vi]) =>
      `<a href="#/${r}" class="${r === route ? 'on' : ''}">${icon} ${L(en, vi)}</a>`).join('')).join('')}</nav>`;
  $('#top').innerHTML = `<button id="menu" aria-label="Menu">☰</button>
    <span class="title">${esc(L(subj().name, subj().vi))}</span>
    <button id="clock" title="${L('Study timer', 'Đồng hồ học')}">⏲ ${clockText()}</button>
    ${[['en', 'EN'], ['vi', 'VI'], ['both', 'EN+VI']].map(([k, t]) => `<button data-lang="${k}" class="${lang === k ? 'on' : ''}">${t}</button>`).join('')}
    <button id="theme" aria-label="Theme">${theme === 'dark' ? '☀️' : '🌙'}</button>`;
}

let clock = 0, clockId = null;
const clockText = () => `${String(Math.floor(clock / 60)).padStart(2, '0')}:${String(clock % 60).padStart(2, '0')}`;
function toggleClock() {
  if (clockId) { clearInterval(clockId); clockId = null; return; }
  clockId = setInterval(() => { clock++; const b = $('#clock'); if (b) b.textContent = '⏲ ' + clockText(); }, 1000);
}

/* ---------- pages ---------- */
const pages = {};

pages[''] = () => {
  const h = new Date().getHours();
  const hello = h < 12 ? L('Good morning', 'Chào buổi sáng') : h < 18 ? L('Good afternoon', 'Chào buổi chiều') : L('Good evening', 'Chào buổi tối');
  const exam = state.exam[sub]?.[0] || '';
  const left = exam ? Math.round((new Date(exam) - new Date(day())) / 864e5) : null;
  const due = cards().filter(isDue).length;
  const weakest = subj().modules.map((m, i) => ({ m, i, p: progress(i).all })).sort((a, b) => a.p - b.p)[0];
  const next = weakest.m.sections.findIndex((_, j) => !state.read[`${sub}/${weakest.i}/${j}`]?.[0]);
  return `<section class="card hero"><h1>${hello} 👋</h1>
    <p>${L('A little every day beats one long night.', 'Mỗi ngày một ít, chắc hơn thức trắng một đêm.')}</p>
    <div class="stats">
      <div class="stat"><small>${L('Exam readiness', 'Sẵn sàng thi')}</small><b>${readiness()}%</b><a href="#/progress" style="color:#fff">${L('Details', 'Xem chi tiết')} →</a></div>
      <div class="stat"><small>${L('Days to exam', 'Ngày đến kỳ thi')}</small><b>${left == null ? '—' : left}</b><input type="date" id="examdate" value="${esc(exam)}" aria-label="${L('Exam date', 'Ngày thi')}"></div>
      <div class="stat"><small>${L('Day streak', 'Chuỗi ngày học')}</small><b>🔥 ${streak()}</b><small>${xpOf(day())} XP ${L('today', 'hôm nay')}</small></div>
      <div class="stat"><small>${L('Cards due', 'Thẻ cần ôn')}</small><b>${due}</b><a href="#/flashcards" style="color:#fff">${L('Review', 'Ôn ngay')} →</a></div>
    </div></section>
  <section class="card"><h2>${L('Today', 'Việc hôm nay')}</h2>
    <ul class="check">
      <li><span>🃏 ${L('Review flashcards', 'Ôn flashcards')} (${Math.min(due, 20)})</span><a class="btn" href="#/flashcards">${L('Start', 'Bắt đầu')}</a></li>
      <li><span>📘 ${L('Read', 'Đọc')}: Module ${weakest.i + 1} – ${esc(weakest.m.sections[Math.max(next, 0)].t)}</span><a class="btn" href="#/lessons/${weakest.i}">${L('Open', 'Mở')}</a></li>
      <li><span>🎯 ${L('Practise your weakest module', 'Luyện module yếu nhất')} (Module ${weakest.i + 1})</span><a class="btn pri" href="#/practice/${weakest.i}">${L('Practise', 'Luyện')}</a></li>
    </ul></section>
  <div class="grid">${subj().modules.map((m, i) => `<a class="card" href="#/lessons/${i}"><span class="pill">${m.weight}%</span>
    <h3>${modName(m, i)}</h3>${bar(progress(i).all)}<span class="muted">${Math.round(progress(i).all * 100)}%</span></a>`).join('')}</div>`;
};

pages.lessons = arg => {
  if (arg == null) return `<h1>${L('Lessons', 'Bài giảng')}</h1><div class="grid">${subj().modules.map((m, i) =>
    `<a class="card" href="#/lessons/${i}"><span class="pill">${L('Weighting', 'Tỷ trọng')} ${m.weight}%</span><h3>${modName(m, i)}</h3>
    ${bar(progress(i).read)}<span class="muted">${L('Pages', 'Trang')} ${m.page}–${m.end}</span></a>`).join('')}</div>
    <section class="card" style="margin-top:1rem"><h2>${L('Appendices', 'Phụ lục')}</h2><div class="row">${subj().extra.map(([t, p]) =>
      `<a class="btn" href="#/read/${p}">${esc(t)}</a>`).join('')}</div></section>`;
  const i = +arg, m = subj().modules[i];
  if (!m) return pages.lessons();
  const note = state.notes[`${sub}/${i}`]?.[0] || '';
  return `<a href="#/lessons">← ${L('All modules', 'Tất cả module')}</a>
    <h1>${modName(m, i)}</h1>
    <section class="card"><h2>${L('Overview', 'Tổng quan')}</h2><p>${B(...content(i).o)}</p>
      <div class="row"><a class="btn pri" href="#/read/${m.page}">📖 ${L('Read the study guide', 'Đọc study guide')}</a>
      <a class="btn" href="#/flashcards/${i}">🃏 Flashcards</a><a class="btn" href="#/practice/${i}">🎯 ${L('Practice', 'Luyện tập')}</a></div></section>
    <section class="card"><h2>${L('Sections', 'Các phần')}</h2><ul class="check">${m.sections.map((s, j) =>
      `<li><input type="checkbox" data-read="${sub}/${i}/${j}" ${state.read[`${sub}/${i}/${j}`]?.[0] ? 'checked' : ''} aria-label="${L('Done', 'Đã học')}">
      <span>${esc(s.t)}</span><a class="btn" href="#/read/${s.p}">${L('p.', 'tr.')} ${s.p}</a></li>`).join('')}</ul></section>
    <section class="card"><h2>${L('My notes', 'Ghi chú của tôi')}</h2><textarea data-note="${sub}/${i}">${esc(note)}</textarea></section>`;
};

/* reader */
let zoom = 1;
pages.read = arg => `<div class="readbar row"><a class="btn" href="#/lessons">←</a>
    <button data-go="-1">‹</button><input type="number" id="pageno" value="${+arg || 1}" min="1"><button data-go="1">›</button>
    <button data-zoom="-0.25">−</button><button data-zoom="0.25">＋</button><span class="muted" id="pagecount"></span></div>
  <div id="pdf"><p class="muted">${L('Loading…', 'Đang tải…')}</p></div>`;

async function showPage(n, passphrase, remember) {
  const box = $('#pdf');
  if (!box) return;
  const id = sub;
  try {
    if (!docs[id]) await unlock(id, passphrase, remember);
    if (!box.isConnected) return;
    n = Math.min(Math.max(1, n), docs[id].numPages);
    $('#pageno').value = n;
    $('#pagecount').textContent = '/ ' + docs[id].numPages;
    history.replaceState(null, '', '#/read/' + n);
    await renderPage(id, n, box, zoom);
  } catch (e) {
    if (!box.isConnected) return;
    if (e.message === 'locked' || e.message === 'wrong') {
      box.innerHTML = `<form class="card" id="unlock"><h2>🔒 ${L('Study guide is locked', 'Study guide đang khoá')}</h2>
        ${e.message === 'wrong' ? `<p class="bad-t">${L('Wrong passphrase.', 'Sai mật khẩu.')}</p>` : ''}
        <p><input type="password" id="pass" required autocomplete="current-password" placeholder="${L('Passphrase', 'Mật khẩu')}"></p>
        <p><label><input type="checkbox" id="remember" checked> ${L('Remember on this device', 'Nhớ trên thiết bị này')}</label></p>
        <button class="pri">${L('Unlock', 'Mở khoá')}</button></form>`;
      $('#unlock').onsubmit = ev => {
        ev.preventDefault();
        const p = $('#pass').value, r = $('#remember').checked;
        box.innerHTML = `<p class="muted">${L('Unlocking…', 'Đang mở khoá…')}</p>`;
        showPage(n, p, r);
      };
    } else {
      box.innerHTML = `<div class="card"><p>${e.message === 'missing'
        ? L(`data/${id}.enc has not been added yet. Create it with tools/pack.html (see README).`, `Chưa có file data/${id}.enc. Tạo bằng tools/pack.html (xem README).`)
        : esc(e.message)}</p></div>`;
    }
  }
}

/* flashcards */
let deck = [], flipped = false;
pages.flashcards = arg => {
  const pick = arg ?? 'all';
  deck = shuffle(cards(pick).filter(isDue)).slice(0, 20);
  flipped = false;
  return `<h1>Flashcards</h1><div class="row">${picker('flashcards', pick)}</div><div id="stage">${flashHtml()}</div>`;
};
const picker = (route, pick) => `<select data-pick="${route}" aria-label="Module"><option value="all">${L('All modules', 'Tất cả module')}</option>${subj().modules.map((m, i) =>
  `<option value="${i}" ${String(i) === String(pick) ? 'selected' : ''}>Module ${i + 1}: ${esc(L(m.title, m.vi))}</option>`).join('')}</select>`;
function flashHtml() {
  const c = deck[0];
  if (!c) return `<section class="card"><h2>🎉 ${L('Nothing due here.', 'Không còn thẻ cần ôn.')}</h2></section>`;
  const face = flipped ? `<span>${B(c.den, c.dvi)}</span>` : `<b>${esc(c.en)}</b>${lang === 'en' || c.own ? '' : `<span class="vi">${esc(c.vi)}</span>`}`;
  return `<p class="muted">${deck.length} ${L('left', 'thẻ còn lại')} · Module ${c.m + 1}</p><button class="flash" data-flip>${face}</button>
    <div class="row" style="margin-top:.8rem">${flipped
      ? `<button data-rate="0">${L('Again', 'Chưa nhớ')}</button><button class="pri" data-rate="1">${L('Got it', 'Nhớ rồi')}</button>`
      : `<span class="muted">${L('Tap the card to flip it.', 'Chạm vào thẻ để lật.')}</span>`}</div>`;
}
function rate(good) {
  const c = deck.shift(), box = good ? Math.min((state.cards[c.id]?.[0] || 0) + 1, 5) : 0;
  state.cards[c.id] = [box, now() + [0, 1, 3, 7, 14, 30][box] * 864e5, now()];
  if (!good) deck.push(c);
  xp(2); save(); flipped = false;
  $('#stage').innerHTML = flashHtml();
}

/* dictionary */
pages.dictionary = () => `<h1>${L('Dictionary', 'Từ điển thuật ngữ')}</h1>
  <p><input type="search" id="search" placeholder="${L('Search a term…', 'Tìm thuật ngữ…')}" style="width:100%"></p>
  <section class="card"><table id="terms">${termRows('')}</table></section>
  <form class="card" id="addcard"><h2>${L('Add my own card', 'Thêm thẻ của tôi')}</h2>
    <div class="row">${subj().modules.map((_, i) => i).length ? `<select id="newmod">${subj().modules.map((_, i) => `<option value="${i}">Module ${i + 1}</option>`).join('')}</select>` : ''}
    <input id="newterm" required placeholder="${L('Term', 'Thuật ngữ')}"><input id="newdef" required placeholder="${L('Meaning', 'Ý nghĩa')}" style="flex:1"><button class="pri">${L('Add', 'Thêm')}</button></div></form>`;
function termRows(q) {
  q = q.toLowerCase();
  return cards().filter(c => [c.en, c.vi, c.den, c.dvi].join(' ').toLowerCase().includes(q)).sort((a, b) => a.en.localeCompare(b.en)).map(c =>
    `<tr><th>${esc(c.en)}${c.own ? '' : `<span class="vi">${esc(c.vi)}</span>`}</th><td>${B(c.den, c.dvi)} <span class="pill">M${c.m + 1}</span>
    ${c.own ? `<button data-del="${esc(c.id)}">${L('Delete', 'Xoá')}</button>` : ''}</td></tr>`).join('');
}

/* quiz: the first option in content is the correct one; order is shuffled here */
let quiz = null, examTick = null;
function startQuiz(list, type, minutes) {
  clearInterval(examTick);
  quiz = { type, i: 0, list: list.map(x => ({ ...x, order: shuffle(x.q[2].map((_, k) => k)), pick: null })), end: minutes && now() + minutes * 6e4 };
  if (minutes) examTick = setInterval(() => {
    if (!quiz?.end) return clearInterval(examTick);
    const s = Math.max(0, Math.round((quiz.end - now()) / 1000));
    const t = $('#left'); if (t) t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (!s) finish();
  }, 1000);
  drawQuiz();
}
function record(x) {
  const ok = x.pick === 0;
  state.quiz[x.id] = [ok, now()];
  xp(ok ? 10 : 3);
}
function finish() {
  clearInterval(examTick);
  if (!quiz || quiz.done) return;
  quiz.done = true; quiz.end = null;
  if (quiz.type === 'exam') quiz.list.forEach(x => x.pick != null ? record(x) : state.quiz[x.id] = [false, now()]);
  const ok = quiz.list.filter(x => x.pick === 0).length;
  state.att.push({ id: device + now(), s: sub, type: quiz.type, n: quiz.list.length, ok, t: now() });
  save(); drawQuiz();
}
function questionHtml(x, reveal) {
  const q = x.q;
  return `<p><span class="pill">Module ${x.m + 1}</span></p><p><b>${B(q[0], q[1])}</b></p>${x.order.map(k => {
    const cls = reveal ? (k === 0 ? 'ok' : k === x.pick ? 'bad' : '') : (k === x.pick ? 'on' : '');
    return `<button class="opt ${cls}" data-opt="${k}" data-q="${esc(x.id)}" ${reveal ? 'disabled' : ''}>${B(q[2][k], q[3][k])}</button>`;
  }).join('')}${reveal ? `<p class="${x.pick === 0 ? 'ok-t' : 'bad-t'}">${x.pick === 0 ? '✓ ' + L('Correct', 'Đúng') : '✗ ' + L('Not quite', 'Chưa đúng')}</p><p>${B(q[4], q[5])}</p>` : ''}`;
}
function drawQuiz() {
  const box = $('#stage');
  if (!box || !quiz) return;
  if (quiz.done) {
    const ok = quiz.list.filter(x => x.pick === 0).length;
    box.innerHTML = `<section class="card"><h2>${L('Result', 'Kết quả')}: ${ok}/${quiz.list.length} (${Math.round(ok / quiz.list.length * 100)}%)</h2></section>` +
      quiz.list.map(x => `<section class="card">${questionHtml(x, true)}</section>`).join('');
    return;
  }
  const x = quiz.list[quiz.i], reveal = quiz.type === 'practice' && x.pick != null, last = quiz.i === quiz.list.length - 1;
  box.innerHTML = `<section class="card"><div class="row between"><span class="muted">${quiz.i + 1}/${quiz.list.length}</span>${quiz.end ? '<b>⏱ <span id="left"></span></b>' : ''}</div>
    ${questionHtml(x, reveal)}<div class="row between">
    <button data-move="-1" ${quiz.i ? '' : 'disabled'}>← ${L('Back', 'Trước')}</button>
    ${last ? `<button class="pri" data-finish>${L('Finish', 'Nộp bài')}</button>` : `<button class="pri" data-move="1">${L('Next', 'Tiếp')} →</button>`}</div></section>`;
}
pages.practice = arg => {
  const pick = arg ?? 'all';
  setTimeout(() => startQuiz(shuffle(pick === 'all' ? allQuestions() : questions(+pick)), 'practice'));
  return `<h1>${L('Practice', 'Luyện tập')}</h1><div class="row">${picker('practice', pick)}</div><div id="stage"></div>`;
};
pages.exam = () => {
  quiz = null;
  const n = allQuestions().length, min = Math.ceil(n * 1.95);
  return `<h1>${L('Mock exam', 'Thi thử')}</h1><div id="stage"><section class="card">
    <p>${L(`Mini mock: ${n} self-written questions in ${min} minutes. Answers are shown after you submit. This is not the real exam format or length.`,
      `Đề thử rút gọn: ${n} câu tự soạn trong ${min} phút. Đáp án hiện sau khi nộp. Đây không phải định dạng hay độ dài của đề thi thật.`)}</p>
    <button class="pri" data-exam="${min}">${L('Start', 'Bắt đầu')}</button></section></div>`;
};

pages.progress = () => `<h1>${L('Progress', 'Tiến độ')}</h1>
  <section class="card"><h2>${L('Exam readiness', 'Sẵn sàng thi')}: ${readiness()}%</h2>${bar(readiness() / 100)}
    <p class="muted">${L('Estimate: reading 40%, questions 35%, mastered cards 25%, weighted by module.', 'Ước tính: đọc 40%, câu hỏi 35%, thẻ đã thuộc 25%, theo tỷ trọng module.')}</p>
    <table><tr><th>Module</th><th>${L('Read', 'Đọc')}</th><th>${L('Questions', 'Câu hỏi')}</th><th>${L('Cards', 'Thẻ')}</th></tr>
    ${subj().modules.map((m, i) => { const p = progress(i), f = v => Math.round(v * 100) + '%'; return `<tr><td>${i + 1}. ${esc(L(m.title, m.vi))}</td><td>${f(p.read)}</td><td>${f(p.quiz)}</td><td>${f(p.card)}</td></tr>`; }).join('')}</table></section>
  <section class="card"><h2>${L('Recent attempts', 'Lần làm gần đây')}</h2><table>${state.att.filter(a => a.s === sub).slice(-10).reverse().map(a =>
    `<tr><td>${new Date(a.t).toLocaleString()}</td><td>${a.type === 'exam' ? L('Mock', 'Thi thử') : L('Practice', 'Luyện tập')}</td><td>${a.ok}/${a.n}</td></tr>`).join('') || `<tr><td class="muted">${L('None yet.', 'Chưa có.')}</td></tr>`}</table></section>`;

pages.settings = () => {
  const on = !!localStorage.getItem('cpa.token');
  return `<h1>${L('Settings & sync', 'Cài đặt & đồng bộ')}</h1>
  <section class="card"><h2>${L('Sync between devices', 'Đồng bộ giữa các thiết bị')}</h2>
    <p>${L('Create a GitHub token that can only access Gists, then paste it here on each device. Progress is kept in a secret gist in your account. See README.',
      'Tạo một GitHub token chỉ có quyền Gists rồi dán vào đây trên từng thiết bị. Tiến độ được lưu trong một secret gist của tài khoản bạn. Xem README.')}</p>
    ${on ? `<p><span class="pill">${L('Connected', 'Đã kết nối')}</span> <span id="syncstatus">${esc(window.syncStatus)}</span></p>
      <div class="row"><button class="pri" data-act="sync">${L('Sync now', 'Đồng bộ ngay')}</button><button data-act="disconnect">${L('Disconnect', 'Ngắt kết nối')}</button></div>`
      : `<form id="connect" class="row"><input type="password" id="token" required placeholder="GitHub token" autocomplete="off" style="flex:1"><button class="pri">${L('Connect', 'Kết nối')}</button></form>`}</section>
  <section class="card"><h2>${L('Backup', 'Sao lưu')}</h2><div class="row"><button data-act="export">${L('Download backup', 'Tải file sao lưu')}</button>
    <label class="btn">${L('Restore from file', 'Khôi phục từ file')}<input type="file" id="import" accept=".json" hidden></label></div></section>
  <section class="card"><h2>${L('Study guide lock', 'Khoá study guide')}</h2><button data-act="lock">${L('Forget the passphrase on this device', 'Quên mật khẩu trên thiết bị này')}</button></section>`;
};

/* ---------- router and events ---------- */
function render() {
  const [route = '', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const page = pages[route] ? route : '';
  clearInterval(examTick); quiz = null;
  layout(page === 'read' ? 'lessons' : page);
  $('#main').innerHTML = pages[page](arg);
  if (page === 'read') showPage(+arg || 1);
  document.body.classList.remove('open');
  window.scrollTo(0, 0);
}

document.addEventListener('click', e => {
  const t = e.target.closest('button, #shade');
  if (!t) return;
  const d = t.dataset;
  if (t.id === 'shade') document.body.classList.remove('open');
  else if (t.id === 'menu') document.body.classList.toggle(matchMedia('(max-width:900px)').matches ? 'open' : 'collapsed');
  else if (t.id === 'clock') toggleClock();
  else if (t.id === 'theme') { theme = theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('cpa.theme', theme); document.documentElement.dataset.theme = theme; t.textContent = theme === 'dark' ? '☀️' : '🌙'; }
  else if (d.sub) { sub = d.sub; localStorage.setItem('cpa.sub', sub); const r = location.hash.split('/')[1] || ''; const h = '#/' + (r === 'read' ? 'lessons' : r); location.hash === h ? render() : location.hash = h; }
  else if (d.lang) { lang = d.lang; localStorage.setItem('cpa.lang', lang); render(); }
  else if (d.go) showPage(+$('#pageno').value + +d.go);
  else if (d.zoom) { zoom = Math.min(3, Math.max(.5, zoom + +d.zoom)); showPage(+$('#pageno').value); }
  else if ('flip' in d) { flipped = !flipped; $('#stage').innerHTML = flashHtml(); }
  else if (d.rate) rate(+d.rate);
  else if (d.opt && quiz && !quiz.done) {
    const x = quiz.list[quiz.i];
    x.pick = +d.opt;
    if (quiz.type === 'practice') { record(x); save(); }
    drawQuiz();
  }
  else if (d.move) { quiz.i += +d.move; drawQuiz(); }
  else if ('finish' in d) finish();
  else if (d.exam) startQuiz(shuffle(allQuestions()), 'exam', +d.exam);
  else if (d.del) { const v = state.custom[d.del]; state.custom[d.del] = [...v.slice(0, 4), true, now()]; save(); render(); }
  else if (d.act === 'sync') sync();
  else if (d.act === 'disconnect') { localStorage.removeItem('cpa.token'); localStorage.removeItem('cpa.gist'); render(); }
  else if (d.act === 'lock') forgetKeys().then(() => { for (const k in docs) delete docs[k]; t.textContent = '✓'; });
  else if (d.act === 'export') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
    a.download = 'cpa-backup-' + day() + '.json';
    a.click();
  }
});

document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.read) { state.read[d.read] = [t.checked, now()]; if (t.checked) xp(5); save(); }
  else if (d.note) { state.notes[d.note] = [t.value, now()]; save(); }
  else if (d.pick) location.hash = `#/${d.pick}/${t.value}`;
  else if (t.id === 'examdate') { state.exam[sub] = [t.value, now()]; save(); render(); }
  else if (t.id === 'pageno') showPage(+t.value);
  else if (t.id === 'import' && t.files[0]) t.files[0].text().then(x => { state = merge(state, JSON.parse(x)); save(); render(); })
    .catch(() => alert(L('Not a valid backup file.', 'File sao lưu không hợp lệ.')));
});

document.addEventListener('input', e => { if (e.target.id === 'search') $('#terms').innerHTML = termRows(e.target.value); });

document.addEventListener('submit', e => {
  if (e.target.id === 'addcard') {
    e.preventDefault();
    state.custom['u' + device + now()] = [sub, +$('#newmod').value, $('#newterm').value.trim(), $('#newdef').value.trim(), false, now()];
    save(); render();
  }
  if (e.target.id === 'connect') {
    e.preventDefault();
    localStorage.setItem('cpa.token', $('#token').value.trim());
    sync().then(render);
    render();
  }
});

const shade = $('#shade');
shade.addEventListener('click', () => document.body.classList.remove('open'));
window.addEventListener('hashchange', render);
window.addEventListener('synced', () => { if (!/#\/(read|practice|exam|flashcards)/.test(location.hash) && !/TEXTAREA|INPUT/.test(document.activeElement?.tagName)) render(); });
window.addEventListener('syncstatus', () => { const s = $('#syncstatus'); if (s) s.textContent = window.syncStatus; });
render();
sync();
