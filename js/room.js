// The room: a low-res first-person bedroom office, circa 1999, that you swivel around by dragging.
// Clickable things open windows on the desktop.
import * as THREE from 'three';

const PIXEL = 3; // render at 1/3 resolution and scale up for the chunky look

// Poster images live in /img/posters, already pixelated; keep them crisp.
const loader = new THREE.TextureLoader();
function imgTex(src) {
  const t = loader.load(src);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function canvasTex(w, h, draw, { repeat } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.userData.canvas = c;
  return t;
}

const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

/* ---------- textures ---------- */
const wallpaper = () => canvasTex(32, 32, (g, w, h) => {
  g.fillStyle = '#13303a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#18404c'; g.fillRect(0, 0, 4, h); g.fillRect(16, 0, 4, h);
  g.fillStyle = '#c9a227'; g.fillRect(9, 8, 2, 2); g.fillRect(25, 24, 2, 2);
  g.fillStyle = '#6a1b4d'; g.fillRect(9, 24, 2, 2); g.fillRect(25, 8, 2, 2);
}, { repeat: [10, 3] });

const carpet = () => canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#2a2350'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = ['#3a2f6b', '#1d1838', '#ff00c8', '#25ff06', '#4fb3ff'][rnd() < .9 ? (rnd() * 2 | 0) : 2 + (rnd() * 3 | 0)]; g.fillRect(rnd() * w | 0, rnd() * h | 0, 1, 1); }
  // arcade-carpet squiggles
  g.strokeStyle = '#fff105'; g.lineWidth = 1;
  for (let i = 0; i < 4; i++) { g.beginPath(); const y = rnd() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 5 + i) * 3); g.stroke(); }
}, { repeat: [6, 6] });

const wood = () => canvasTex(32, 32, (g, w, h) => {
  g.fillStyle = '#5b3a1e'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { g.fillStyle = rnd() < .5 ? '#4e3118' : '#6a4526'; g.fillRect(0, y, w, 1); }
}, { repeat: [2, 1] });

function screenTex() {
  return canvasTex(128, 96, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#25ff06'; g.font = '10px monospace';
    ['C:\\FREDT> fredt.io', '', 'WELCOME TO', 'FREDT.IO', '', 'click me to', 'open terminal', '', 'C:\\FREDT> _'].forEach((l, i) => g.fillText(l, 6, 12 + i * 10));
  });
}

function posterTex(lines, bg, fg, accent) {
  return canvasTex(96, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = accent; g.fillRect(4, 4, w - 8, 4); g.fillRect(4, h - 8, w - 8, 4);
    g.textAlign = 'center';
    lines.forEach(([txt, size, color], i) => { g.fillStyle = color || fg; g.font = `bold ${size}px sans-serif`; g.fillText(txt, w / 2, 28 + i * 22); });
  });
}

const archTex = () => canvasTex(96, 128, (g, w, h) => {
  g.fillStyle = '#0b0b14'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1793d1';
  g.beginPath(); g.moveTo(48, 14); g.lineTo(84, 92); g.lineTo(62, 80); g.lineTo(48, 64); g.lineTo(34, 80); g.lineTo(12, 92); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
  g.fillText('I USE ARCH', 48, 110); g.fillText('BTW', 48, 123);
});

const nightTex = () => canvasTex(128, 96, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#050018'); grd.addColorStop(1, '#3a0a4a');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = rnd() < .2 ? '#fff105' : '#fff'; g.fillRect(rnd() * w | 0, rnd() * h * .7 | 0, 1, 1); }
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(98, 22, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#050018'; g.beginPath(); g.arc(94, 19, 8, 0, Math.PI * 2); g.fill();
  // a skyline, Charlotte-ish
  g.fillStyle = '#0a0a12';
  [[0, 70, 12], [12, 60, 10], [22, 48, 8], [30, 66, 14], [44, 38, 10], [54, 56, 12], [66, 44, 9], [75, 62, 16], [91, 52, 10], [101, 68, 27]].forEach(([x, y, bw]) => g.fillRect(x, y, bw, h - y));
  g.fillStyle = '#ffd34d';
  for (let i = 0; i < 40; i++) g.fillRect(rnd() * w | 0, 50 + rnd() * 40 | 0, 1, 1);
});

