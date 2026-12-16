// fredt.io desktop: draggable windows, a terminal, an in-page browser, and a room behind it all.

const LINKS = {
  github:       { url: 'https://github.com/fredteumer', label: 'GitHub', icon: '💻', blurb: 'My code: PATH, Pocket Knife, poktroll, and whatever I shipped this week.', aliases: ['gh'] },
  linkedin:     { url: 'https://www.linkedin.com/in/fredteumer', label: 'LinkedIn', icon: '📄', blurb: 'The suit-and-tie version of work_xp.txt.', aliases: ['li', 'resume', 'cv'] },
  x:            { url: 'https://x.com/fredt_io', label: 'X', icon: '📱', blurb: 'Doomscroll my posts.', aliases: ['twitter'] },
  youtube:      { url: 'https://www.youtube.com/@fredt_io', label: 'YouTube', icon: '📺', blurb: 'Please like and subscribe. It is 1999 and also 2026.', aliases: ['yt'] },
  manna:        { url: 'https://dailymanna.co', label: 'Daily Manna', icon: '🍞', blurb: 'Round-up giving for churches. I am co-founder and CTO.', aliases: ['dailymanna', 'daily-manna'], frame: true },
  pocket:       { url: 'https://pokt.network', label: 'Pocket Network', icon: '🪙', blurb: 'The decentralized network where I ran product, then infrastructure, and designed the routing behind its PATH gateway.', aliases: ['pokt'], frame: true },
  grove:        { url: 'https://www.grove.city/', label: 'Grove', icon: '🌿', blurb: 'Where I was founding CIO and ran infrastructure. Pocket became Grove in 2023.', aliases: [] },
  // not in the links list: the PATH repo, linked from work_xp.txt
  path:         { url: 'https://github.com/pokt-network/path', label: 'PATH', icon: '🛣️', blurb: 'The open-source gateway I designed the routing for. 1B+ requests a day.', aliases: [], hidden: true },
  bodybuilding: { url: 'https://contests.npcnewsonline.com/competitors?q=Frederick%20Teumer', label: 'NPC scorecards', icon: '💪', blurb: 'Classic Physique: 7th at the NPC Mid-Atlantic Classic 2025, 4th at the Elite Muscle Classic 2023.', aliases: ['bb', 'gains'] },
  telegram:     { url: 'https://t.me/fredt_io', label: 'Telegram', icon: '💬', blurb: 'Message me on Telegram.', aliases: ['tg'] },
  discord:      { url: 'https://discordapp.com/users/961425936929132635', label: 'Discord', icon: '👋', blurb: 'DM me on Discord.', aliases: [] },
  email:        { url: 'mailto:fredteumer@gmail.com', label: 'Email', icon: '📧', blurb: 'fredteumer@gmail.com', aliases: ['mail', 'guestbook'] },
};
const ALIAS = {};
for (const [k, v] of Object.entries(LINKS)) { ALIAS[k] = k; v.aliases.forEach(a => (ALIAS[a] = k)); }

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 760px)');

/* ---------------- windows ---------------- */
let z = 20;
const tasks = $('#tasks');

function focusWin(win) {
  $$('.win.active').forEach(w => w !== win && w.classList.remove('active'));
  win.classList.add('active');
  win.style.zIndex = ++z;
  syncTasks();
}

function openWin(name) {
  const win = typeof name === 'string' ? $(`[data-win="${name}"]`) : name;
  if (!win) return;
  const wasHidden = win.hasAttribute('data-closed') || win.hasAttribute('data-min');
  win.removeAttribute('data-closed');
  win.removeAttribute('data-min');
  if (wasHidden) { win.classList.remove('pop'); void win.offsetWidth; win.classList.add('pop'); }
  focusWin(win);
  if (mobile.matches) win.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (win.dataset.win === 'terminal') $('#termIn').focus({ preventScroll: true });
}

