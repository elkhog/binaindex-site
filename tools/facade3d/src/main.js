/* Animated 3D preview for the facade finishing calculator.
   It reads the calculator's own form (form[data-calc="facade"]) and SITE.calc.facade; app.js does not know about it.
   Build: cd tools/facade3d && npm ci && npm run build → assets/facade3d.js */
import {
  ACESFilmicToneMapping, CanvasTexture, CylinderGeometry, DirectionalLight, EquirectangularReflectionMapping, Group,
  HemisphereLight, IcosahedronGeometry, Mesh, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, Plane, PMREMGenerator,
  Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { Boxes, buildFace, buildScaffold, baseMaterial, FLOOR, PARAPET } from './building.js';
import { thumbnail } from './textures.js';

const EN = document.documentElement.lang === 'en';
const L = (ar, en) => (EN ? en : ar);
const num = (v) => parseFloat(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/* the largest building that is drawn; the cost calculation has no such limit */
const MAX_W = 40, MAX_FLOORS = 14;

const TONES = {
  paint: [['#EFE6D2', 'كريمي', 'Cream'], ['#F6F4EF', 'أبيض', 'White'], ['#D9B98C', 'بيج رملي', 'Sand'], ['#C9785A', 'طوبي', 'Terracotta'], ['#9FA8A3', 'رمادي', 'Grey']],
  graffiti: [['#D8C3A0', 'بيج', 'Beige'], ['#EDE6D8', 'أوف وايت', 'Off-white'], ['#B98B62', 'بني فاتح', 'Light brown'], ['#9A9C99', 'رمادي', 'Grey']],
  hashemi: [['#E3CFA0', 'أصفر كريمي', 'Cream yellow'], ['#EFE4CB', 'فاتح', 'Light'], ['#D3B27C', 'دهبي', 'Golden']],
  stone: [['#BFA27C', 'بيج', 'Beige'], ['#9B9488', 'رمادي', 'Grey'], ['#D2BFA0', 'فاتح', 'Light']],
  marble: [['#CFB794', 'رخام بيج', 'Beige marble'], ['#E6E0D5', 'رخام فاتح', 'Light marble'], ['#7C7D80', 'جرانيت رمادي', 'Grey granite'], ['#2B2C2F', 'جرانيت أسود', 'Black granite']],
  cladding: [['#C3C8CC', 'فضي', 'Silver'], ['#4A5057', 'رمادي غامق', 'Dark grey'], ['#C6A674', 'شمبانيا', 'Champagne'], ['#A94A22', 'نحاسي', 'Copper']],
  glass: [['#5F8FB0', 'أزرق', 'Blue'], ['#6E9C93', 'أخضر', 'Green'], ['#6A6F76', 'رمادي', 'Grey']],
};

function start(form, root, FA) {
  const stage = root.querySelector('[data-f3-stage]');
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  stage.prepend(canvas);

  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 1, 600);
  const sun = new DirectionalLight('#FFF1DC', 3.1), sky = new HemisphereLight('#DDE9F5', '#BFAF98', 1.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target, sky);

  /* reflections: a drawn sky with clouds and a low skyline */
  const envs = [false, true].map((night) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 0, 512);
    (night ? [[0, '#070B14'], [0.45, '#1B2740'], [0.5, '#4A3B3C'], [0.52, '#15161A'], [1, '#0C0D0F']]
      : [[0, '#4F86BE'], [0.36, '#A9CBE6'], [0.5, '#F4EFE4'], [0.52, '#A79C8B'], [1, '#6F665A']]).forEach(([p, k]) => grad.addColorStop(p, k));
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 46; i++) {
      const x = (i * 197) % 1024, y = 90 + ((i * 71) % 130), r = 30 + ((i * 37) % 50);
      const cl = g.createRadialGradient(x, y, 0, x, y, r);
      cl.addColorStop(0, night ? 'rgba(70,84,112,.25)' : 'rgba(255,255,255,.6)'); cl.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cl; g.save(); g.translate(0, y * 0.6); g.scale(1, 0.4); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
    }
    for (let x = 0; x < 1024; x += 26) {
      const h = 12 + ((x * 31) % 34);
      g.fillStyle = night ? '#14171D' : ['#B9AC98', '#A8A093', '#C9BCA6'][(x / 26) % 3]; g.fillRect(x, 262 - h, 24, h);
      if (night) { g.fillStyle = '#FFC878'; for (let k = 0; k < 4; k++) g.fillRect(x + 4 + ((k * 7 + x) % 16), 258 - ((k * 11 + x) % h), 2, 2); }
    }
    const t = new CanvasTexture(c); t.mapping = EquirectangularReflectionMapping; t.colorSpace = SRGBColorSpace;
    const pm = new PMREMGenerator(renderer), rt = pm.fromEquirectangular(t);
    t.dispose(); pm.dispose();
    return rt.texture;
  });

  const u = { ins: { value: 0 }, pla: { value: 0 }, fin: { value: 0 }, h: { value: 12 }, w: { value: 12 }, night: { value: 0 } };
  const off = { ins: { value: 0 }, pla: { value: 0 }, fin: { value: 0 }, h: u.h, w: u.w, night: { value: 0 } };
  const cut = new Plane(new Vector3(0, -1, 0), 0);
  const std = (color, more) => new MeshStandardMaterial({ color, roughness: 0.9, ...more });
  const mats = {
    party: (bay) => baseMaterial(off, bay, aniso),
    frame: std('#2A2D31', { roughness: 0.45, metalness: 0.4 }),
    pane: std('#7C9CB0', { roughness: 0.06, metalness: 0.75, envMapIntensity: 1.3, vertexColors: false }),
    slab: std('#D9D2C5'), rail: std('#22252A', { roughness: 0.5, metalness: 0.4 }), cornice: std('#F1EADB', { roughness: 0.75 }),
    tube: std('#B9BEC2', { roughness: 0.4, metalness: 0.6, clippingPlanes: [cut] }), plank: std('#C98B4A', { clippingPlanes: [cut] }),
    clay: std('#E4DED2'), clayWin: std('#CBC3B4'), road: std('#8B8780'), walk: std('#CFC8BA'), plinth: std('#B9B1A3'), line: std('#F2EEE4'),
    leaf: std('#7F9463', { flatShading: true }), trunk: std('#7B6048'), roof: std('#BDB5A7'), figure: std('#4A4F57'), lamp: std('#33373C'),
  };
  /* lit windows: the colour of each pane is stored in its vertices and only used as light at night */
  mats.pane.onBeforeCompile = (s) => {
    s.uniforms.uNight = u.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color; varying vec3 vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = color;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLit; uniform float uNight;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vLit * uNight;');
  };

  let model = null, cornices = [], scaffolds = [], bounds = null, state = null, tone = {}, night = false;
  let view = { yaw: 0.4, pitch: 0.2 }, segs = [], clock = 0, playing = false, pending = 'full', visible = false, last = 0, frameId = 0, dragging = false;

  const read = () => {
    const type = FA.types[form.type.value] || FA.types[0];
    const kind = TONES[type.id] ? type.id : 'paint';
    const w = num(form.w.value), floors = Math.max(1, Math.round(num(form.floors.value)));
    return {
      type, kind, w: clamp(w || 12, 3, MAX_W), floors: Math.min(MAX_FLOORS, floors), capped: w > MAX_W || floors > MAX_FLOORS,
      n: clamp(Number(form.n.value) || 1, 1, 4), pct: clamp(num(form.open.value), 0, 80), plaster: form.plaster.checked, ins: form.ins.checked,
      scaffold: form.scaffold.checked, cornice: form.cornice.checked, tone: (tone[kind] || TONES[kind][0])[0],
    };
  };

  function dispose(g) {
    g.traverse((o) => {
      if (!o.geometry) return;
      o.geometry.dispose();
      if (!Object.values(mats).includes(o.material)) o.material.dispose();
    });
  }

  function rebuild(s) {
    if (model) { scene.remove(model); dispose(model); }
    model = new Group(); cornices = []; scaffolds = [];
    const w = s.w, d = s.n === 1 ? Math.min(w, 12) : w, h = s.floors * FLOOR + PARAPET;
    u.h.value = h; u.w.value = w;
    const faces = [['front', w, 0, [-w / 2, d / 2]], ['right', d, Math.PI / 2, [w / 2, d / 2]], ['left', d, -Math.PI / 2, [-w / 2, -d / 2]], ['back', w, Math.PI, [w / 2, -d / 2]]];
    faces.forEach(([name, width, rot, pos], i) => {
      const done = i < s.n;
      const f = buildFace({
        width, floors: s.floors, pct: s.pct, kind: s.kind, tone: s.tone, front: name === 'front', finished: done, wrapEnds: name === 'front' || name === 'back',
        bareBrick: !!s.type.needsPlaster && !s.plaster, cornice: s.cornice, aniso,
      }, mats, u);
      f.group.rotation.y = rot; f.group.position.set(pos[0], 0, pos[1]);
      if (f.cornice) cornices.push(...f.cornice);
      if (done && s.scaffold) { const sc = buildScaffold(width, s.floors, mats); f.group.add(sc); scaffolds.push(sc); }
      model.add(f.group);
    });

    /* roof, stair house and water tanks */
    const roof = new Boxes().add(0, h - PARAPET, 0, w - 0.3, 0.2, d - 0.3).add(-w * 0.2, h + 0.3, -d * 0.25, Math.min(3, w * 0.35), 2.2, Math.min(3, d * 0.35));
    model.add(roof.mesh(mats.roof));

    /* clay-model surroundings: neighbours stand where the facade count says the building is attached */
    const side = 7.5, backGap = s.n === 1 || s.n === 2 || s.n === 3 ? 0 : 5, yard = 6;
    const X0 = -w / 2 - side - (s.n >= 3 ? 3 : 0), X1 = w / 2 + side + (s.n >= 2 ? 3 : 0), Z0 = -d / 2 - yard - backGap, Z1 = d / 2 + 9.5;
    const mid = (X0 + X1) / 2, len = X1 - X0;
    model.add(new Boxes().add(mid, -0.65, (Z0 + Z1) / 2, len, 1, Z1 - Z0).mesh(mats.plinth, false));
    const walk = new Boxes().add(mid, -0.07, d / 2 + 1.7, len, 0.16, 3.4), road = new Boxes().add(mid, -0.14, d / 2 + 6.45, len, 0.04, 6.1), line = new Boxes();
    for (let x = X0 + 1.2; x < X1 - 1; x += 3) line.add(x + 0.7, -0.115, d / 2 + 6.4, 1.4, 0.02, 0.14);
    walk.add(mid, -0.07, (Z0 + d / 2) / 2, len, 0.16, d / 2 - Z0);
    model.add(walk.mesh(mats.walk), road.mesh(mats.road), line.mesh(mats.line, false));

    const clay = new Boxes(), win = new Boxes();
    const neighbour = (x0, x1, z0, z1, floors) => {
      const nh = floors * FLOOR + 0.7;
      clay.add((x0 + x1) / 2, nh / 2, (z0 + z1) / 2, x1 - x0, nh, z1 - z0);
      for (let f = 0; f < floors; f++) for (let x = x0 + 1.6; x < x1 - 1; x += 2.6) win.add(x, f * FLOOR + 1.7, z1 + 0.02, 1.2, 1.4, 0.06);
    };
    const nf = Math.max(1, Math.round(s.floors * 0.7));
    if (s.n < 3) neighbour(X0 + 0.4, -w / 2 - 0.05, -d / 2, d / 2 - 0.5, nf);
    if (s.n < 2) neighbour(w / 2 + 0.05, X1 - 0.4, -d / 2, d / 2 - 0.2, Math.max(1, nf - 1));
    if (s.n < 4) neighbour(-w / 2, w / 2, Z0 + 0.4, -d / 2 - 0.05, Math.max(1, nf - 1));
    if (clay.p.length) model.add(clay.mesh(mats.clay), win.mesh(mats.clayWin, false));

    /* trees, street lights and people for scale */
    const tree = (x, z, k) => {
      const t = new Mesh(new CylinderGeometry(0.09, 0.13, 1.7 * k, 7), mats.trunk); t.position.set(x, 0.85 * k, z); t.castShadow = true; model.add(t);
      [[0, 2.3, 0, 0.95], [0.5, 1.95, 0.25, 0.62], [-0.45, 2.05, -0.2, 0.66]].forEach(([a, b, c, r]) => {
        const m = new Mesh(new IcosahedronGeometry(r * k, 1), mats.leaf); m.position.set(x + a * k, b * k, z + c * k); m.castShadow = m.receiveShadow = true; model.add(m);
      });
    };
    tree(X0 + 1.6, d / 2 + 2.6, 1.1); tree(X1 - 1.6, d / 2 + 2.6, 1);
    if (s.n >= 2) tree(X1 - 1.8, -d * 0.2, 1.15);
    const man = (x, z, k) => {
      const b = new Mesh(new CylinderGeometry(0.17, 0.12, 1.4 * k, 10), mats.figure), hd = new Mesh(new IcosahedronGeometry(0.13, 2), mats.figure);
      b.position.set(x, 0.7 * k, z); hd.position.set(x, 1.55 * k, z); b.castShadow = hd.castShadow = true; model.add(b, hd);
    };
    man(-w * 0.22 - 0.8, d / 2 + 2.8, 1); man(-w * 0.22 - 0.25, d / 2 + 2.95, 0.93); man(w * 0.34, d / 2 + 5.2, 1);
    scene.add(model);

    const R = Math.hypot(len, Z1 - Z0, h) / 2;
    sun.position.set(R * 0.75, h * 0.5 + R * 1.25, R * 1.35 + d / 2); sun.target.position.set(0, h * 0.4, 0);
    const c = sun.shadow.camera; c.left = c.bottom = -R * 1.05; c.right = c.top = R * 1.05; c.near = 1; c.far = R * 5; c.updateProjectionMatrix();
    bounds = { w, d, h, X0, X1, Z1, n: s.n };
  }

  /* moves the camera back until the building and the pavement fit the picture */
  function frame() {
    const { w, d, h, n, X0, X1 } = bounds, lim = n === 1 ? 0.85 : n === 2 ? 1.35 : 99;
    view.yaw = clamp(view.yaw, n === 2 ? -0.5 : -lim, lim); view.pitch = clamp(view.pitch, 0.03, 0.75);
    const pad = Math.min(3.5, X1 - w / 2), top = h + 1.2, target = new Vector3(0, top * 0.47, 0), dir = new Vector3(Math.sin(view.yaw) * Math.cos(view.pitch), Math.sin(view.pitch), Math.cos(view.yaw) * Math.cos(view.pitch));
    const pts = [];
    for (const x of [Math.max(X0, -w / 2 - pad), w / 2 + pad]) for (const z of [-d / 2, d / 2 + 3.4]) for (const y of [-0.6, top]) if (!(y === top && z > d / 2)) pts.push(new Vector3(x, y, z)); else pts.push(new Vector3(clamp(x, -w / 2, w / 2), y, d / 2));
    const put = (dist) => { camera.position.copy(target).addScaledVector(dir, dist); camera.lookAt(target); camera.updateMatrixWorld(); return pts.map((p) => p.clone().project(camera)); };
    let dist = 60;
    for (let pass = 0; pass < 4; pass++) {
      let a = 5, b = 400;
      for (let i = 0; i < 18; i++) {
        const m = (a + b) / 2;
        if (put(m).every((q) => Math.abs(q.x) < 0.97 && Math.abs(q.y) < 0.88 && q.z < 1)) b = m; else a = m;
      }
      dist = b;
      /* centre what is seen, not the middle of the building */
      const ys = put(dist).map((q) => q.y);
      target.y += ((Math.max(...ys) + Math.min(...ys)) / 2) * dist * Math.tan((camera.fov * Math.PI) / 360);
    }
    put(dist);
  }

  /* ---------- timeline ---------- */
  const caption = root.querySelector('[data-f3-step]'), steps = root.querySelector('[data-f3-steps]');
  function plan(s) {
    const list = [];
    if (s.scaffold) list.push(['up', 0.9, L('تركيب السقالات', 'Scaffolding goes up')]);
    if (s.ins) list.push(['ins', 1.2, L('عزل الرطوبة', 'Damp-proofing')]);
    if (s.plaster) list.push(['pla', 1.4, L('محارة الواجهة', 'Plastering')]);
    list.push(['fin', 3.2, s.type[EN ? 'name_en' : 'name']]);
    if (s.cornice) list.push(['cor', 1.1, L('الكرانيش والبروفايلات', 'Cornices & profiles')]);
    if (s.scaffold) list.push(['down', 0.8, L('فك السقالات', 'Scaffolding comes down')]);
    let t = 0.35;
    segs = list.map(([id, dur, label]) => { const g = { id, label, a: t, b: t + dur }; t = g.b + 0.12; return g; });
    steps.innerHTML = '';
    segs.filter((g) => g.id !== 'up' && g.id !== 'down').forEach((g) => { const li = document.createElement('li'); li.textContent = g.label; li.dataset.id = g.id; steps.append(li); });
  }
  const end = () => segs[segs.length - 1].b;
  const at = (id) => { const g = segs.find((x) => x.id === id); return g ? clamp((clock - g.a) / (g.b - g.a), 0, 1) : 0; };

  function pose() {
    u.ins.value = ease(at('ins')); u.pla.value = ease(at('pla')); u.fin.value = at('fin');
    const top = u.h.value + 2.4, up = ease(at('up')) - ease(at('down'));
    cut.constant = up * top;
    scaffolds.forEach((g) => { g.visible = up > 0.001; });
    const c = at('cor'), per = cornices.length ? state.floors : 1;
    cornices.forEach((m, i) => {
      const k = clamp(c * (per + 1.5) - (i % per), 0, 1.5) / 1.5, e = ease(k);
      m.visible = k > 0; m.position.z = (1 - e) * 1.1; m.scale.y = 1;
    });
    const now = segs.find((g) => clock >= g.a - 0.12 && clock < g.b);
    const done = clock >= end();
    caption.textContent = done ? L('الشكل النهائي: ', 'Finished look: ') + state.type[EN ? 'name_en' : 'name'] : now ? now.label : L('المبنى على الطوب', 'Bare brick');
    [...steps.children].forEach((li) => { const p = at(li.dataset.id); li.className = p >= 1 ? 'ok' : p > 0 ? 'on' : ''; });
  }

  function render() {
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function tick(ts) {
    frameId = 0;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (playing) { clock += dt; if (clock >= end()) { clock = end(); playing = false; } pose(); }
    render();
    if (playing || dragging) wake();
  }
  function wake() { if (!frameId && visible) frameId = requestAnimationFrame(tick); }

  /* from: 'full' starts at the bare brick, a step id starts at that step, 'end' shows the result at once */
  function play(from, forced) {
    if (!visible) { pending = pending === 'full' ? 'full' : from; return; }
    pending = null;
    const g = segs.find((x) => x.id === from), still = !forced && matchMedia('(prefers-reduced-motion: reduce)').matches;
    clock = still || from === 'end' ? end() : g ? g.a : 0;
    playing = clock < end(); last = performance.now();
    pose(); wake();
  }

  function light() {
    u.night.value = night ? 1 : 0;
    sun.intensity = night ? 0.35 : 3.1; sun.color.set(night ? '#9DB8E8' : '#FFF1DC');
    sky.intensity = night ? 0.45 : 1.0; sky.color.set(night ? '#5E77A8' : '#DDE9F5'); sky.groundColor.set(night ? '#2A2622' : '#BFAF98');
    scene.environment = envs[night ? 1 : 0]; scene.environmentIntensity = night ? 0.7 : 0.55;
    [mats.cornice, mats.slab].forEach((m) => m.emissive.set(night ? '#4A3218' : '#000000')); /* the uplights reach these too */
    stage.classList.toggle('night', night);
    wake();
  }

  /* ---------- controls ---------- */
  const matBox = root.querySelector('[data-f3-mats]'), toneBox = root.querySelector('[data-f3-tones]'), note = root.querySelector('[data-f3-cap]');
  FA.types.forEach((t, i) => {
    const b = document.createElement('button'), kind = TONES[t.id] ? t.id : 'paint', img = document.createElement('img'), s = document.createElement('span');
    b.type = 'button'; b.className = 'f3-mat'; img.alt = ''; img.width = img.height = 44; img.src = thumbnail(kind, TONES[kind][0][0]);
    s.textContent = t[EN ? 'name_en' : 'name']; b.append(img, s);
    b.addEventListener('click', () => { form.type.value = i; form.type.dispatchEvent(new Event('change', { bubbles: true })); });
    matBox.append(b);
  });
  function controls(s) {
    [...matBox.children].forEach((b, i) => { const on = FA.types[i] === s.type; b.setAttribute('aria-pressed', on); });
    toneBox.innerHTML = '';
    TONES[s.kind].forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.style.background = t[0]; b.title = t[EN ? 2 : 1]; b.setAttribute('aria-label', L('درجة: ', 'Shade: ') + t[EN ? 2 : 1]); b.setAttribute('aria-pressed', t[0] === s.tone);
      b.addEventListener('click', () => { tone[s.kind] = t; update(); [...toneBox.children].find((x) => x.getAttribute('aria-pressed') === 'true')?.focus(); });
      toneBox.append(b);
    });
    note.textContent = (s.capped ? L(`الرسم بيعرض لحد ${MAX_W} متر عرض و${MAX_FLOORS} دور، والحساب شغال على أرقامك كاملة. `, `The picture stops at ${MAX_W} m wide and ${MAX_FLOORS} floors; the cost uses your full numbers. `) : '') +
      (s.type.needsPlaster && !s.plaster ? L('من غير محارة، شكل الطوب بيبان من تحت الدهان. ', 'Without plaster, the brick shows through the paint. ') : '');
    canvas.setAttribute('aria-label', L(`رسم لمبنى، عدد الأدوار: ${s.floors}، عرض الواجهة: ${s.w} متر، التشطيب: ${s.type.name}`, `Drawing of a building. Floors: ${s.floors}. Facade width: ${s.w} m. Finish: ${s.type.name_en}`));
  }

  function update() {
    const s = read(), p = state;
    if (p && JSON.stringify(p) === JSON.stringify(s)) return;
    const turned = p && p.n !== s.n;
    state = s;
    rebuild(s); plan(s); controls(s);
    if (!p || turned) { view.yaw = s.n === 1 ? 0.34 : 0.62; view.pitch = 0.16; }
    frame();
    if (!p) play('full');
    else if (p.type !== s.type) play('fin');
    else if (!p.ins && s.ins) play('ins');
    else if (!p.plaster && s.plaster) play('pla');
    else if (!p.cornice && s.cornice) play('cor');
    else if (!p.scaffold && s.scaffold) play('up');
    else play('end');
  }
  let wait = 0;
  const later = () => { clearTimeout(wait); wait = setTimeout(update, 180); };
  form.addEventListener('input', later); form.addEventListener('change', later);

  root.querySelector('[data-f3-replay]').addEventListener('click', () => play('full', true));
  const nb = root.querySelector('[data-f3-night]');
  nb.addEventListener('click', () => { night = !night; nb.setAttribute('aria-pressed', night); light(); });

  let px = 0, py = 0;
  const turn = (dx, dy) => { view.yaw -= dx; view.pitch += dy; frame(); wake(); };
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); stage.classList.add('touched'); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; turn((e.clientX - px) * 0.008, e.pointerType === 'mouse' ? (e.clientY - py) * 0.004 : 0); px = e.clientX; py = e.clientY; });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { dragging = false; }));
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] }[e.key];
    if (k) { e.preventDefault(); turn(...k); }
  });

  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 600 ? 2 : 1.75));
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (bounds) { frame(); wake(); }
  };
  size(); light(); update();
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver((es) => {
    visible = es[es.length - 1].isIntersecting;
    if (!visible) return;
    last = performance.now();
    if (pending) play(pending); else wake();
  }, { threshold: 0.25 }).observe(stage);
  root.classList.add('ready');
}

const form = document.querySelector('form[data-calc="facade"]'), root = document.querySelector('[data-facade3d]');
if (form && root && window.SITE) {
  /* no WebGL, or the drawing fails to start: the calculator stays as it was */
  try { start(form, root, window.SITE.calc.facade); } catch (e) { root.remove(); console.warn('facade3d', e); }
}