/* ---------- scene ---------- */
export function createRoom(canvas, { open, navigate, tip, music }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050508');
  scene.fog = new THREE.Fog('#0a0612', 5, 12);
  const camera = new THREE.PerspectiveCamera(68, 1, 0.05, 30);
  camera.position.set(0, 1.45, -0.7);
  camera.rotation.order = 'YXZ';

  const lambert = (opts) => new THREE.MeshLambertMaterial(opts);
  const box = (w, h, d, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const plane = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  const W = 3.2, H = 2.8;
  const wallMat = lambert({ map: wallpaper() });
  plane(W * 2, H, wallMat, 0, H / 2, -W);            // front
  plane(W * 2, H, wallMat, 0, H / 2, W, Math.PI);    // back
  plane(W * 2, H, wallMat, -W, H / 2, 0, Math.PI / 2);  // left
  plane(W * 2, H, wallMat, W, H / 2, 0, -Math.PI / 2);  // right
  const floor = plane(W * 2, W * 2, lambert({ map: carpet() }), 0, 0, 0); floor.rotation.x = -Math.PI / 2;
  const ceil = plane(W * 2, W * 2, lambert({ color: '#1a1a22' }), 0, H, 0); ceil.rotation.x = Math.PI / 2;

  // lights: dim ambient, warm desk lamp, green monitor glow, a pink neon strip
  scene.add(new THREE.AmbientLight('#8a7ac0', 1.6));
  const bulb = new THREE.PointLight('#fff1d0', 5, 9, 1.2); bulb.position.set(0, H - 0.2, 0); scene.add(bulb);
  const lamp = new THREE.PointLight('#ffcf8a', 6, 7, 1.6); lamp.position.set(-0.9, 1.55, -2.2); scene.add(lamp);
  const glow = new THREE.PointLight('#25ff06', 3, 3.5, 1.5); glow.position.set(0, 1.2, -1.6); scene.add(glow);
  const neon = new THREE.PointLight('#ff00c8', 4, 6, 1.4); neon.position.set(3.6, 2.5, 0); scene.add(neon);
  box(0.04, 0.04, 6, new THREE.MeshBasicMaterial({ color: '#ff00c8' }), W - 0.05, H - 0.1, 0);

  const hot = []; // clickable meshes: { mesh, label, action }
  const clickable = (obj, label, action) => { obj.traverse(o => { if (o.isMesh) { o.userData.hot = { label, action, root: obj }; hot.push(o); } }); return obj; };

  /* front: desk, CRT, tower, lamp */
  const woodMat = lambert({ map: wood() });
  box(2.6, 0.08, 1.0, woodMat, 0, 0.76, -2.55);
  [[-1.2, -2.95], [1.2, -2.95], [-1.2, -2.15], [1.2, -2.15]].forEach(([x, z]) => box(0.08, 0.76, 0.08, woodMat, x, 0.38, z));
  const beige = lambert({ color: '#d8cfb4' });
  const crt = new THREE.Group(); scene.add(crt);
  box(0.78, 0.62, 0.62, beige, 0, 1.13, -2.65, crt);
  box(0.6, 0.12, 0.4, beige, 0, 0.86, -2.65, crt);
  const scr = screenTex();
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshBasicMaterial({ map: scr }));
  screen.position.set(0, 1.15, -2.335); crt.add(screen);
  clickable(crt, '🖥️ terminal.exe', () => open('terminal'));
  box(0.9, 0.04, 0.28, beige, 0, 0.8, -2.2); // keyboard
  const tower = new THREE.Group(); scene.add(tower);
  box(0.26, 0.6, 0.6, beige, 0.95, 1.1, -2.6, tower);
  box(0.02, 0.02, 0.01, new THREE.MeshBasicMaterial({ color: '#25ff06' }), 0.95, 1.3, -2.295, tower);
  clickable(tower, '💻 github', () => navigate('github'));
  const lampG = new THREE.Group(); scene.add(lampG);
  box(0.04, 0.6, 0.04, lambert({ color: '#222' }), -0.9, 1.1, -2.6, lampG);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ffcf8a', side: THREE.DoubleSide }));
  shade.position.set(-0.9, 1.45, -2.55); lampG.add(shade);
  const ambient = scene.children.find(o => o.isAmbientLight);
  let lightsOn = localStorage.getItem('fredt_lights') !== 'off';
  function setLights(on) {
    lightsOn = on;
    lamp.visible = bulb.visible = on;
    ambient.intensity = on ? 1.6 : 0.35;
    shade.material.color.set(on ? '#ffcf8a' : '#3a3020');
    try { localStorage.setItem('fredt_lights', on ? 'on' : 'off'); } catch {}
  }
  setLights(lightsOn);
  clickable(lampG, '💡 lights on/off', () => setLights(!lightsOn));
  // posters above the desk
  const homePoster = plane(0.7, 0.93, lambert({ map: posterTex([['WORLD', 18, '#fff105'], ['WIDE', 18, '#25ff06'], ['WEB', 18, '#ff00c8'], ['fred\'s', 13], ['homepage', 13]], '#000060', '#fff', '#ff00c8') }), -1.4, 1.95, -W + 0.01);
  clickable(homePoster, '🌐 fred\'s_homepage.htm', () => open('homepage'));
  const manna = plane(0.6, 0.8, lambert({ map: posterTex([['DAILY', 16, '#5b3a1e'], ['MANNA', 16, '#5b3a1e'], ['round up', 11, '#333'], ['for your', 11, '#333'], ['church', 11, '#333']], '#f6e7c1', '#000', '#c9a227') }), 1.45, 1.95, -W + 0.01);
  clickable(manna, '🍞 daily manna', () => navigate('manna'));

  /* right wall: arch poster and the physique poster */
  const archPoster = plane(0.75, 1.0, lambert({ map: archTex() }), W - 0.01, 1.75, -1.6, -Math.PI / 2);
  clickable(archPoster, '🐧 i use arch btw (github)', () => navigate('github'));
  const physique = plane(0.75, 1.0, lambert({ map: posterTex([['NPC', 14, '#fff'], ['CLASSIC', 14, '#fff105'], ['PHYSIQUE', 14, '#fff105'], ["4TH '23", 13, '#ff00c8'], ["7TH '25", 13, '#ff00c8']], '#300', '#fff', '#fff105') }), W - 0.01, 1.75, 0.2, -Math.PI / 2);
  clickable(physique, '💪 gains.bmp', () => open('gains'));

  /* left wall: window + TV with a console */
  const win = plane(1.6, 1.1, new THREE.MeshBasicMaterial({ map: nightTex() }), -W + 0.01, 1.7, -0.8, Math.PI / 2);
  const sash = lambert({ color: "#ddd" });
  box(0.05, 1.2, 0.06, sash, -W + 0.03, 1.7, -1.62); box(0.05, 1.2, 0.06, sash, -W + 0.03, 1.7, 0.02);
  box(0.05, 0.06, 1.7, sash, -W + 0.03, 2.27, -0.8); box(0.05, 0.06, 1.7, sash, -W + 0.03, 1.13, -0.8); box(0.05, 1.1, 0.04, sash, -W + 0.03, 1.7, -0.8);
  clickable(win, '🌙 charlotte at night (x.com)', () => navigate('x'));
  const tvG = new THREE.Group(); scene.add(tvG);
  box(0.9, 0.5, 0.6, woodMat, -W + 0.45, 0.25, 1.4, tvG);
  box(0.6, 0.5, 0.55, lambert({ color: '#1b1b1b' }), -W + 0.42, 0.76, 1.4, tvG);
  const staticTex = canvasTex(64, 48, () => {});
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), new THREE.MeshBasicMaterial({ map: staticTex }));
  tvScreen.position.set(-W + 0.725, 0.77, 1.4); tvScreen.rotation.y = Math.PI / 2; tvG.add(tvScreen);
  box(0.3, 0.06, 0.22, lambert({ color: '#5a5a6a' }), -W + 0.45, 0.53, 1.0, tvG); // console
  clickable(tvG, '📺 youtube', () => navigate('youtube'));

  /* back wall (behind you): bookshelf, pennant, cross, boombox */
  const shelf = new THREE.Group(); scene.add(shelf);
  box(1.6, 2.0, 0.05, woodMat, -1.2, 1.0, W - 0.3, shelf);
  for (let s = 0; s < 5; s++) box(1.6, 0.04, 0.4, woodMat, -1.2, 0.16 + s * 0.47, W - 0.5, shelf);
  [-2.0, -0.4].forEach(x => box(0.05, 2.0, 0.4, woodMat, x, 1.0, W - 0.5, shelf));
  for (let s = 0; s < 4; s++) {
    let x = -1.9;
    while (x < -0.55) {
      const bw = 0.05 + rnd() * 0.06, bh = 0.25 + rnd() * 0.15;
      box(bw, bh, 0.24, lambert({ color: ['#a01c2c', '#1c4fa0', '#e0b030', '#2c8a3a', '#6a1b9a', '#ddd'][rnd() * 6 | 0] }), x + bw / 2, 0.18 + s * 0.47 + bh / 2, W - 0.5, shelf);
      x += bw + 0.01;
    }
  }
  clickable(shelf, '📜 work_xp.txt', () => open('xp'));
  const pennantTex = canvasTex(128, 48, (g, w, h) => {
    g.fillStyle = '#3e8ede'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h / 2); g.lineTo(0, h); g.closePath(); g.fill();
    g.fillStyle = '#4b2a14'; g.fillRect(0, 0, 8, h);
    g.fillStyle = '#fff'; g.font = 'bold 16px serif'; g.fillText('TUFTS', 16, 30);
  });
  const pennant = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.38), lambert({ map: pennantTex, transparent: true, alphaTest: 0.5 }));
  pennant.position.set(1.0, 2.0, W - 0.01); pennant.rotation.y = Math.PI; scene.add(pennant);
  clickable(pennant, '🏊 tufts swimming & diving', () => open('xp'));
  const crossG = new THREE.Group(); scene.add(crossG);
  box(0.05, 0.36, 0.03, woodMat, 0.2, 2.1, W - 0.02, crossG); box(0.22, 0.05, 0.03, woodMat, 0.2, 2.18, W - 0.02, crossG);
  const boom = new THREE.Group(); scene.add(boom);
  box(0.6, 0.3, 0.2, lambert({ color: '#222' }), 1.0, 0.95, W - 0.3, boom);
  [-0.17, 0.17].forEach(dx => { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 10), lambert({ color: '#555' })); sp.rotation.x = Math.PI / 2; sp.position.set(1.0 + dx, 0.95, W - 0.41); boom.add(sp); });
  box(0.7, 0.8, 0.4, woodMat, 1.0, 0.4, W - 0.3);
  clickable(boom, '🎵 fredt_theme.mid', () => open('midi'));
  // tape-deck keys on top: play latches down while the music runs, stop pops it back up
  const keyY = 0.95 + 0.15 + 0.015;
  const playKey = box(0.13, 0.035, 0.09, lambert({ color: '#2fd02f', emissive: '#003300' }), 0.86, keyY, W - 0.34);
  const stopKey = box(0.13, 0.035, 0.09, lambert({ color: '#d8d8e0', emissive: '#151515' }), 1.01, keyY, W - 0.34);
  const led = box(0.03, 0.03, 0.01, new THREE.MeshBasicMaterial({ color: '#330000' }), 1.0, 1.04, W - 0.405);
  const setKeys = playing => {
    playKey.position.y = keyY - (playing ? 0.022 : 0);
    led.material.color.set(playing ? '#25ff06' : '#330000');
  };
  clickable(playKey, '▶ play', () => music.play());
  clickable(stopKey, '■ stop', () => music.stop());
  music.onChange(setKeys); setKeys(music.isPlaying());

  /* games corner: the box-art posters, the painting, and dice on the desk */
  const bwPoster = plane(0.75, 0.91, lambert({ map: imgTex('/img/posters/broodwar.png') }), W - 0.01, 1.75, 1.9, -Math.PI / 2);
  clickable(bwPoster, '👾 starcraft: brood war', () => open('homepage'));
  const wowPoster = plane(0.7, 1.0, lambert({ map: imgTex('/img/posters/wow.png') }), 2.3, 1.75, W - 0.01, Math.PI);
  clickable(wowPoster, '⚔️ world of warcraft', () => open('homepage'));
  const dndPoster = plane(0.62, 0.81, lambert({ map: imgTex('/img/posters/dnd.png') }), 2.45, 1.95, -W + 0.01);
  clickable(dndPoster, '🐉 dungeons & dragons (roll the dice on the desk)', () => {});
  const art = new THREE.Group(); scene.add(art);
  box(0.05, 1.14, 0.88, lambert({ color: '#b8860b', emissive: '#2a1a00' }), -W + 0.04, 1.9, 1.35, art);
  const canvasArt = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.01), lambert({ map: imgTex('/img/posters/frazetta.png') }));
  canvasArt.position.set(-W + 0.07, 1.9, 1.35); canvasArt.rotation.y = Math.PI / 2; art.add(canvasArt);
  clickable(art, '🗡️ frank frazetta', () => {});

  /* the trophy table: both trophies and two dumbbells; two more dumbbells on the floor by the bookshelf */
  const iron = lambert({ color: '#3a3a44' }), chrome = lambert({ color: '#c8c8d4' });
  const table = new THREE.Group(); scene.add(table);
  box(0.5, 0.5, 1.6, lambert({ color: '#333' }), W - 0.4, 0.25, 0.2, table);
  const dumbbell = (parent, x, y, z, ry, r = 0.055) => {
    const db = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), chrome); bar.rotation.z = Math.PI / 2; db.add(bar);
    [-0.1, 0.1].forEach(dx => { const hex = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 6), iron); hex.rotation.z = Math.PI / 2; hex.position.x = dx; db.add(hex); });
    db.position.set(x, y + r, z); db.rotation.y = ry; parent.add(db);
  };
  dumbbell(table, W - 0.4, 0.5, 0.55, Math.PI / 2 + 0.15, 0.06);
  dumbbell(table, W - 0.4, 0.5, 0.85, Math.PI / 2 - 0.1, 0.06);
  clickable(table, '💪 gains.bmp', () => open('gains'));
  const floorWeights = new THREE.Group(); scene.add(floorWeights);
  dumbbell(floorWeights, 0.05, 0, 2.45, 0.9, 0.07);
  dumbbell(floorWeights, 0.4, 0, 2.05, -0.35, 0.07);
  clickable(floorWeights, '💪 gains.bmp', () => open('gains'));
  const trophy = new THREE.Group(); scene.add(trophy);
  box(0.16, 0.08, 0.16, lambert({ color: '#111' }), W - 0.4, 0.54, -0.35, trophy);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.04, 0.18, 8), lambert({ color: '#e0b030', emissive: '#3a2a00' })); cup.position.set(W - 0.4, 0.71, -0.35); trophy.add(cup);
  const trophy2 = new THREE.Group(); scene.add(trophy2);
  box(0.14, 0.07, 0.14, lambert({ color: '#111' }), W - 0.4, 0.535, 0.1, trophy2);
  const cup2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.035, 0.15, 8), lambert({ color: '#c0c0c8', emissive: '#202028' })); cup2.position.set(W - 0.4, 0.68, 0.1); trophy2.add(cup2);
  clickable(trophy, '🏆 4th, Classic Physique, Elite Muscle Classic 2023', () => open('gains'));
  clickable(trophy2, '🏆 7th, Classic Physique, NPC Mid-Atlantic Classic 2025', () => open('gains'));

  const dice = [];
  const die = (geo, color, x, z, sides) => {
    const m = new THREE.Mesh(geo, lambert({ color, flatShading: true, emissive: '#110000' }));
    m.position.set(x, 0.8 + 0.05, z); m.rotation.set(rnd() * 3, rnd() * 3, 0);
    m.userData.sides = sides; scene.add(m); dice.push(m); return m;
  };
  die(new THREE.IcosahedronGeometry(0.055), '#c0142e', 0.62, -2.15, 20);
  die(new THREE.OctahedronGeometry(0.05), '#1c5fd0', 0.78, -2.3, 8);
  die(new THREE.BoxGeometry(0.06, 0.06, 0.06), '#f2f2f2', 0.55, -2.35, 6);
  const spins = new Map();
  dice.forEach(d => clickable(d, `🎲 d${d.userData.sides}: click to roll`, () => {
    const roll = 1 + Math.floor(Math.random() * d.userData.sides);
    spins.set(d, { until: performance.now() + 600 });
    setTimeout(() => {
      d.userData.hot.label = `🎲 d${d.userData.sides}: rolled ${roll}${d.userData.sides === 20 && roll === 20 ? ' NAT 20!!' : ''}`;
      if (hovered?.root === d) tip.textContent = d.userData.hot.label;
    }, 600);
  }));

  /* ---------- look around ---------- */
  const look = Number((location.hash.match(/look=(-?\d+)/) || [])[1] || 0) * Math.PI / 180;
  let yaw = look, pitch = -0.06, targetYaw = look, targetPitch = -0.06, active = true;
  let drag = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null;

  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hot, false)[0];
    return hit && hit.distance < 6 ? hit.object.userData.hot : null;
  }
  function setHover(h, e) {
    if (hovered?.root !== h?.root) {
      hovered?.root.traverse(o => o.isMesh && o.material.emissive && o.material.emissive.setHex(o.userData.baseEmissive ?? 0));
      h?.root.traverse(o => { if (o.isMesh && o.material.emissive) { o.userData.baseEmissive ??= o.material.emissive.getHex(); o.material.emissive.setHex(0x332200); } });
    }
    hovered = h;
    tip.hidden = !h;
    if (h) { tip.textContent = h.label; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; }
    canvas.style.cursor = h ? 'pointer' : '';
  }

  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, yaw: targetYaw, pitch: targetPitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      targetYaw = drag.yaw + dx * 0.006;
      targetPitch = Math.max(-0.5, Math.min(0.35, drag.pitch + dy * 0.004));
      setHover(null, e);
    } else setHover(pick(e), e);
  });
  canvas.addEventListener('pointerup', e => {
    canvas.classList.remove('dragging');
    if (drag && !drag.moved) { const h = pick(e); if (h) h.action(); }
    drag = null;
  });
  canvas.addEventListener('pointerleave', e => setHover(null, e));
  addEventListener('keydown', e => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowLeft') targetYaw += 0.25;
    if (e.key === 'ArrowRight') targetYaw -= 0.25;
  });

  function resize() {
    renderer.setSize(Math.ceil(innerWidth / PIXEL), Math.ceil(innerHeight / PIXEL), false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sCtx = staticTex.userData.canvas.getContext('2d');
  const scrCtx = scr.userData.canvas.getContext('2d');
  let frame = 0;
  function loop(t) {
    if (!active) return;
    requestAnimationFrame(loop);
    if (document.hidden) return;
    frame++;
    const sway = reduce ? 0 : Math.sin(t / 2400) * 0.02;
    yaw += (targetYaw - yaw) * 0.12;
    pitch += (targetPitch - pitch) * 0.12;
    camera.rotation.set(pitch + (reduce ? 0 : Math.sin(t / 1700) * 0.006), yaw + sway, 0);
    for (const [d, s] of spins) {
      if (t > s.until) { spins.delete(d); continue; }
      d.rotation.x += 0.4; d.rotation.y += 0.3; d.position.y = 0.85 + Math.sin((s.until - t) / 600 * Math.PI) * 0.12;
    }
    if (frame % 3 === 0) {
      // TV static
      const img = sCtx.createImageData(64, 48);
      for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255 | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      sCtx.putImageData(img, 0, 0); staticTex.needsUpdate = true;
    }
    if (frame % 30 === 0) {
      // blinking cursor on the CRT
      scrCtx.fillStyle = (frame / 30) % 2 ? '#000' : '#25ff06';
      scrCtx.fillRect(66, 86, 6, 2); scr.needsUpdate = true;
    }
    if (lightsOn) lamp.intensity = 6 + (reduce ? 0 : (Math.random() < 0.02 ? -2 : 0));
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);

  return {
    setActive(on) { if (on && !active) { active = true; requestAnimationFrame(loop); } else if (!on) active = false; },
  };
}