function syncTasks() {
  tasks.innerHTML = '';
  $$('.win').forEach(win => {
    if (win.hasAttribute('data-closed')) return;
    const b = document.createElement('button');
    b.textContent = $('.title', win).textContent;
    b.className = win.classList.contains('active') && !win.hasAttribute('data-min') ? 'on' : '';
    b.onclick = () => {
      if (win.hasAttribute('data-min')) openWin(win);
      else if (win.classList.contains('active')) { win.setAttribute('data-min', ''); win.classList.remove('active'); syncTasks(); }
      else focusWin(win);
    };
    tasks.append(b);
  });
}

function wireWin(win) {
  win.addEventListener('pointerdown', () => focusWin(win));
  $$('.ctrls button', win).forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    if (b.dataset.act === 'close') {
      if (win.classList.contains('win-nav')) win.remove(); else win.setAttribute('data-closed', '');
    } else win.setAttribute('data-min', '');
    win.classList.remove('active');
    syncTasks();
  }));
  makeDraggable(win, $('.titlebar', win));
}

// Drag by a handle (or the whole element for the avatar). Pointer events cover mouse and touch.
function makeDraggable(win, handle) {
  handle.addEventListener('pointerdown', e => {
    if (mobile.matches || e.button !== 0 || e.target.closest('button')) return;
    const r = win.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    handle.setPointerCapture(e.pointerId);
    win.classList.add('dragging');
    const move = ev => {
      const x = Math.min(Math.max(ev.clientX - dx, -r.width + 60), innerWidth - 60);
      const y = Math.min(Math.max(ev.clientY - dy, 0), innerHeight - 60);
      win.style.left = x + 'px';
      win.style.top = y + 'px';
    };
    const up = () => { handle.removeEventListener('pointermove', move); win.classList.remove('dragging'); };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up, { once: true });
    handle.addEventListener('pointercancel', up, { once: true });
  });
}

$$('.win').forEach(wireWin);
// the avatar can be grabbed anywhere, not just by its title bar
makeDraggable($('#win-avatar'), $('#win-avatar .body'));

// the email icon hands off to the visitor's mail client
$('#mailIcon').addEventListener('click', () => {
  print('📧 opening your mail client...', 'ok');
  location.href = LINKS.email.url;
});

$$('[data-open]').forEach(b => b.addEventListener('click', () => { openWin(b.dataset.open); closeStart(); }));

/* ---------------- in-page browser ("Fred Navigator") ---------------- */
let navCount = 0;
function navigate(key) {
  const link = LINKS[key];
  if (!link) return;
  if (link.url.startsWith('mailto:')) { location.href = link.url; return; }
  const existing = $(`.win-nav[data-link="${key}"]`);
  if (existing) { openWin(existing); return; }
  const win = $('#navTpl').content.firstElementChild.cloneNode(true);
  win.dataset.link = key;
  win.dataset.win = 'nav-' + key;
  const off = (navCount++ % 6) * 26;
  win.style.cssText = `--x:${18 + off / 10}vw;--y:${12 + off / 10}vh;--w:560px;`;
  $('.title', win).textContent = `🌐 Fred Navigator 3.0 · ${link.label}`;
  $('.addr', win).textContent = link.url;
  const body = $('.navbody', win);
  if (link.frame) {
    const f = document.createElement('iframe');
    f.src = link.url; f.title = link.label; f.loading = 'lazy';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms');
    body.append(f);
  } else {
    // Most big sites refuse to be framed (X-Frame-Options), so show a period-correct preview card.
    body.innerHTML = `<div class="card"><div class="big">${link.icon}</div><h3>${link.label}</h3>
      <p>${link.blurb}</p><p class="note">${new URL(link.url).hostname} won't load inside another site,<br>so it gets its own window.</p>
      <button type="button">⇱ POP IT OUT</button></div>`;
    $('.card button', body).onclick = () => popOut(key);
  }
  $('.popout', win).onclick = () => popOut(key);
  $('#desktop').append(win);
  wireWin(win);
  openWin(win);
}

