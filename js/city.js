{
  const $ = s => document.querySelector(s), cover = $("#cover"), begin = $("#start");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let gl;
  try { gl = new THREE.WebGLRenderer({ canvas: $("#view"), antialias: true, powerPreference: "high-performance" }); }
  catch { begin.hidden = true; $("#cover p").textContent = "This phone or browser cannot show 3D games. Try another browser."; }
  if (gl) {
  /* ---------- Scene ---------- */
  gl.outputEncoding = THREE.sRGBEncoding;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  let ratio = Math.min(devicePixelRatio, 1.75);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 1100);
  const col = c => new THREE.Color(c).convertSRGBToLinear();
  scene.background = col("#9bd6f7"); scene.fog = new THREE.Fog(scene.background, 90, 300);
  scene.add(new THREE.HemisphereLight(col("#e9f6ff"), col("#a59a86"), .68));
  const sun = new THREE.DirectionalLight(col("#fff1d6"), .82);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 150 });
  scene.add(sun, sun.target);
  const fit = () => { gl.setPixelRatio(ratio); gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  addEventListener("resize", fit); fit();

  const paints = {}, paint = c => paints[c] ||= new THREE.MeshLambertMaterial({ color: col(c) });
  const box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 14, 10), tube = new THREE.CylinderGeometry(1, 1, 1, 12);
  const add = (to, geo, mat, x, y, z, w, h, d, shade = true) => {
    const m = new THREE.Mesh(geo, typeof mat === "string" ? paint(mat) : mat);
    m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = shade; m.receiveShadow = true; to.add(m); return m;
  };
  const picture = (w, h, draw) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
  };
  let seed = 7; const rnd = (a = 0, b = 1) => a + (seed = seed * 16807 % 2147483647) / 2147483647 * (b - a);
  const many = (geo, c, list, shade = true) => { /* one draw for many copies: [x, y, z, w, h, d, turn] */
    const m = new THREE.InstancedMesh(geo, paint(c), list.length), o = new THREE.Object3D();
    list.forEach(([x, y, z, w, h, d, r = 0], i) => { o.position.set(x, y, z); o.scale.set(w, h, d); o.rotation.y = r; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = shade; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  };

  /* ---------- Town ---------- */
  const COLS = 5, ROWS = 4, STEP = 42, HALF = 15, EDGE = { x: COLS * STEP / 2 + 2, z: ROWS * STEP / 2 + 2 };
  const middle = (c, r) => [(c - 2) * STEP, (r - 1.5) * STEP];
  const walls = [], trunks = [], leaves = [], dark = [], lines = [], posts = [], lamps = [];
  const wall = (x, z, w, d) => walls.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
  add(scene, box, "#7fb65c", 0, -.6, 0, 900, 1, 900, false);
  add(scene, box, "#565c68", 0, -.3, 0, COLS * STEP + 12, .6, ROWS * STEP + 12, false);
  const windows = picture(128, 128, (g, w, h) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#38557f"; g.fillRect(30, 26, 68, 76); g.fillStyle = "#8fc3e8"; g.fillRect(36, 32, 26, 64); g.fillRect(66, 32, 26, 64);
    g.fillStyle = "#d8d3c8"; g.fillRect(24, 102, 80, 8);
  });
  windows.wrapS = windows.wrapT = THREE.RepeatWrapping;
  const flats = (x, z, w, h, d, c) => {
    const t = windows.clone(); t.needsUpdate = true; t.repeat.set(Math.round(w / 3), Math.round(h / 3.4));
    const m = new THREE.MeshLambertMaterial({ color: col(c), map: t }), top = paint("#8d8791");
    add(scene, box, [m, m, top, top, m, m], x, h / 2 + .2, z, w, h, d);
    add(scene, box, "#f1ece2", x, h + .4, z, w + .5, .5, d + .5); wall(x, z, w, d);
  };
  const tree = (x, z, s = 1) => { trunks.push([x, 1.2 * s, z, .22 * s, 2.6 * s, .22 * s]); (rnd() > .5 ? leaves : dark).push([x, 3.6 * s, z, 1.7 * s, 1.9 * s, 1.7 * s, rnd(0, 3)]); wall(x, z, .5, .5); };
  const walkUp = ["#e8b48a", "#d98f7a", "#e9d3a0", "#a9c3d8", "#c9b3d4", "#e5e0d3", "#c97b63"];
  const doors = [], ALL = PLACES.concat(HOUSES), roof = new THREE.ConeGeometry(1, 1, 4); roof.rotateY(Math.PI / 4);
  const home = (p, x, z) => {
    const f = z + 11; p.x = x; p.z = f + 1.4; doors.push(p); p.board = nameBoard(p); wall(x, z + 6.5, 11, 9);
    add(scene, box, "#f3e6cf", x, 2.7, z + 6.5, 11, 5, 9); add(scene, roof, p.color, x, 7, z + 6.5, 8.9, 3.8, 7.6); add(scene, box, "#8d5a44", x + 3, 7.6, z + 5, .9, 2.6, .9);
    for (const k of [-1, 1]) { add(scene, box, "#fff", x + k * 3.5, 2.7, f + .02, 2.2, 2, .12, false); add(scene, box, "#7fb8d8", x + k * 3.5, 2.7, f + .06, 1.8, 1.6, .12, false); add(scene, box, p.color, x + k * 3.5, 1.5, f + .2, 2.4, .35, .5); }
    add(scene, box, "#fff", x, 1.85, f + .04, 2.5, 3.5, .14, false); add(scene, box, p.color, x, 1.75, f + .1, 2, 3.2, .14, false); add(scene, ball, "#ffc83b", x + .7, 1.6, f + .22, .12, .12, .12, false);
    add(scene, box, "#caa27a", x, .24, f + 1.5, 2, .06, 1.6, false);
    add(scene, tube, "#e9ecf2", x + 7, 4.2, z + 11, .1, 8.2, .1); add(scene, ball, "#ffc83b", x + 7, 8.4, z + 11, .24, .24, .24); wall(x + 7, z + 11, .4, .4);
    if (p.mark[0] === "#") add(scene, box, new THREE.MeshLambertMaterial({ color: col(p.mark), emissive: col(p.mark), emissiveIntensity: .35 }), x + 9, 6.9, z + 11, 3.9, 2.4, .08);
    else { const face = new THREE.MeshBasicMaterial({ map: picture(256, 256, g => { g.fillStyle = "#011f60"; g.fillRect(0, 0, 256, 256); g.font = "180px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.mark, 128, 140); }) }), rim = paint("#011f60"); add(scene, box, [rim, rim, rim, rim, face, face], x + 7, 6.9, z + 11, 2.9, 2.9, .25); }
  };
  const nameBoard = (p, w = 1024, h = 160) => picture(w, h, (g) => {
    g.fillStyle = p.color; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `700 104px Poppins, sans-serif`; g.fillText(p.sign, w / 2 + 60, h / 2 + 6);
    const half = g.measureText(p.sign).width / 2; g.font = "100px sans-serif"; g.fillText(p.pic, w / 2 - half - 24, h / 2 + 8);
  });
  const shop = (p, x, z) => {
    const f = z + 11; p.x = x; p.z = f + 1.4; doors.push(p); p.board = nameBoard(p);
    add(scene, box, "#f6f0e4", x, 4.1, z + 6, 18, 7.8, 10); wall(x, z + 6, 18, 10);
    add(scene, box, "#8d8791", x, 8.1, z + 6, 18.5, .4, 10.5);
    const lit = new THREE.MeshBasicMaterial({ map: p.board });
    const s = add(scene, box, [paint(p.color), paint(p.color), paint(p.color), paint(p.color), lit, paint(p.color)], x, 6.4, f + .15, 17, 2.65, .5); s.castShadow = false;
    for (const k of [-1, 1]) { add(scene, box, "#9fd4ee", x + k * 5.2, 2.2, f + .02, 5.6, 2.8, .12, false); add(scene, box, p.color, x + k * 5.2, .65, f + .06, 5.9, .5, .2, false);
      for (let i = 0; i < 5; i++) { const a = add(scene, box, i % 2 ? "#fff" : p.color, x + k * 5.2 + (i - 2) * 1.2, 4.35, f + .8, 1.2, .12, 1.9); a.rotation.x = .35; } }
    add(scene, box, p.color, x, 2.1, f + .04, 3, 3.9, .16, false); add(scene, box, "#5d3b22", x, 1.9, f + .1, 2.4, 3.5, .16, false);
    add(scene, box, "#cfe9f7", x, 2.5, f + .16, 1.6, 1.7, .12, false); add(scene, ball, "#ffc83b", x + .85, 1.7, f + .25, .12, .12, .12, false);
    add(scene, box, p.color, x, .24, f + 1.5, 2.8, .06, 1.8, false);
  };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const [x, z] = middle(c, r), p = ALL.find(q => q.at[0] === c && q.at[1] === r), park = c === 2 && (r === 1 || r === 3);
    add(scene, box, "#c9c5bd", x, .05, z, 30, .3, 30, false);
    if (park) {
      add(scene, box, "#7cbb55", x, .12, z, 25, .3, 25, false);
      add(scene, tube, "#e0d6bd", x, .2, z, 5.6, .3, 5.6, false); add(scene, tube, "#4fb3e0", x, .26, z, 4.7, .3, 4.7, false); wall(x, z, 9, 9);
      add(scene, tube, "#e0d6bd", x, .9, z, .7, 1.6, .7); add(scene, ball, "#9fdcf5", x, 2, z, 1, .6, 1);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; tree(x + Math.cos(a) * 10.4 + rnd(-.8, .8), z + Math.sin(a) * 10.4 + rnd(-.8, .8), rnd(.9, 1.35)); }
      for (const k of [-1, 1]) { add(scene, box, "#8a5a33", x + k * 7.2, .8, z, .9, .16, 3); add(scene, box, "#8a5a33", x + k * 7.7, 1.3, z, .14, .8, 3); }
    } else {
      if (p) { (p.house ? home : shop)(p, x, z); flats(x, z - 6, 18, rnd(12, 21), 10, walkUp[(c * 3 + r) % 7]); }
      else { flats(x - 5.6, z + rnd(-2, 2), 10, rnd(9, 22), 15, walkUp[(c + r * 2) % 7]); flats(x + 5.6, z + rnd(-2, 2), 10, rnd(9, 22), 13, walkUp[(c + r * 2 + 3) % 7]); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) if (rnd() > .25 && !(p?.house && a > 0 && b > 0)) tree(x + a * 11.6, z + b * 10.4, rnd(.8, 1.05));
    }
    for (const a of [-1, 1]) { posts.push([x + a * 14.4, 2.6, z + 14.4, .09, 5, .09]); lamps.push([x + a * 14.4, 5.2, z + 14.4, .3, .3, .3]); }
  }
  for (let r = 0; r <= ROWS; r++) for (let x = -COLS * STEP / 2; x < COLS * STEP / 2; x += 5) { const u = ((x + COLS * STEP / 2) % STEP); if (u > 8 && u < 34) lines.push([x + 1, .02, (r - ROWS / 2) * STEP, 2.4, .03, .22]); }
  for (let c = 0; c <= COLS; c++) for (let z = -ROWS * STEP / 2; z < ROWS * STEP / 2; z += 5) { const u = ((z + ROWS * STEP / 2) % STEP); if (u > 8 && u < 34) lines.push([(c - COLS / 2) * STEP, .02, z + 1, .22, .03, 2.4]); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const [x, z] = middle(c, r); for (let i = 0; i < 6; i++) { lines.push([x + HALF - 2.6, .02, z + HALF + 1.6 + i * 1.76, 3, .03, .8]); lines.push([x + HALF + 1.6 + i * 1.76, .02, z + HALF - 2.6, .8, .03, 3]); } }
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, s = rnd(1.3, 2.4), x = Math.cos(a) * rnd(135, 165), z = Math.sin(a) * rnd(115, 145); if (Math.abs(x) < 120 && Math.abs(z) < 98) continue; trunks.push([x, 1.2 * s, z, .22 * s, 2.6 * s, .22 * s]); (i % 2 ? leaves : dark).push([x, 3.6 * s, z, 1.8 * s, 2.1 * s, 1.8 * s, i]); }
  const leaf = new THREE.IcosahedronGeometry(1, 1);
  many(tube, "#7a5233", trunks); many(leaf, "#5fae4a", leaves); many(leaf, "#3f8f4c", dark); many(box, "#f4f1e8", lines, false); many(tube, "#3a4254", posts); many(ball, "#fff3c4", lamps, false);

  /* ---------- People and cars ---------- */
  const limb = new THREE.BoxGeometry(1, 1, 1); limb.translate(0, -.5, 0);
  const body = new THREE.CylinderGeometry(.27, .33, 1, 10);
  const person = (top, legs, skin, hair, extra) => {
    const g = new THREE.Group(), part = (x, y, w, h, d, c) => add(g, limb, c, x, y, 0, w, h, d);
    g.legs = [part(-.15, .82, .22, .82, .24, legs), part(.15, .82, .22, .82, .24, legs)];
    add(g, body, top, 0, 1.13, 0, 1, .72, .75);
    g.arms = [part(-.38, 1.43, .16, .66, .18, top), part(.38, 1.43, .16, .66, .18, top)];
    add(g, ball, skin, 0, 1.73, 0, .23, .26, .23); add(g, ball, hair, 0, 1.81, -.045, .25, .23, .24);
    if (extra === "long") add(g, box, hair, 0, 1.6, -.17, .36, .42, .12);
    if (extra === "bag") { add(g, box, "#ffc83b", 0, 1.17, -.33, .44, .56, .22); add(g, box, "#e0a400", 0, 1.05, -.45, .3, .24, .06); }
    if (extra === "apron") add(g, box, "#fff", 0, 1.02, .235, .42, .7, .05);
    g.step = 0; scene.add(g); return g;
  };
  const stride = (g, speed, dt) => { g.step += speed * dt * 1.9; const a = Math.sin(g.step) * Math.min(speed / 6, .85); g.legs[0].rotation.x = a; g.legs[1].rotation.x = -a; g.arms[0].rotation.x = -a * .9; g.arms[1].rotation.x = a * .9; };
  const me = person("#c7061c", "#1b2f63", "#e2ab80", "#2b1a12", "bag");
  const around = (cx, cz, h, s) => { /* a walk round one block, with the block on the left */
    const L = h * 2; s = ((s % (L * 4)) + L * 4) % (L * 4); const k = Math.floor(s / L), u = s % L - h;
    return [[cx + u, cz + h, Math.PI / 2], [cx + h, cz - u, Math.PI], [cx - u, cz - h, -Math.PI / 2], [cx - h, cz + u, 0]][k];
  };
  const skins = ["#f0c6a0", "#c98a5e", "#8a5a3c", "#e2ab80"], hairs = ["#2b1a12", "#6b4226", "#d8b25a", "#15151a", "#9a9a9a"], tops = ["#1c7a6b", "#e07b2c", "#7a4fb0", "#f2f2f2", "#2d66c4", "#d64a7a", "#ffc83b"];
  const folk = Array.from({ length: 16 }, (_, i) => { const [x, z] = middle(i * 2 % 5, Math.floor(i * 1.7) % 4); return { g: person(tops[i % 7], ["#2a3448", "#5b4a3a", "#44506b"][i % 3], skins[i % 4], hairs[i % 5], i % 2 ? "long" : ""), x, z, s: rnd(0, 108), way: i % 3 ? 1 : -1, speed: rnd(1.3, 2.1) }; });
  const cars = [[0, 0], [1, 0], [3, 0], [4, 0], [0, 2], [1, 1], [2, 2], [3, 3], [4, 2], [1, 3]].map(([c, r], i) => {
    const g = new THREE.Group(), paintJob = ["#c7061c", "#f4f4f4", "#ffc83b", "#1f4fa8", "#2f8f5b", "#22262f"][i % 6];
    add(g, box, paintJob, 0, .75, 0, 1.9, .7, 4.2); add(g, box, "#26364f", 0, 1.32, -.2, 1.6, .55, 2.2); add(g, box, paintJob, 0, 1.63, -.2, 1.5, .1, 1.9);
    for (const a of [-1, 1]) { add(g, box, "#fff6cf", a * .65, .8, 2.1, .35, .22, .08, false); add(g, box, "#d11", a * .65, .8, -2.1, .35, .22, .08, false);
      for (const b of [-1.3, 1.3]) { const w = add(g, tube, "#1b1d22", a * .9, .4, b, .4, .25, .4); w.rotation.z = Math.PI / 2; } }
    scene.add(g); const [x, z] = middle(c, r); return { g, x, z, s: rnd(0, 144), v: 0 };
  });

  /* ---------- Inside a place: one room that changes ---------- */
  const RX = 1000, room = new THREE.Group(); room.position.x = RX; scene.add(room);
  add(room, box, "#c99a66", 0, -.1, 5, 16, .2, 23, false);
  const roomWall = new THREE.MeshLambertMaterial(), roomTop = new THREE.MeshLambertMaterial();
  add(room, box, roomWall, 0, 5, -6.6, 16, 10, .3, false); add(room, box, roomWall, -8.1, 5, 4, .3, 10, 21, false); add(room, box, roomWall, 8.1, 5, 4, .3, 10, 21, false);
  add(room, box, "#8a5a33", 0, .6, -2.4, 9.4, 1.2, 1.1); add(room, box, roomTop, 0, 1.25, -2.4, 9.8, .14, 1.4);
  add(room, box, "#6d4526", 0, .02, 5.6, 3, .06, 1.5, false);
  const head = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.3), new THREE.MeshBasicMaterial()); head.position.set(0, 5.1, -6.4); room.add(head);
  const cards = [-1, 0, 1].map(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.7), new THREE.MeshBasicMaterial()); m.position.set(k * 3.4, 2.95, -6.4); room.add(m); return m; });
  const inside = [[RX - 5, RX + 5, -3.4, -1.6]];
  for (const k of [-1, 1]) for (const z of [.9, 4]) { add(room, tube, "#fff", k * 5.6, 1, z, .95, .1, .95); add(room, tube, "#3a4254", k * 5.6, .5, z, .1, 1, .1); inside.push([RX + k * 5.6 - .8, RX + k * 5.6 + .8, z - .8, z + .8]);
    for (const a of [-1, 1]) { add(room, tube, roomTop, k * 5.6 + a * 1.45, .55, z, .4, .12, .4); add(room, tube, "#3a4254", k * 5.6 + a * 1.45, .27, z, .07, .54, .07); } }
  const keepers = [person("#24406f", "#1f2430", skins[0], hairs[1], "apron"), person("#8b2f4b", "#1f2430", skins[2], hairs[3], "apron")];
  keepers.forEach(k => { room.add(k); k.position.set(0, 0, -4.1); });
  const furnish = p => {
    roomWall.color = col(p.color).lerp(col("#fff"), .72); roomTop.color = col(p.color); keepers.forEach((k, i) => k.visible = i === ALL.indexOf(p) % 2);
    head.material.map = p.board; head.material.needsUpdate = true;
    cards.forEach((m, i) => { if (p.house) { m.visible = i === 1; if (i !== 1) return; i = 0; } else m.visible = true; m.material.map?.dispose(); m.material.map = picture(372, 324, (g, w, h) => {
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.font = "150px sans-serif"; g.fillStyle = "#011f60"; g.fillText(p.items[i][0], w / 2, 190);
      let s = 46; do g.font = `700 ${s -= 2}px Poppins, sans-serif`; while (g.measureText(p.items[i][1]).width > w - 24); g.fillText(p.items[i][1], w / 2, 280);
    }); m.material.needsUpdate = true; });
  };

  /* ---------- Names over the city, for the view from far away ---------- */
  const tags = [], pin = new THREE.Mesh(new THREE.ConeGeometry(.5, 1, 4), new THREE.MeshBasicMaterial({ color: col("#e0061f"), depthTest: false, fog: false, transparent: true }));
  pin.rotation.x = Math.PI; pin.renderOrder = 9; pin.visible = false; scene.add(pin);
  const tagAll = () => { for (const p of doors) {
    const t = picture(256, 200, g => {
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(28, 0); g.arcTo(256, 0, 256, 200, 28); g.arcTo(256, 200, 0, 200, 28); g.arcTo(0, 200, 0, 0, 28); g.arcTo(0, 0, 256, 0, 28); g.fill();
      g.textAlign = "center"; g.fillStyle = "#011f60"; let s = 50; do g.font = `700 ${s -= 2}px Poppins, sans-serif`; while (g.measureText(p.house ? "house" : p.name).width > 236); g.fillText(p.house ? "house" : p.name, 128, 178);
      if (p.house && p.mark[0] === "#") { g.fillRect(84, 16, 10, 116); g.fillStyle = p.mark; g.fillRect(94, 16, 90, 62); } else { g.font = "104px sans-serif"; g.fillText(p.house ? p.mark : p.pic, 128, 122); }
    });
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, fog: false, transparent: true })); m.position.set(p.x, 14, p.z - 8); m.renderOrder = 5; m.visible = false; tags.push(m); scene.add(m);
  } };

  /* ---------- The way: an arrow over the head and a light on the door ---------- */
  const arrow = new THREE.Group(), glow = new THREE.MeshBasicMaterial({ color: col("#ffc83b") });
  { const tip = new THREE.Mesh(new THREE.ConeGeometry(.42, .8, 4), glow); tip.rotation.x = Math.PI / 2; tip.position.z = .8; const tail = new THREE.Mesh(box, glow); tail.scale.set(.26, .2, .9); arrow.add(tip, tail); }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 40, 18, 1, true), new THREE.MeshBasicMaterial({ color: col("#ffc83b"), transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  arrow.visible = beam.visible = false; scene.add(arrow, beam);

  /* ---------- Sound ---------- */
  let ears, tape = {}, line, talking = 0;
  const load = Promise.all(["voice", "clap"].map(n => fetch(`assets/audio/${n === "voice" ? "city" : n}.mp3`).then(r => r.arrayBuffer()).then(b => tape[n] = b).catch(() => {})));
  const wake = async () => {
    try { ears = new (window.AudioContext || window.webkitAudioContext)(); ears.resume(); } catch { return; }
    await load; for (const n of ["voice", "clap"]) if (tape[n]) try { tape[n] = await new Promise((ok, no) => ears.decodeAudioData(tape[n], ok, no)); } catch { tape[n] = null; }
  };
  const roll = (n, from = 0, to) => { const b = tape[n]; if (!ears || !b?.duration) return null; if (ears.state !== "running") ears.resume(); const s = ears.createBufferSource(); s.buffer = b; s.connect(ears.destination); s.start(0, from, (to || b.duration) - from); return s; };
  const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const say = (text, seller) => {
    clearTimeout(talking); try { line?.stop(); } catch {} line = null; if (canSpeak) speechSynthesis.cancel();
    const cut = VOICE[text]; if (cut && (line = roll("voice", ...cut))) return;
    if (!canSpeak) return;
    const u = new SpeechSynthesisUtterance(text), all = speechSynthesis.getVoices(), en = all.filter(v => /^en[-_]GB/i.test(v.lang)), any = en.length ? en : all.filter(v => /^en/i.test(v.lang));
    u.voice = (seller ? any[1] : any[0]) || any[0] || null; u.lang = "en-GB"; u.rate = .88; u.pitch = seller ? .85 : 1.05; say.now = u;
    speechSynthesis.speak(u);
  };
  const cheer = clap => {
    if (clap) roll("clap"); $(".bubbles")?.remove();
    const b = document.createElement("div"), some = (a, z) => a + Math.random() * (z - a); b.className = "bubbles"; b.setAttribute("aria-hidden", "true");
    b.innerHTML = Array.from({ length: 24 }, (_, n) => `<i style="left:${(n * 7 % 24 + some(.1, .9)) / 24 * 100}%;top:${some(12, 78)}%;font-size:${some(30, 74)}px;animation-delay:${some(0, 1.1)}s;color:${["#c7061c", "#ffc83b", "#2f6fe0", "#19a65a"][n % 4]}"></i>`).join("");
    document.body.append(b); setTimeout(() => b.remove(), 2800);
  };

  /* ---------- Tasks ---------- */
  const taskText = $("#task p"), act = $("#act"), talk = $("#talk"), field = $("#say"), toast = $("#toast"), wayBtn = $("#way"), mapBtn = $("#map");
  let found = new Set(); try { found = new Set(JSON.parse(localStorage.getItem("town-words") || "[]")); } catch {}
  let done = 0; try { done = +localStorage.getItem("town-done") || 0; } catch {}
  const TOTAL = PLACES.length * 3 + HOUSES.length, level = () => 1 + Math.floor(done / 3), key = (p, it) => p.id + ":" + it[2];
  let place = null, goal, tries = 0, help = false, on = false, hold = 0;
  const FIRST = [["restaurant", 0], ["market", 0]]; /* the first tasks; the next ones are mixed */
  const at = { x: -21, z: 46, turn: Math.PI }, eye = { yaw: 0, tilt: .27, far: 0, want: 0 } /* far: 0 is behind the player, 1 is the whole city */;
  const words = () => goal.stage === "go" ? `Go to the ${goal.p.name}.` : goal.stage === "ask" ? goal.it[3] : "Now go outside.";
  const zoom = by => { eye.want = Math.min(1, Math.max(0, eye.want + by)); $("#near").disabled = eye.want === 0; $("#wide").disabled = eye.want === 1; };
  $("#near").onclick = () => zoom(-.34); $("#wide").onclick = () => zoom(.34); zoom(0);
  const show = loud => {
    taskText.textContent = words(); $("#level").textContent = `Level ${level()}`; wayBtn.hidden = !!place || goal.stage !== "go"; $("#other").hidden = goal.stage === "done"; wayBtn.setAttribute("aria-pressed", help);
    if (loud) { clearTimeout(talking); talking = setTimeout(() => say(words()), loud); }
  };
  const next = other => { /* three tasks in each level; from level 2 the first one is a house with a puzzle */
    let p, it; const first = !other && FIRST[done];
    if (!other && level() > 1 && done % 3 === 0) { p = HOUSES[(level() - 2) % HOUSES.length]; it = p.items[0]; }
    else if (first) { p = PLACES.find(q => q.id === first[0]); it = p.items[first[1]]; }
    else {
      const all = PLACES.filter(q => q !== goal?.p && q !== place).flatMap(q => q.items.map(i => [q, i])), fresh = all.filter(([q, i]) => !found.has(key(q, i))), from = fresh.length ? fresh : all;
      [p, it] = from[Math.floor(Math.random() * from.length)];
    }
    goal = { p, it, stage: "go" }; help = false; tries = 0; show(500);
  };
  const note = (t, ms = 3200) => { toast.textContent = t; toast.hidden = false; clearTimeout(note.t); note.t = setTimeout(() => toast.hidden = true, ms); };
  const count = () => { $("#bag").textContent = `My words: ${found.size} of ${TOTAL}`; };
  const swap = go => { hold = 1; $("#fade").classList.add("on"); setTimeout(() => { go(); $("#fade").classList.remove("on"); hold = 0; }, calm ? 60 : 240); };
  const win = (p, it) => {
    found.add(key(p, it)); try { localStorage.setItem("town-words", JSON.stringify([...found])); } catch {}
    count(); cheer(p.house); /* clapping only for a solved puzzle, not in the shops */
    if (goal.p === p && goal.it === it) { const was = level(); goal.stage = "done"; done++; try { localStorage.setItem("town-done", done); } catch {} show(2600); return level() > was ? `Level ${level()}! ` : ""; }
    return "";
  };
  const enter = p => swap(() => {
    place = p; heading = null; furnish(p); zoom(-1); $("#zoom").hidden = true; at.x = RX; at.z = 4.3; at.turn = Math.PI;
    if (p === goal.p && !p.house) { if (goal.stage === "go") goal.stage = "ask"; show(500); } else if (p.house) show(p === goal.p ? 1800 : 0); else { show(); note(`This is the ${p.name}. You can look around and buy something.`); }
  });
  const leave = () => swap(() => {
    const p = place; place = null; $("#zoom").hidden = false; heading = null; at.x = p.x; at.z = p.z + 1.2; at.turn = Math.PI / 2; eye.yaw = -Math.PI / 2; /* look along the street */
    if (goal.stage === "done") next(); else { if (goal.stage === "ask") goal.stage = "go"; show(goal.p === p ? 500 : 0); }
  });
  const speak = (text, loud = text) => { talk.querySelector(".line").textContent = text; say(loud, true); };
  const open = () => {
    talk.hidden = false; $("#task").hidden = act.hidden = true; toast.hidden = true; tries = 0; field.value = "";
    talk.querySelector(".who").textContent = place.keeper[0].toUpperCase() + place.keeper.slice(1);
    talk.querySelector(".shelf").innerHTML = place.items.map(i => `<span>${i[0]}</span>`).join("");
    const mine = goal.p === place && goal.stage === "ask"; talk.querySelector(".job").innerHTML = mine ? `Your task: <b>${goal.it[3]}</b>` : "Ask for anything you see.";
    talk.want = mine ? goal.it : null; speak("Hello! What would you like?"); field.focus({ preventScroll: true });
  };
  const lock = p => { /* the puzzle on a locked door */
    talk.lock = p; talk.hidden = false; $("#task").hidden = act.hidden = toast.hidden = true; field.value = ""; talk.want = null;
    talk.querySelector(".who").textContent = "The door is locked. Solve the puzzle to open it."; talk.querySelector(".job").textContent = ""; talk.querySelector(".shelf").innerHTML = "";
    field.placeholder = "Write your answer"; talk.querySelector(".go").textContent = "Open"; speak(p.puzzle); field.focus({ preventScroll: true });
  };
  const greet = () => { say("Welcome to my house!", true); note("Welcome to my house!"); };
  const close = () => { talk.hidden = true; talk.lock = null; field.placeholder = "Write what you say"; talk.querySelector(".go").textContent = "Say it"; $("#task").hidden = false; field.blur(); };
  $("#help").onclick = () => { if (talk.lock) { const w = talk.lock.items[0][2].split("|")[0]; talk.querySelector(".job").innerHTML = `It starts with <b>${w[0].toUpperCase()}</b> and has <b>${w.length}</b> letters.`; say(talk.lock.puzzle); return field.focus(); }
    const it = talk.want || place.items[0]; talk.querySelector(".line").textContent = `You can say: “Can I have ${it[1]}, please?”`; say(`Can I have ${it[1]}, please?`); field.focus(); };
  $("#bye").onclick = close;
  talk.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (!field.value.trim()) return field.focus();
    if (talk.lock) {
      const p = talk.lock, r = readKey(field.value, p), hint = talk.querySelector(".job");
      if (r === "ok") { close(); const up = win(p, p.items[0]); note(`${up}${p.items[0][0]} Yes, ${p.items[0][1]}! The door is open.`, 4500); say(`Yes, ${p.items[0][1]}! The door is open.`, true); return enter(p); }
      hint.textContent = r === "spell" ? "Very close! Check the spelling." : "No, that is not it. Try again, or tap “Help me”."; say(r === "spell" ? "Very close! Check the spelling." : "No. Try again."); field.focus(); return field.select();
    }
    const a = readAnswer(field.value, place.items, talk.want), it = a.item; tries++;
    if (a.kind === "ok") {
      close(); say("Here you are. Have a nice day!", true); const up = win(place, it);
      note(`${up}${it[0]} Here you are! ${a.tip || ""}`, a.tip ? 7000 : 3600); return;
    }
    if (a.kind === "spell") speak(`Do you mean “${it[1]}”? Check the spelling.`, `Do you mean ${it[1]}?`);
    else if (a.kind === "short") speak(`Good word! Now say a full sentence, like “Can I have …, please?”`, "Good word! Now say a full sentence.");
    else if (a.kind === "other") { speak(`That is ${it[1]}. Look at your task again.`, `That is ${it[1]}. Look at your task again.`); }
    else speak(tries > 1 ? "Sorry, I don’t understand. Tap “Help me” for an example." : "Sorry, can you say that again, please?");
    field.focus(); field.select();
  };
  $("#listen").onclick = () => say(words());
  wayBtn.onclick = () => { help = !help; show(); };
  $("#other").onclick = () => { if (place && goal.p === place) { const i = place.items; goal = { p: place, it: i[(i.indexOf(goal.it) + 1) % 3], stage: "ask" }; show(100); } else next(true); };
  mapBtn.onclick = () => mapBtn.classList.toggle("big");
  const sheet = $("#words");
  $("#bag").onclick = () => {
    sheet.hidden = false; sheet.querySelector("h2").textContent = `My words: ${found.size} of ${TOTAL}`;
    sheet.querySelector("ul").innerHTML = ALL.flatMap(p => p.items.map(i => { const h = found.has(key(p, i)); return `<li><button ${h ? "" : "disabled"} data-w="${i[1]}"><b>${i[0]}</b>${h ? i[1] : "Not yet"}</button></li>`; })).join(""); $("#shut").focus();
  };
  sheet.onclick = e => { const b = e.target.closest("[data-w]"); if (b) say(b.dataset.w); };
  $("#shut").onclick = () => sheet.hidden = true;

  /* ---------- Hands ---------- */
  const down = new Set(), pad = $("#pad"), view = $("#view"); let walk = null, look = null, push = [0, 0], pinch = 0; const fingers = new Map();
  const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const busy = () => !on || hold || !talk.hidden || !sheet.hidden;
  const press = () => { if (!busy() && act.job) act.job(); };
  act.onclick = press;
  const dirs = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
  addEventListener("keydown", e => {
    if (e.code === "Escape") { if (!talk.hidden) close(); sheet.hidden = true; mapBtn.classList.remove("big"); }
    if (busy()) return;
    if (dirs[e.code]) { down.add(dirs[e.code]); e.preventDefault(); $("#keys").hidden = true; document.activeElement.blur?.(); }
    if (!e.repeat && (e.code === "KeyE" || e.code === "Enter" && e.target.tagName !== "BUTTON")) { e.preventDefault(); press(); }
  });
  addEventListener("keyup", e => down.delete(dirs[e.code])); addEventListener("blur", () => down.clear());
  const rest = () => { push = [0, 0]; walk = null; for (const a of pad.children) a.classList.remove("on"); };
  const thumb = e => { /* the arrow under the thumb; between two arrows, both */
    const q = pad.getBoundingClientRect(), x = e.clientX - q.left - q.width / 2, y = e.clientY - q.top - q.height / 2, l = Math.hypot(x, y);
    const h = l < 12 ? 0 : x / l > .42 ? 1 : x / l < -.42 ? -1 : 0, v = l < 12 ? 0 : y / l > .42 ? 1 : y / l < -.42 ? -1 : 0;
    push = [h, v]; const [u, d, lft, rgt] = pad.children; u.classList.toggle("on", v < 0); d.classList.toggle("on", v > 0); lft.classList.toggle("on", h < 0); rgt.classList.toggle("on", h > 0);
  };
  pad.addEventListener("pointerdown", e => { if (busy()) return; e.preventDefault(); mapBtn.classList.remove("big"); pad.setPointerCapture(e.pointerId); walk = e.pointerId; thumb(e); });
  pad.addEventListener("pointermove", e => { if (walk === e.pointerId) thumb(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, e => { if (walk === e.pointerId) rest(); });
  pad.addEventListener("contextmenu", e => e.preventDefault());
  view.addEventListener("pointerdown", e => {
    if (busy()) return; mapBtn.classList.remove("big"); view.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) { look = null; pinch = gap(); } else if (fingers.size === 1) look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  view.addEventListener("pointermove", e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch) { if (fingers.size > 1) { const g = gap(); zoom(Math.log(pinch / g) * .55); pinch = g; } return; }
    if (look?.id === e.pointerId) { eye.yaw -= (e.clientX - look.x) * .006; eye.tilt = Math.min(.95, Math.max(.12, eye.tilt + (e.clientY - look.y) * .004)); look.x = e.clientX; look.y = e.clientY; }
  });
  const lift = e => { fingers.delete(e.pointerId); if (!fingers.size) pinch = 0; if (look?.id === e.pointerId) look = null; };
  view.addEventListener("wheel", e => { e.preventDefault(); if (!busy() && !place) zoom(Math.max(-60, Math.min(60, e.deltaY)) * .0016); }, { passive: false });
  view.addEventListener("pointerup", lift); view.addEventListener("pointercancel", lift);

  /* ---------- Map ---------- */
  const mc = $("#map canvas"), mg = mc.getContext("2d"), mx = x => (x / (COLS * STEP + 12) + .5) * mc.width, mz = z => (z / (ROWS * STEP + 12) + .5) * mc.height;
  const paper = document.createElement("canvas"); paper.width = mc.width; paper.height = mc.height;
  const drawPaper = () => { const g = paper.getContext("2d"); g.fillStyle = "#8a91a0"; g.fillRect(0, 0, 744, 600); g.textAlign = "center"; const s = mx(HALF) - mx(-HALF);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const [x, z] = middle(c, r); g.fillStyle = c === 2 && r % 2 ? "#8fca6b" : "#f1ece2"; g.fillRect(mx(x - HALF), mz(z - HALF), s, mz(HALF) - mz(-HALF)); }
    for (const p of doors) { g.font = "50px sans-serif"; g.fillStyle = "#011f60"; if (p.house && p.mark[0] === "#") { g.fillRect(mx(p.x) - 20, mz(p.z - 24), 5, 46); g.fillStyle = p.mark; g.fillRect(mx(p.x) - 15, mz(p.z - 24), 40, 27); g.fillStyle = "#011f60"; } else g.fillText(p.house ? p.mark : p.pic, mx(p.x), mz(p.z - 12)); g.font = "600 17px Poppins, sans-serif"; g.fillText(p.house ? "house" : p.name, mx(p.x), mz(p.z - 5)); } };
  const drawMap = () => {
    mg.drawImage(paper, 0, 0);
    if (help && goal?.stage === "go") { mg.strokeStyle = "#c7061c"; mg.lineWidth = 10; mg.beginPath(); mg.arc(mx(goal.p.x), mz(goal.p.z - 12), 50, 0, 7); mg.stroke(); }
    const x = place ? place.x : at.x, z = place ? place.z : at.z; mg.save(); mg.translate(mx(x), mz(z)); mg.rotate(-at.turn); mg.fillStyle = "#c7061c"; mg.strokeStyle = "#fff"; mg.lineWidth = 6; mg.beginPath(); mg.moveTo(0, 32); mg.lineTo(21, -20); mg.lineTo(0, -9); mg.lineTo(-21, -20); mg.closePath(); mg.stroke(); mg.fill(); mg.restore();
  };

  /* ---------- Every frame ---------- */
  const bump = list => { for (const [a, b, c, d] of list) { const r = .55, x = at.x, z = at.z; if (x > a - r && x < b + r && z > c - r && z < d + r) { const l = x - a + r, q = b + r - x, t = z - c + r, u = d + r - z, m = Math.min(l, q, t, u); if (m === l) at.x = a - r; else if (m === q) at.x = b + r; else if (m === t) at.z = c - r; else at.z = d + r; } } };
  const near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  let turning = 0, pace = 0, heading = null, last = 0, clock = 0, slow = 0, frames = 0, checked = false;
  const tick = now => {
    requestAnimationFrame(tick); const real = (now - last) / 1000; last = now; const dt = Math.min(real, .05); clock += dt;
    if (on && !checked && !document.hidden) { frames++; slow += real; if (slow > 3) { checked = true; if (frames / slow < 32) { ratio = Math.min(ratio, 1); gl.shadowMap.enabled = false; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); fit(); } } }
    let x = 0, y = 0;
    if (!busy()) { x = push[0] + (down.has("r") - down.has("l")); y = push[1] + (down.has("d") - down.has("u")); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } } else down.clear();
    /* On the street, left and right turn the player and the view, and up walks straight. In a room or over the city, each arrow is a direction. */
    const steer = !place && eye.far < .3;
    if (steer) { turning += (x - turning) * Math.min(1, dt * 9); eye.yaw -= turning * 1.9 * dt; if (y < 0 && !x && !look) { const s = Math.round(eye.yaw / (Math.PI / 2)) * Math.PI / 2 - eye.yaw; if (Math.abs(s) < .3) eye.yaw += s * Math.min(1, dt * 2.5); } } else turning = 0; /* keeps to the line of the street */
    const go = steer ? Math.abs(y) : Math.hypot(x, y), yaw = place ? 0 : eye.yaw; pace += ((go > .05 ? (place ? 5.2 : 9) * Math.min(1, go) : 0) - pace) * Math.min(1, dt * (go > .05 ? 7 : 14)); const speed = pace < .05 ? 0 : pace;
    if (go > .05) { const h = steer ? 0 : x; heading = Math.atan2(h * Math.cos(yaw) + y * Math.sin(yaw), -h * Math.sin(yaw) + y * Math.cos(yaw)); }
    else if (steer && Math.abs(turning) > .1) heading = yaw + Math.PI;
    if (heading !== null) at.turn += near(at.turn, heading) * Math.min(1, dt * 14);
    if (go < .05 && !speed && Math.abs(turning) < .1) heading = null;
    if (speed && heading !== null) {
      at.x += Math.sin(heading) * speed * dt; at.z += Math.cos(heading) * speed * dt;
      if (place) { bump(inside); at.x = Math.max(RX - 7.4, Math.min(RX + 7.4, at.x)); at.z = Math.max(-6, Math.min(5.9, at.z)); }
      else { bump(walls); at.x = Math.max(-EDGE.x, Math.min(EDGE.x, at.x)); at.z = Math.max(-EDGE.z, Math.min(EDGE.z, at.z)); }
    }
    const lvl = place ? 0 : (Math.abs(((at.x + 105) % 42 + 42) % 42 - 21) < 15 && Math.abs(((at.z + 84) % 42 + 42) % 42 - 21) < 15 && Math.abs(at.x) < 105 && Math.abs(at.z) < 84 ? .2 : 0);
    me.position.set(at.x, lvl, at.z); me.rotation.y = at.turn; stride(me, speed, dt); if (!speed) for (const p of [...me.legs, ...me.arms]) p.rotation.x *= .8;
    for (const f of folk) { f.s += f.speed * f.way * dt; const [px, pz, r] = around(f.x, f.z, 13.4, f.s); f.g.position.set(px, .2, pz); f.g.rotation.y += near(f.g.rotation.y, r + (f.way < 0 ? Math.PI : 0)) * Math.min(1, dt * 6); stride(f.g, f.speed * 1.6, dt); }
    for (const c of cars) {
      const [px, pz, r] = around(c.x, c.z, 18, c.s), ax = at.x - px, az = at.z - pz, f = ax * Math.sin(r) + az * Math.cos(r), side = Math.abs(ax * Math.cos(r) - az * Math.sin(r));
      c.v += ((!place && f > -2.5 && f < 9 && side < 2.2 ? 0 : 6.5) - c.v) * Math.min(1, dt * 4); c.s += c.v * dt; c.g.position.set(px, 0, pz); c.g.rotation.y += near(c.g.rotation.y, r) * Math.min(1, dt * 5);
    }
    keepers.forEach(k => { k.arms[0].rotation.x = -.35 + Math.sin(clock * 2) * .08; k.arms[1].rotation.x = -.35 - Math.sin(clock * 2) * .08; });

    /* Camera */
    const tall = innerWidth / innerHeight < .8;
    if (!on) { const a = calm ? .5 : .5 + clock * .05; cam.position.set(Math.sin(a) * 62, 30, 24 + Math.cos(a) * 62); cam.lookAt(0, 4, 21); at.seen = 0; }
    else if (place) { const e = RX + (at.x - RX) * (tall ? .75 : .35); cam.position.set(e, tall ? 6.6 : 5.6, tall ? 13.5 : 10.4); cam.lookAt(e, tall ? 1.6 : 2, -2.6); }
    else {
      eye.far += (eye.want - eye.far) * Math.min(1, dt * (calm ? 30 : 6)); if (Math.abs(eye.want - eye.far) < .002) eye.far = eye.want;
      const v = eye.far, t0 = tall ? 11 : 9.5, half = Math.tan(cam.fov * Math.PI / 360), most = Math.max(112 / (half * cam.aspect), 100 / half) * 1.04, d = t0 * (most / t0) ** v;
      const lean = eye.tilt + (1.12 - eye.tilt) * Math.min(1, v * 1.5), pull = v ** 4, ox = at.x * (1 - pull), oz = at.z * (1 - pull), sx = Math.sin(eye.yaw), cz = Math.cos(eye.yaw), flat = d * Math.cos(lean), up = 1.5 + d * Math.sin(lean); let k = 1;
      for (let i = 2; i <= 10 && v < .12; i++) { const t = i / 10, qx = at.x + sx * flat * t, qz = at.z + cz * flat * t; if (walls.some(w => w[1] - w[0] > 2 && qx > w[0] - .5 && qx < w[1] + .5 && qz > w[2] - .5 && qz < w[3] + .5)) { k = (i - 1) / 10; break; } }
      eye.k = eye.k && k > eye.k ? eye.k + (k - eye.k) * dt * 4 : k; const q = 1 - eye.k; /* a wall behind: come closer and look over the shoulder */
      cam.position.set(ox + sx * flat * eye.k + cz * q * .9, 1.5 + (up - 1.5) * eye.k + q * 1.3, oz + cz * flat * eye.k - sx * q * .9); cam.lookAt(ox - sx * q * 12, 3 + q * .4, oz - cz * q * 12);
      scene.fog.near = 90 + d; scene.fog.far = 300 + d * 2.2; const wide = v > .3, big = d * (tall ? .088 : .1);
      for (const m of tags) { m.visible = wide; m.scale.set(big, big * .78, 1); } pin.visible = wide; pin.scale.setScalar(big * .7); pin.position.set(at.x, 2.4 + big * .35, at.z);
      const reach = Math.round(42 + Math.min(1, v * 1.2) * 90); if (reach !== eye.reach) { eye.reach = reach; Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: 150 + reach }); sun.shadow.camera.updateProjectionMatrix(); }
    }
    sun.target.position.set(on ? at.x : 0, 0, on ? at.z : 21); sun.position.copy(sun.target.position).add(new THREE.Vector3(26, 60, 38));

    /* What can I do here? */
    if (on) {
      let job = null, name = "";
      if (!busy()) {
        if (place) { if (at.z > 4.7 && Math.abs(at.x - RX) < 2.4 && (at.moved || goal.stage === "done")) { job = leave; name = "Go out"; } else if (Math.abs(at.x - RX) < 5.4 && at.z < .9 && at.z > -2) { job = place.house ? greet : open; name = "Talk"; } if (at.z < 3.6) at.moved = true; }
        else { at.moved = false; const p = doors.find(q => Math.hypot(q.x - at.x, q.z - at.z) < 3); if (p) { job = () => p.house ? lock(p) : enter(p); name = p.house ? "Open" : "Go in"; } }
      }
      act.job = job; if (act.hidden !== !job) act.hidden = !job; if (job && act.textContent !== name) act.textContent = name;
      const lead = help && !place && goal.stage === "go"; arrow.visible = lead && eye.far < .3; beam.visible = lead; if (place) { pin.visible = false; for (const m of tags) m.visible = false; }
      if (lead) { arrow.position.set(at.x, 3.1 + (calm ? 0 : Math.sin(clock * 4) * .12), at.z); arrow.rotation.y = Math.atan2(goal.p.x - at.x, goal.p.z - at.z); beam.position.set(goal.p.x, 20, goal.p.z); }
      drawMap();
    }
    gl.render(scene, cam);
  };
  begin.onclick = () => {
    if (on) return; wake(); if (canSpeak) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    cover.hidden = true; on = true; for (const s of ["#task", "#map", "#bag", "#keys", "#zoom"]) $(s).hidden = false; if (matchMedia("(pointer:coarse)").matches) { pad.hidden = false; }
    rest(); count(); next();
  };
  document.fonts.load("700 40px Poppins").catch(() => {}).then(() => { drawPaper(); tagAll(); for (const p of doors) { const t = nameBoard(p); p.board.image = t.image; p.board.needsUpdate = true; } begin.disabled = false; begin.textContent = "Start"; requestAnimationFrame(tick); });
  }
}
