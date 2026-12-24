/* The opening film. Shot one: a developer's desk in 1996. The camera pushes into the monitor
   and comes out in a city made of source code, one tower per service. Seen from above, the city is a circuit board.
   Everything is modelled here in code. film(canvas) returns draw(progress, seconds). */
'use strict';
function film(cv) {
  const T = THREE, r = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(1996);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (p, a, b) => clamp((p - a) / (b - a)), io = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

  /* ================= Shot one: the room ================= */
  const room = new T.Scene(); room.background = new T.Color('#0a1413'); room.fog = new T.Fog('#0a1413', 6, 13);
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .72, metalness: .04, ...o });
  const add = (g, m, x, y, z, p = room) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const beige = M('#cdbf9f'), beigeD = M('#a99b7c'), black = M('#17191a', { roughness: .5 });
  const rr = (w, h, q, S = T.Shape) => { const s = new S(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };

  const wall = add(new T.PlaneGeometry(16, 8), M('#35524b', { roughness: .95 }), 0, 3, -2.1); wall.castShadow = false;
  box(8.4, .12, 2.7, M(0xffffff, { map: tex(1024, 256, (x, w, h) => { x.fillStyle = '#6b4226'; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { x.strokeStyle = `rgba(${rnd() < .5 ? '30,14,6' : '170,110,64'},${.05 + rnd() * .12})`; x.lineWidth = 1 + rnd() * 2; const y = rnd() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + rnd() * 14 - 7, w * .6, y + rnd() * 14 - 7, w, y); x.stroke(); } }), roughness: .45 }), 0, -.06, 0);

  // Monitor: moulded front, tapered back, bulging glass
  function monitor(w, h, map, glow) {
    const g = new T.Group(), sw = w * .8, sh = h * .74, s = rr(w, h, .09); s.holes.push(rr(sw, sh, .09, T.Path));
    const f = add(new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .03, bevelThickness: .035, bevelSegments: 3, curveSegments: 8 }), beige, 0, h * .03, 0, g); f.position.y = 0;
    const lip = rr(sw + .05, sh + .05, .1); lip.holes.push(rr(sw - .07, sh - .07, .08, T.Path)); add(new T.ExtrudeGeometry(lip, { depth: .07, bevelEnabled: false }), M('#5e5746'), 0, 0, .2, g);
    const back = add(new T.CylinderGeometry(w * .43, w * .66, .95, 4, 1), beigeD, 0, 0, -.45, g); back.rotation.set(-Math.PI / 2, Math.PI / 4, 0, 'XYZ'); back.scale.set(1, 1, h / w);
    const pg = new T.PlaneGeometry(sw, sh, 30, 22), a = pg.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / sw * 2, v = a.getY(i) / sh * 2; a.setZ(i, .09 - .055 * (u * u + v * v)); }
    const scr = new T.Mesh(pg, new T.MeshBasicMaterial({ map, color: glow })); scr.position.z = .17; g.add(scr);
    for (let i = 0; i < 9; i++) box(.05, .012, .02, beigeD, -w * .36 + i * .07, -h * .455, .335, g); box(.12, .05, .03, beigeD, w * .36, -h * .447, .34, g);
    const led = new T.Mesh(new T.SphereGeometry(.013, 10, 8), new T.MeshBasicMaterial({ color: '#ff9a3c' })); led.position.set(w * .27, -h * .447, .345); g.add(led);
    const st = add(new T.CylinderGeometry(w * .2, w * .27, .13, 28), beigeD, 0, -h / 2 - .08, -.12, g); st.scale.z = .85; g.userData = { scr, sh }; return g;
  }
  const SRC = ['// 5 girders of 16 feet, sold by the foot', 'export function line(item, pieces, length) {', '  const feet = pieces * length;', '  stock.take(item, pieces);', '  return { feet, amount: feet * item.rate };', '}', '', 'test("bills a girder by the foot", () => {', '  const bill = line(girder, 5, 16);', '  expect(bill.feet).toBe(80);', '});'];
  let typed = -1; const mainC = document.createElement('canvas'); mainC.width = 1024; mainC.height = 768; const mx = mainC.getContext('2d'), mainT = new T.CanvasTexture(mainC); mainT.anisotropy = 8;
  function screen(sec) {
    const total = SRC.join('\n').length, n = Math.min(total, Math.floor(90 + sec * 22)), blink = Math.floor(sec * 2) % 2, k = n * 2 + blink; if (k === typed) return; typed = k;
    mx.fillStyle = '#04201d'; mx.fillRect(0, 0, 1024, 768); const q = mx.createRadialGradient(512, 360, 60, 512, 384, 640); q.addColorStop(0, 'rgba(40,150,128,.32)'); q.addColorStop(1, 'rgba(0,0,0,.35)'); mx.fillStyle = q; mx.fillRect(0, 0, 1024, 768);
    mx.fillStyle = '#ff8b3d'; mx.fillRect(56, 50, 912, 50); mx.fillStyle = '#04201d'; mx.font = '700 29px "Chivo Mono",monospace'; mx.fillText('DOSTEX   bill.ts   main', 74, 85);
    mx.font = '500 31px "Chivo Mono",monospace'; let left = n, y = 156, cx = 74, cy = y;
    for (const l of SRC) { if (left <= 0) break; const s = l.slice(0, left); mx.fillStyle = /^(export|test|\})/.test(l) ? '#ffe1b0' : '#7ff0d2'; mx.shadowColor = '#4fe0bd'; mx.shadowBlur = 12; mx.fillText(s, 74, y); cx = 74 + mx.measureText(s).width; cy = y; left -= l.length + 1; y += 45; }
    mx.shadowBlur = 0; if (blink) { mx.fillStyle = '#ffe1b0'; mx.fillRect(cx + 5, cy - 26, 17, 33); }
    if (n >= total) { mx.fillStyle = '#7ff0d2'; mx.fillText('> 1 passed, 0 failed', 74, 716); }
    mx.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 768; i += 4) mx.fillRect(0, i, 1024, 1.6); mainT.needsUpdate = true;
  }
  screen(0);
  const crt = monitor(1.72, 1.42, mainT, '#ffffff'); crt.position.set(.95, .88, -.35); crt.rotation.y = -.1; room.add(crt);
  const crt2 = monitor(1.08, .92, tex(512, 384, (x, w, h) => { x.fillStyle = '#1d0f05'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3110'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 48); x.lineTo(w, i * 48); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); } x.strokeStyle = '#ffab55'; x.lineWidth = 5; x.shadowColor = '#ff8b3d'; x.shadowBlur = 14; x.beginPath(); for (let i = 0; i <= 64; i++) x.lineTo(i * 8, 250 - Math.sin(i * .35) * 34 - i * 2 + Math.sin(i * 1.7) * 14); x.stroke(); x.font = '700 30px "Chivo Mono",monospace'; x.fillStyle = '#ffd4a0'; x.fillText('STOCK', 26, 52); }), '#e8e0d8'); crt2.position.set(2.72, .62, -.5); crt2.rotation.y = -.5; room.add(crt2);

  // Tower PC
  const pc = new T.Group(); pc.position.set(-.4, .78, -.6); pc.rotation.y = .16; room.add(pc); box(.68, 1.56, 1.25, beige, 0, 0, 0, pc);
  [[.55, .2], [.31, .2], [.07, .2]].forEach(([y, h], i) => { box(.58, h, .03, M(i === 1 ? '#c4b594' : '#d6c9aa'), 0, y, .635, pc); if (i === 1) { box(.5, .02, .02, black, 0, y + .02, .655, pc); box(.06, .03, .02, beigeD, .22, y - .055, .655, pc); } });
  box(.58, .13, .03, M('#d6c9aa'), 0, -.13, .635, pc); box(.36, .018, .02, black, 0, -.12, .655, pc); for (let i = 0; i < 9; i++) box(.5, .014, .02, beigeD, 0, -.36 - i * .038, .63, pc);
  const pled = new T.Mesh(new T.BoxGeometry(.03, .016, .01), new T.MeshBasicMaterial({ color: '#53ffb0' })); pled.position.set(-.2, -.24, .64); pc.add(pled); const hled = pled.clone(); hled.material = new T.MeshBasicMaterial({ color: '#ff8b3d' }); hled.position.x = -.13; pc.add(hled);

  // Keyboard, mouse, disks
  const kb = new T.Group(); kb.position.set(.86, .05, .82); kb.rotation.set(.06, -.05, 0); room.add(kb); box(1.62, .07, .56, beige, 0, 0, 0, kb);
  const keys = new T.InstancedMesh(new T.BoxGeometry(.078, .05, .078), M('#e4d9bd', { roughness: .6 }), 75), m4 = new T.Matrix4(); let ki = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 15; x++) { m4.makeTranslation(-.7 + x * .1, .055, -.19 + y * .096); keys.setMatrixAt(ki++, m4); } keys.castShadow = true; kb.add(keys); box(.52, .052, .078, M('#e4d9bd'), -.05, .056, .194, kb);
  const ms = add(new T.SphereGeometry(.11, 20, 14), beige, 1.98, .04, .86); ms.scale.set(.8, .5, 1.25);
  const lab = (c, t) => tex(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = '#efe6cf'; x.fillRect(16, 46, 96, 74); x.fillStyle = '#23201a'; x.font = '700 17px "Chivo Mono",monospace'; x.fillText(t, 22, 76); x.fillRect(22, 88, 78, 2); x.fillRect(22, 102, 60, 2); x.fillStyle = '#9d9a90'; x.fillRect(38, 4, 54, 34); x.fillStyle = c; x.fillRect(70, 9, 13, 24); });
  [['#0f6b66', 'v1.0'], ['#b5451f', 'BACKUP'], ['#22262b', 'v2.4'], ['#c99a2e', 'DRIVERS'], ['#0f6b66', 'SRC 3/7']].forEach(([c, t], i) => { const f = add(new T.BoxGeometry(.33, .017, .33), [M(c), M(c), M(c, { map: lab(c, t), color: '#fff' }), M(c), M(c), M(c)], [-.36, -.33, -.37, -1.32, -1.0][i], [.012, .03, .048, .012, .013][i], [.78, .8, .77, .62, .98][i]); f.rotation.y = [.2, .5, -.15, .7, -.4][i]; });
  const cd = add(new T.RingGeometry(.035, .185, 48), new T.MeshStandardMaterial({ color: '#c8d4d0', metalness: .9, roughness: .22, side: T.DoubleSide }), 2.36, .012, .62); cd.rotation.x = -Math.PI / 2;
  const cable = (pts, c, q = .017) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 50, q, 7), M(c), 0, 0, 0);
  cable([V(.1, .06, .62), V(-.1, .02, .35), V(-.3, .02, .2), V(-.45, .1, -.1)], '#8f856d'); cable([V(1.98, .06, .74), V(2.05, .02, .35), V(1.75, .02, .05), V(1.5, .06, -.5)], '#8f856d'); cable([V(2.7, .1, -1), V(2.3, .03, -1.25), V(1.4, .03, -1.3), V(.3, .05, -1.35), V(-.5, .2, -1.3)], '#1c2022', .026);

  // Desk lamp
  const lm = M('#8c2f1b', { roughness: .4 }); add(new T.CylinderGeometry(.2, .22, .05, 30), lm, -1.86, .03, -.5); const arm = (a, b) => { const d = b.clone().sub(a), o = add(new T.CylinderGeometry(.018, .018, d.length(), 10), black, 0, 0, 0); o.position.copy(a.clone().add(b).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }; arm(V(-1.86, .05, -.5), V(-2.12, 1.0, -.6)); arm(V(-2.12, 1.0, -.6), V(-1.5, 1.72, -.35));
  const shade = add(new T.CylinderGeometry(.075, .27, .34, 32, 1, true), new T.MeshStandardMaterial({ color: '#8c2f1b', side: T.DoubleSide, roughness: .4 }), -1.42, 1.66, -.31); shade.rotation.set(.12, 0, .42); const bulb = new T.Mesh(new T.SphereGeometry(.085, 16, 12), new T.MeshBasicMaterial({ color: '#fff0cf' })); bulb.position.set(-1.37, 1.57, -.3); room.add(bulb);
  const lamp = new T.SpotLight('#ffa24f', 5.2, 7, .98, .65, 1.4); lamp.position.set(-1.37, 1.62, -.3); lamp.target.position.set(-.6, 0, .35); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.002; lamp.shadow.radius = 5; room.add(lamp, lamp.target);

  // Window: blinds with sodium street light behind, and the stripes it throws on the wall
  const win = new T.Mesh(new T.PlaneGeometry(2.5, 2.1), new T.MeshBasicMaterial({ map: tex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f4a52'); g.addColorStop(.55, '#a5561f'); g.addColorStop(1, '#ff9a3a'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) })); win.position.set(1.65, 2.42, -2.05); room.add(win);
  const slat = M('#6d705c', { roughness: .6 }); for (let i = 0; i < 17; i++) { const s = box(2.62, .012, .13, slat, 1.65, 1.44 + i * .125, -1.96); s.rotation.x = .62; s.castShadow = false; } box(2.75, .1, .14, M('#41463a'), 1.65, 3.5, -1.98); box(2.75, .09, .16, M('#41463a'), 1.65, 1.33, -1.98);
  const strp = new T.Mesh(new T.PlaneGeometry(3.6, 2.6), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .34, map: tex(256, 256, (x, w, h) => { for (let i = 0; i < 13; i++) { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#000'); g.addColorStop(.4, '#ff8f38'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 8 + i * 19, w, 8); } }) })); strp.position.set(-1.75, 2.35, -2.07); strp.rotation.z = -.13; room.add(strp);
  room.add(new T.HemisphereLight('#4f7f7c', '#2a1710', .55)); const glow = new T.PointLight('#8fe0cc', .5, 3.4, 1.6); glow.position.set(1, 1.05, .85); room.add(glow); const sod = new T.PointLight('#ff8a3a', 1.1, 5, 1.5); sod.position.set(1.8, 2.7, -1.4); room.add(sod); const key = new T.DirectionalLight('#ffd2a0', .62); key.position.set(3, 4, 5); room.add(key);

  /* ================= Shot two: the city of source code ================= */
  const city = new T.Scene(), night = '#0b2624'; city.background = new T.Color(night); const fog = city.fog = new T.Fog(night, 10, 74);
  const CODE = [
    ['<Suspense fallback={<Skeleton/>}>', 'const [items] = useStore(s => s.bill)', 'return <Counter items={items} />', '@media (width < 40rem) { grid: none }', 'router.get("/bills/:id", show)', 'export default function Page() {', '  scene.add(athlete)', '</Suspense>'],
    ['const { data } = useQuery(stock)', '<FlatList data={sizes} />', 'onReconnect(() => queue.flush())', '  await db.write(sale)', '  if (!online) saveOnPhone(bill)', 'Share.open({ url: receipt.pdf })', '  <Text>Saved on this phone</Text>', '}'],
    ['insert into entries (account, amount)', '  values (cash, +2999), (sales, -2999)', 'check (sum(debit) = sum(credit))', 'select balance from khata', 'const short = counted - expected', 'stock.move(from, to, pieces)', 'if (bill.discount > limit) askManager()', 'commit;'],
    ['on: { push: { branches: [main] } }', '  run: npm ci && npm test', 'pg_dump $DATABASE | encrypt', 'FROM node:22-slim AS build', '  schedule: every night', '  healthCheckPath: /healthz', 'npm run migrate', 'cache-control: public, max-age=3600'],
    ['PASS  one shop cannot open another', 'PASS  a bill is saved only once', 'assert.equal(res.statusCode, 404)', 'five wrong passwords, then wait', 'PASS  a return puts stock back', 'default-src \'none\'', 'grant select on bills to reader;', 'PASS  the drawer adds up']];
  const side = CODE.map((L, k) => tex(512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0f4a45'); g.addColorStop(.5, '#0a3532'); g.addColorStop(1, '#0c3f3b'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.font = '600 21px "Chivo Mono",monospace'; for (let i = 0; i < 36; i++) { const s = L[(i * 3 + (i >> 3)) % L.length], v = rnd(); x.fillStyle = v < .09 ? '#ff9348' : v < .4 ? '#ffe6bd' : '#6fe6cb'; x.globalAlpha = v < .4 ? .96 : .5 + rnd() * .4; x.fillText(s, 20 + (i % 4) * 9, 26 + i * 28.4); } x.globalAlpha = 1; x.fillStyle = 'rgba(150,255,228,.55)'; x.fillRect(0, 0, 3, h); x.fillRect(w - 3, 0, 3, h); }, true));
  const topT = k => tex(256, 256, x => { x.fillStyle = '#0d1f1e'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#c8963f'; x.lineWidth = 5; x.strokeRect(14, 14, 228, 228); x.fillStyle = '#c8963f'; for (let i = 0; i < 9; i++) { x.fillRect(30 + i * 23, 0, 11, 12); x.fillRect(30 + i * 23, 244, 11, 12); x.fillRect(0, 30 + i * 23, 12, 11); x.fillRect(244, 30 + i * 23, 12, 11); } x.beginPath(); x.arc(42, 42, 8, 0, 7); x.fill(); x.fillStyle = '#f3e3c0'; x.font = '700 32px "Chivo Mono",monospace'; x.textAlign = 'center'; x.fillText(['WEB', 'PHONE', 'SYSTEMS', 'HOSTING', 'TESTS'][k], 128, 128); x.font = '500 20px "Chivo Mono",monospace'; x.fillText('DX-2026', 128, 160); });
  const tops = CODE.map((_, k) => topT(k)), STOPS = [[-1, -22], [1, -42], [-1, -62], [1, -82], [-1, -102]];
  const mats = k => { const s = new T.MeshBasicMaterial({ map: side[k] }), t = new T.MeshBasicMaterial({ map: tops[k] }); return [s, s, t, t, s, s]; }, MT = CODE.map((_, k) => mats(k));
  const tower = (w, h) => { const g = new T.BoxGeometry(w, h, w); g.translate(0, h / 2, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) if (i < 8 || i > 15) uv.setY(i, uv.getY(i) * h / (w * 2)); return g; };
  const taken = (x, z) => STOPS.some(([s, sz]) => Math.abs(x - s * 6.4) < 5 && Math.abs(z - sz) < 5.2);
  [5, 8.5, 13, 19].forEach((h, q) => CODE.forEach((_, k) => { const P = []; for (let gx = -6; gx <= 6; gx++) for (let gz = 0; gz < 29; gz++) { if (gx === 0) continue; const x = gx * 5.4 + Math.sign(gx) * .4, z = 4 - gz * 4.9, v = rnd(); if (v < .13 || taken(x, z)) continue; if (Math.floor(rnd() * 4) !== q % 4 || Math.floor(rnd() * 5) !== k) { P.push(null); continue; } P.push([x, z]); } const L = P.filter(Boolean); if (!L.length) return; const im = new T.InstancedMesh(tower(3, h), MT[k], L.length); L.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); im.setMatrixAt(i, m4); }); im.frustumCulled = false; city.add(im); }));
  const fill = []; for (let gx = -6; gx <= 6; gx++) for (let gz = 0; gz < 29; gz++) if (gx) { const x = gx * 5.4 + Math.sign(gx) * .4, z = 4 - gz * 4.9; if (!taken(x, z) && rnd() < .72) fill.push([x, z]); }
  CODE.forEach((_, k) => { const L = fill.filter((_, i) => i % 5 === k); [2.6, 6.8].forEach((h, q) => { const S = L.filter((_, i) => i % 2 === q), im = new T.InstancedMesh(tower(2.5, h), MT[k], S.length); S.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); im.setMatrixAt(i, m4); }); im.frustumCulled = false; city.add(im); }); });
  const heroes = STOPS.map(([s, z], k) => { const o = new T.Mesh(tower(5.2, 17), MT[k].map((m, i) => i === 2 || i === 3 ? m : m.clone())); o.position.set(s * 6.9, 0, z); city.add(o); const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(5.3, 17.1, 5.3)), new T.LineBasicMaterial({ color: '#ff9348', transparent: true })); e.position.set(s * 6.9, 8.55, z); city.add(e); return { o, e }; });

  const floorT = tex(1024, 1024, (x, w, h) => { x.fillStyle = '#0a2a27'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; for (let i = 0; i < 120; i++) { let a = Math.round(rnd() * 32) * 32, b = Math.round(rnd() * 32) * 32; x.strokeStyle = rnd() < .16 ? '#c8963f' : '#1c5f57'; x.lineWidth = rnd() < .3 ? 7 : 4; x.beginPath(); x.moveTo(a, b); const s = [a, b]; for (let k = 0; k < 4; k++) { const d = Math.floor(rnd() * 8) * Math.PI / 4, l = (1 + Math.floor(rnd() * 5)) * 32; a += Math.round(Math.cos(d)) * l; b += Math.round(Math.sin(d)) * l; x.lineTo(a, b); } x.stroke(); for (const [p, q] of [s, [a, b]]) { x.fillStyle = '#c8963f'; x.beginPath(); x.arc(p, q, 9, 0, 7); x.fill(); x.fillStyle = '#061816'; x.beginPath(); x.arc(p, q, 4, 0, 7); x.fill(); } } }, true); floorT.repeat.set(5, 9);
  const fl = new T.Mesh(new T.PlaneGeometry(110, 200), new T.MeshBasicMaterial({ map: floorT })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -64); city.add(fl);
  const N = 260, pk = new T.InstancedMesh(new T.BoxGeometry(.13, .07, 1.9), new T.MeshBasicMaterial({ color: '#fff' }), N), way = [], col = new T.Color(); pk.frustumCulled = false;
  for (let i = 0; i < N; i++) { const main = i < 90, cross = !main && i % 2, lane = main ? (rnd() - .5) * 4.6 : cross ? 1.55 - Math.floor(rnd() * 28) * 4.9 : (Math.floor(rnd() * 11) - 5) * 5.4 + 3.1; way.push({ cross, lane, s: rnd() * 150, v: (6 + rnd() * 17) * (rnd() < .5 ? -1 : 1), y: main ? .1 + rnd() * rnd() * 1.5 : .12 }); pk.setColorAt(i, col.set(rnd() < .42 ? '#ff8b3d' : rnd() < .6 ? '#ffe9c4' : '#74f0d4')); } city.add(pk);
  const rot = new T.Matrix4().makeRotationY(Math.PI / 2), wrap = (v, n) => ((v % n) + n) % n;

  /* ================= The lens: halation, colour split, grain, lifted blacks ================= */
  const rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter }), U = { t: { value: rt.texture }, px: { value: new T.Vector2() }, s: { value: 0 }, tube: { value: 0 }, w: { value: 0 } };
  const post = new T.Scene(), ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float s,tube,w;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 c=v-.5,u=v;u+=c*dot(c,c)*(.05+tube*.5);float line=h(vec2(floor(v.y*170.),floor(s*24.)));u.x+=tube*(line-.5)*.07;
      vec2 k=c*(.0035+tube*.02);vec3 a=vec3(texture2D(t,u+k).r,texture2D(t,u).g,texture2D(t,u-k).b);
      vec3 b=vec3(0.);for(int i=0;i<12;i++){float g=float(i)*.5236,q=i-(i/2)*2==0?5.:11.;vec3 z=texture2D(t,u+vec2(cos(g),sin(g))*px*q).rgb;b+=max(z-.52,0.);}a+=b/12.*vec3(1.5,1.02,.72);
      float l=dot(a,vec3(.3,.59,.11));a=mix(a,a*vec3(.86,1.05,1.0)+vec3(.0,.012,.014),1.-smoothstep(.0,.5,l));a=mix(a,a*vec3(1.07,1.,.88),smoothstep(.35,.95,l));a=a*.95+vec3(.03,.036,.034);
      a+=(h(v*913.+fract(s*7.13))-.5)*(.075+tube*.4);a*=1.-dot(c,c)*.95;a=mix(a,vec3(.75,1.,.92)*(.55+line*.5),w);gl_FragColor=vec4(a,1.);}` })));

  const cam = new T.PerspectiveCamera(38, 1, .05, 220); let W = 0, H = 0; const look = V(0, 0, 0);
  const glass = crt.localToWorld(V(0, 0, .26)); room.updateMatrixWorld(true); glass.copy(crt.localToWorld(V(0, 0, .26))); const nrm = V(0, 0, 1).applyQuaternion(crt.quaternion);
  let q = 1, slow = 0, prev = 0;
  const CUT = .27, HOLD = [.34, .45, .56, .67, .78], RISE = .87;
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; if (w !== W || h !== H) { W = w; H = h; const d = Math.min(devicePixelRatio || 1, w > 900 ? 1.5 : 1.75) * q; r.setPixelRatio(d); r.setSize(w, h, false); rt.setSize(Math.round(w * d), Math.round(h * d)); U.px.value.set(1 / (w * d) * d, 1 / (h * d) * d); cam.aspect = w / h; } return true; }
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; let shadowed = false;
  function draw(p, sec) {
    // A device that cannot keep up gets a coarser picture, down to half, instead of a slower one.
    const now = performance.now(), took = now - prev; prev = now; if (took < 200) { slow = took > 30 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24 && q > .5) { q = Math.max(.5, q * .8); W = 0; slow = 0; } }
    if (!size()) return; const tall = cam.aspect < 1; let sc;
    if (p < CUT) {
      sc = room; screen(sec); const t = io(seg(p, .04, CUT)), breath = Math.sin(sec * .5) * .012; cam.fov = tall ? mix(52, 40, t) : mix(36, 34, t);
      const A = tall ? V(.75, 1.75, 5.9) : V(.15, 1.62, 4.75), B = glass.clone().addScaledVector(nrm, .42), La = tall ? V(.72, 1.75, -.3) : V(-.2, 1.13, -.4); cam.position.lerpVectors(A, B, t); cam.position.y += breath; look.lerpVectors(La, glass, io(seg(t, 0, .75))); cam.lookAt(look);
      hled.visible = Math.sin(sec * 23) * Math.sin(sec * 7.3) > -.1; glow.intensity = .5 + Math.sin(sec * 31) * .05; U.tube.value = seg(p, CUT - .05, CUT) ** 2; U.w.value = seg(p, CUT - .014, CUT);
    } else {
      sc = city; let k = 0; while (k < 4 && p > HOLD[k + 1] - .045) k++; const from = k ? STOPS[k - 1][1] : 8, m = k ? io(seg(p, HOLD[k] - .075, HOLD[k])) : io(seg(p, CUT, HOLD[0])), up = io(seg(p, RISE, .985));
      const [s, z] = STOPS[k], ps = k ? STOPS[k - 1][0] : 0, drift = seg(p, HOLD[k], (HOLD[k + 1] || RISE + .01) - .045) * 1.3, off = tall ? 17 : 12.5; let cz = mix(from + (k ? off : 14), z + off, m) - drift, look1 = mix(ps, s, m);
      cam.fov = mix(tall ? 66 : 50, tall ? 62 : 42, up); cam.position.set(mix(-look1 * 1.5, 0, up), mix(3.3 + Math.sin(sec * .4) * .08, tall ? 118 : 84, up), mix(cz, -58, up)); look.set(mix(tall ? look1 * 5.2 : look1 * 3.4, 0, up), mix(tall ? 7.6 : 6.1, 0, up), mix(cz - off, -58.5, up)); cam.up.set(Math.sin(m * Math.PI) * (ps - s) * .045 * (1 - up), 1, up * -.001); if (up > .5) cam.up.set(0, mix(1, 0, seg(up, .5, 1)) + .0001, -1 * seg(up, .5, 1)).normalize(); cam.lookAt(look); cam.up.set(0, 1, 0);
      fog.near = mix(10, 90, up); fog.far = mix(74, 260, up); heroes.forEach((o, i) => { const on = up > .01 ? 1 : i === k ? m : i === k - 1 ? 1 - m : .15; o.e.material.opacity = on; o.o.material.forEach((q, j) => { if (j !== 2 && j !== 3) q.color.setScalar(.72 + on * .5); }); });
      way.forEach((q, i) => { const d = wrap(q.s + sec * q.v, 150); if (q.cross) { m4.copy(rot); m4.setPosition(d - 75, q.y, q.lane); } else m4.makeTranslation(q.lane, q.y, 12 - d); pk.setMatrixAt(i, m4); }); pk.instanceMatrix.needsUpdate = true;
      U.tube.value = (1 - seg(p, CUT, CUT + .045)) ** 2; U.w.value = 1 - seg(p, CUT, CUT + .012);
    }
    cam.updateProjectionMatrix(); U.s.value = sec % 60; r.setRenderTarget(rt); r.shadowMap.autoUpdate = !shadowed; r.render(sc, cam); if (sc === room) shadowed = true; r.setRenderTarget(null); r.render(post, ocam);
  }
  return { draw, HOLD, RISE, CUT };
}