function popOut(key) {
  const { url } = LINKS[key];
  const w = Math.min(1000, screen.availWidth - 80), h = Math.min(760, screen.availHeight - 80);
  const left = screenX + (outerWidth - w) / 2, top = screenY + (outerHeight - h) / 2;
  const pop = window.open(url, 'fredt_' + key, `popup=yes,width=${w},height=${h},left=${left},top=${top}`);
  if (pop) pop.opener = null; else window.open(url, '_blank', 'noopener');
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-nav]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || mobile.matches) return;
  e.preventDefault();
  navigate(a.dataset.nav);
});

/* ---------------- terminal ---------------- */
const out = $('#termOut'), input = $('#termIn');
const history = []; let hIdx = 0;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function print(html, cls = '') { const p = document.createElement('p'); if (cls) p.className = cls; p.innerHTML = html; out.append(p); }
function typeOut(lines, cls) { lines.forEach(l => print(l, cls)); }

function openTab(key) {
  const link = LINKS[key];
  const host = link.url.startsWith('mailto:') ? 'your mail client' : new URL(link.url).hostname;
  const win = window.open(link.url, '_blank');
  if (win) {
    win.opener = null;
    print(`📡 dialing ${esc(host)}... <span class="ok">opened ${esc(link.label)} in a new tab ↗</span>`);
  } else {
    print(`📡 your browser blocked the pop-up. <a href="${link.url}" target="_blank" rel="noopener">click here for ${esc(link.label)}</a>.`, 'err');
  }
}

const COMMANDS = {
  help() {
    typeOut([
      '<b>links</b> (open in a new tab):',
      Object.entries(LINKS).filter(([, v]) => !v.hidden).map(([k, v]) => `${v.icon} ${k}${v.aliases.length ? ' <i>(' + v.aliases.join(', ') + ')</i>' : ''}`).join('<br>'),
      '<b>view &lt;link&gt;</b>  open it in Fred Navigator, here on the desktop',
      '<b>whoami</b> · <b>xp</b> · <b>links</b> · <b>roll 2d6</b> · <b>neofetch</b> · <b>gains</b> · <b>music</b> · <b>room</b> · <b>clear</b>',
    ]);
  },
  whoami() {
    typeOut([
      'Fred Teumer. Founder, engineering leader, husband and dad, lifter, gamer.',
      'AI Engineering Manager @ Novant Health · Co-Founder &amp; CTO @ Daily Manna.',
      'Faith and family first. Charlotte, NC.',
    ]);
  },
  xp() { openWin('xp'); print('opened work_xp.txt', 'ok'); },
  links() { openWin('links'); print('opened links.url 🔗', 'ok'); },
  gains() { openWin('gains'); print('opened gains.bmp 💪', 'ok'); },
  music() { openWin('midi'); print('opened fredt_theme.mid 🎵 (press play)', 'ok'); },
  room() { toggleRoom(); print(document.body.classList.contains('no-room') ? 'room off. GeoCities starfield on.' : 'room on. drag the background to look around.', 'ok'); },
  neofetch() {
    print(`<pre style="margin:0;color:#4fb3ff">       /\\        <b style="color:#ff00c8">fred</b>@<b style="color:#ff00c8">fredt.io</b>
      /  \\       ------------
     /\\   \\      OS: Arch Linux (btw)
    /      \\     Host: Novant Health · Daily Manna
   /   ,,   \\    Uptime: since 1990-something
  /   |  |  -\\   Shell: terminal.exe
 /_-''    ''-_\\  Packages: faith, family, iron, code
                 Theme: GeoCities Dark [fever dream]</pre>`);
  },
  ls() { print(Object.keys(LINKS).filter(k => !LINKS[k].hidden).concat(['work_xp.txt', 'gains.bmp', 'fredt_theme.mid']).join('  ')); },
  clear() { out.innerHTML = ''; },
  sudo() { print('fred is not in the sudoers file. This incident will be reported to his wife.', 'err'); },
  pacman() { print(':: Synchronizing package databases... gains is up to date', 'ok'); },
  roll(args) {
    const r = rollDice(args[0] || 'd20');
    if (!r) return print('usage: roll 2d6, roll d20', 'err');
    const tag = r.sides === 20 && r.rolls.length === 1 ? (r.total === 20 ? ' NAT 20!!' : r.total === 1 ? ' nat 1. oof.' : '') : '';
    print(`🎲 ${esc(args[0] || 'd20')}: [${r.rolls.join(', ')}] = <b>${r.total}</b>${tag}`, 'ok');
  },
  exit() { print('there is no escape from the information superhighway.', 'err'); },
};
COMMANDS.h = COMMANDS.help; COMMANDS['?'] = COMMANDS.help; COMMANDS.options = COMMANDS.help; COMMANDS.opt = COMMANDS.help;
COMMANDS.dir = COMMANDS.ls; COMMANDS.cls = COMMANDS.clear; COMMANDS.about = COMMANDS.whoami; COMMANDS.work = COMMANDS.xp;

function run(raw) {
  const cmd = raw.trim().toLowerCase();
  print(`<span class="echo">$ ${esc(raw.trim())}</span>`);
  if (!cmd) return;
  const [head, ...rest] = cmd.split(/\s+/);
  if ((head === 'view' || head === 'open') && rest.length) {
    const key = ALIAS[rest[0]];
    if (key) { navigate(key); print(`opened ${esc(LINKS[key].label)} in Fred Navigator`, 'ok'); }
    else print(`<b>404 NOT FOUND</b>: no link called "${esc(rest[0])}". Type help.`, 'err');
  } else if (COMMANDS[head]) COMMANDS[head](rest);
  else if (ALIAS[cmd]) openTab(ALIAS[cmd]);
  else print(`<b>404 NOT FOUND</b>: "${esc(cmd)}". Type <b>help</b> for options.`, 'err');
}

input.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    if (input.value.trim()) history.push(input.value);
    hIdx = history.length;
    run(input.value);
    input.value = '';
    out.scrollTop = out.scrollHeight;
  } else if (e.key === 'ArrowUp' && hIdx > 0) { input.value = history[--hIdx]; e.preventDefault(); }
  else if (e.key === 'ArrowDown') { hIdx = Math.min(hIdx + 1, history.length); input.value = history[hIdx] || ''; }
});
$('#terminal').addEventListener('click', () => input.focus());

/* ---------------- dice ---------------- */
function rollDice(spec) {
  const m = /^(\d*)d(\d+)$/.exec(spec || 'd20');
  if (!m) return null;
  const n = Math.min(+m[1] || 1, 20), sides = Math.min(+m[2], 1000);
  if (sides < 2) return null;
  const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
  return { rolls, total: rolls.reduce((a, b) => a + b, 0), sides };
}
const d20 = $('#d20');
d20.addEventListener('click', () => {
  const { total } = rollDice('d20');
  d20.classList.remove('rolling', 'nat20'); void d20.offsetWidth; d20.classList.add('rolling');
  setTimeout(() => {
    $('#d20n').textContent = total;
    d20.classList.toggle('nat20', total === 20);
    $('#d20msg').textContent = total === 20 ? 'NAT 20!! critical hit' : total === 1 ? 'nat 1. the DM is laughing at you' : `rolled a ${total}`;
  }, 600);
});

/* ---------------- start menu, clock, counter ---------------- */
const startBtn = $('#startBtn'), startMenu = $('#startMenu');
function closeStart() { startMenu.hidden = true; startBtn.setAttribute('aria-expanded', 'false'); }
startBtn.onclick = e => { e.stopPropagation(); startMenu.hidden = !startMenu.hidden; startBtn.setAttribute('aria-expanded', String(!startMenu.hidden)); };
document.addEventListener('click', e => { if (!e.target.closest('#startMenu')) closeStart(); });

const clock = $('#clock');
const tick = () => (clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
tick(); setInterval(tick, 10000);

// An honest hit counter: visits from this browser.
try {
  const n = Number(localStorage.getItem('fredt_visits') || 0) + 1;
  localStorage.setItem('fredt_visits', n);
  $('#counter').textContent = String(n).padStart(6, '0');
} catch { /* private mode */ }

/* ---------------- sparkle cursor trail ---------------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastSpark = 0;
if (!reduce) document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || e.timeStamp - lastSpark < 45) return;
  lastSpark = e.timeStamp;
  const s = document.createElement('span');
  s.className = 'spark';
  s.textContent = ['✦', '✧', '★', '·'][Math.random() * 4 | 0];
  s.style.cssText = `left:${e.clientX + 8}px;top:${e.clientY + 8}px;color:${['#25ff06', '#fff105', '#ff00c8', '#4fb3ff'][Math.random() * 4 | 0]}`;
  document.body.append(s);
  setTimeout(() => s.remove(), 700);
});

/* ---------------- chiptune player (WebAudio, no files) ----------------
   Veni, Veni, Emmanuel (15th-century chant tune, public domain), arranged
   like a dungeon theme: square-wave lead, rolling 16th-note arpeggios,
   an organ drone, and a cathedral echo. */
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => 440 * 2 ** ((NOTES[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) - 4) - 9) / 12);
const TUNE = `E4:1 G4:1 B4:1 B4:1 B4:1 A4:1 C5:1 B4:1 A4:1 G4:2 -:1
  A4:1 B4:1 G4:1 E4:1 G4:1 A4:1 F#4:1 E4:1 D4:1 E4:2 -:1
  A4:1 A4:1 E4:1 E4:1 F#4:1 G4:1 F#4:1 E4:1 D4:2 -:2
  G4:1 A4:1 B4:1 B4:1 B4:1 A4:1 C5:1 B4:1 A4:1 G4:2 -:1
  D5:1 D5:1 B4:2 B4:1 A4:1 C5:1 B4:1 A4:1 G4:2 -:1
  A4:1 B4:1 G4:1 E4:1 G4:1 A4:1 F#4:1 E4:1 D4:1 E4:3 -:1`.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n, +d]; });
// harmony follows the melody note: modal E minor, open and churchy
const CHORD = { E: ['E', 'G', 'B'], B: ['E', 'G', 'B'], G: ['G', 'B', 'D'], A: ['A', 'C', 'E'], C: ['A', 'C', 'E'], F: ['D', 'F#', 'A'], D: ['D', 'F#', 'A'] };
const BEAT = 0.5; // seconds
const EVENTS = (() => {
  const ev = []; let t = 0, chord = CHORD.E;
  for (const [n, d] of TUNE) {
    if (n !== '-') {
      chord = CHORD[n[0]];
      ev.push({ t, f: hz(n), dur: d * BEAT * 0.92, type: 'square', vol: 0.06, lead: true });
      ev.push({ t, f: hz(chord[0] + '2'), dur: d * BEAT, type: 'sawtooth', vol: 0.025, organ: true });
      ev.push({ t, f: hz(chord[2] + '2') * (chord[2] < chord[0] ? 2 : 1), dur: d * BEAT, type: 'sawtooth', vol: 0.018, organ: true });
    }
    // rolling arpeggio, four 16ths per beat, up and back down
    const tones = [chord[0] + '4', chord[1] + '4', chord[2] + '4', chord[0] + '5'];
    const order = [0, 1, 2, 3, 2, 1, 2, 3];
    for (let i = 0; i < d * 4; i++) ev.push({ t: t + i * BEAT / 4, f: hz(tones[order[(Math.round(t / BEAT * 4) + i) % 8]]), dur: BEAT / 4, type: 'triangle', vol: 0.05 });
    t += d * BEAT;
  }
  return { ev: ev.sort((x, y) => x.t - y.t), len: t };
})();

let ctx, bus, timer, loopStart, idx, t0;
function voice(e, when) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = e.type; o.frequency.value = e.f;
  if (e.lead) { // a little vibrato, like a choir boy on a SNES
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 5.5; lg.gain.value = e.f * 0.008; lfo.connect(lg).connect(o.frequency);
    lfo.start(when); lfo.stop(when + e.dur);
  }
  let out = g;
  if (e.organ) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; g.connect(lp); out = lp; }
  const atk = e.organ ? 0.08 : 0.01;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(e.vol, when + atk);
  g.gain.setValueAtTime(e.vol, when + Math.max(atk, e.dur - 0.06));
  g.gain.exponentialRampToValueAtTime(0.0001, when + e.dur);
  o.connect(g); out.connect(bus); o.start(when); o.stop(when + e.dur + 0.02);
}
function makeBus() {
  bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(ctx.destination);
  // cathedral echo: a dark feedback delay
  const delay = ctx.createDelay(1), fb = ctx.createGain(), tone = ctx.createBiquadFilter(), wet = ctx.createGain();
  delay.delayTime.value = BEAT * 0.75; fb.gain.value = 0.38; tone.type = 'lowpass'; tone.frequency.value = 1800; wet.gain.value = 0.35;
  bus.connect(delay); delay.connect(tone).connect(fb).connect(delay); tone.connect(wet).connect(ctx.destination);
}
// the clunk of a boombox key: a short burst of filtered noise over a low thump
function clunk() {
  ctx ||= new AudioContext(); ctx.resume();
  const now = ctx.currentTime;
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
  n.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.8; ng.gain.value = 0.5;
  n.connect(bp).connect(ng).connect(ctx.destination); n.start(now);
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(60, now + 0.05);
  g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.07);
}
const listeners = [];
const notify = () => listeners.forEach(f => f(!!timer));
const music = {
  play() { clunk(); setTimeout(play, 120); },
  stop() { clunk(); stop(); },
  isPlaying: () => !!timer,
  onChange: f => listeners.push(f),
};

function play() {
  ctx ||= new AudioContext();
  ctx.resume();
  if (timer) return;
  if (!bus) makeBus();
  loopStart = ctx.currentTime + 0.1; idx = 0; t0 = loopStart;
  $('#midiState').textContent = '▶ VENI EMMANUEL';
  timer = setInterval(() => {
    const horizon = ctx.currentTime + 0.25;
    while (loopStart + EVENTS.ev[idx].t < horizon) {
      voice(EVENTS.ev[idx], loopStart + EVENTS.ev[idx].t);
      if (++idx >= EVENTS.ev.length) { idx = 0; loopStart += EVENTS.len; }
    }
    const s = Math.max(0, Math.floor(ctx.currentTime - t0));
    $('#midiTime').textContent = `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }, 50);
  notify();
}
function stop() { clearInterval(timer); timer = null; $('#midiState').textContent = '■ STOPPED'; notify(); }
$('#midiPlay').onclick = play;
$('#midiStop').onclick = stop;

/* ---------------- the room ---------------- */
let room;
async function startRoom() {
  if (room || document.body.classList.contains('no-room')) return;
  try {
    const mod = await import('./room.js');
    room = mod.createRoom($('#room'), { open: openWin, navigate, tip: $('#room-tip'), music });
  } catch (err) {
    console.warn('room failed, falling back to wallpaper', err);
    document.body.classList.add('no-room');
  }
}
function toggleRoom() {
  document.body.classList.toggle('no-room');
  localStorage.setItem('fredt_room', document.body.classList.contains('no-room') ? 'off' : 'on');
  if (!document.body.classList.contains('no-room')) startRoom();
  room?.setActive(!document.body.classList.contains('no-room'));
}
$('#toggleRoom').onclick = () => { toggleRoom(); closeStart(); };
if (localStorage.getItem('fredt_room') === 'off' || mobile.matches) document.body.classList.add('no-room');
startRoom();

/* ---------------- boot ---------------- */
if (/bare/.test(location.hash)) document.body.classList.add('bare');
focusWin($('#win-terminal'));
syncTasks();
if (!mobile.matches) input.focus({ preventScroll: true });
