/* Animated 3D preview for the facade finishing calculator.
   It reads the calculator's own form (form[data-calc="facade"]) and SITE.calc.facade; app.js does not know about it.
   Build: cd tools/facade3d && npm ci && npm run build → assets/facade3d.js */
import {
  ACESFilmicToneMapping, BackSide, Color, Fog, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, Plane, PMREMGenerator, PointLight, Ray, Scene, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import { Boxes, buildFace, buildScaffold, baseMaterial, finishMaps, openings, FLOOR, PARAPET } from './building.js';
import { buildStreet, model as loadModel, streetMaterials } from './street.js';
import { buildGarden, buildStructure, footprint, GARDEN } from './house.js';
import { Pipeline } from './pipeline.js';
import { file, photo, thumbnail } from './textures.js';

const EN = document.documentElement.lang === 'en';
const L = (ar, en) => (EN ? en : ar);
const num = (v) => parseFloat(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/* the largest building that is drawn; the cost calculation has no such limit */
const MAX_W = 40, MAX_FLOORS = 14;

/* shades of each finish */
const TONES = {
  paint: [['#E6DAC2', 'كريمي', 'Cream'], ['#F6F4EF', 'أبيض', 'White'], ['#D9B98C', 'بيج رملي', 'Sand'], ['#C9785A', 'طوبي', 'Terracotta'], ['#9FA8A3', 'رمادي', 'Grey']],
  graffiti: [['#D8C3A0', 'بيج', 'Beige'], ['#EDE6D8', 'أوف وايت', 'Off-white'], ['#B98B62', 'بني فاتح', 'Light brown'], ['#9A9C99', 'رمادي', 'Grey']],
  hashemi: [['#DCC596', 'أصفر كريمي', 'Cream yellow'], ['#EFE4CB', 'فاتح', 'Light'], ['#D3B27C', 'دهبي', 'Golden']],
  stone: [['#BFA27C', 'بيج', 'Beige'], ['#9B9488', 'رمادي', 'Grey'], ['#D2BFA0', 'فاتح', 'Light']],
  marble: [['#E9E4DB', 'رخام أبيض', 'White marble'], ['#D3B992', 'رخام بيج', 'Beige marble'], ['#8A8A8C', 'جرانيت رمادي', 'Grey granite', 'granite'], ['#2E2F32', 'جرانيت أسود', 'Black granite', 'granite']],
  cladding: [['#C3C8CC', 'فضي', 'Silver'], ['#4A5057', 'رمادي غامق', 'Dark grey'], ['#C6A674', 'شمبانيا', 'Champagne'], ['#A94A22', 'نحاسي', 'Copper']],
  glass: [['#5F8FB0', 'أزرق', 'Blue'], ['#6E9C93', 'أخضر', 'Green'], ['#6A6F76', 'رمادي', 'Grey']],
};

async function start(form, root, FA, HOUSE) {
  const stage = root.querySelector('[data-f3-stage]');
  const renderer = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  const canvas = renderer.domElement;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  stage.prepend(canvas);

  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 1, 900), pipe = new Pipeline(renderer, scene, camera);
  scene.fog = new Fog('#C9D2DA', 70, 260);
  const street = [new PointLight('#FFC27A', 0, 26, 1.6), new PointLight('#FFC27A', 0, 26, 1.6)];
  scene.add(...street);

  const picture = async (name) => { const t = await new TextureLoader().loadAsync(file(name + '.webp')); t.colorSpace = SRGBColorSpace; return t; };
  const small = (name, size, colour) => photo(name, size, size, aniso, colour);
  const [brick, brickN, asphalt, asphaltN, paving, pavingN, stucco, treeA, treeB, carMap, acMap, daySky, carShape, acShape, grass] = await Promise.all([
    small('brick', 1.4), small('brick_n', 1.4, false), small('asphalt', 4), small('asphalt_n', 4, false), small('paving', 1.8), small('paving_n', 1.8, false), small('stucco_n', 1.8, false),
    picture('treeA'), picture('treeB'), picture('car'), picture('ac'), picture('sky-day'), loadModel('car'), loadModel('ac'), HOUSE ? small('grass', 2.2) : null,
  ]);
  carMap.flipY = acMap.flipY = false; carMap.needsUpdate = acMap.needsUpdate = true; /* model files count v from the top */

  const u = { ins: { value: 0 }, pla: { value: 0 }, fin: { value: 0 }, h: { value: 12 }, w: { value: 12 }, night: { value: 0 } };
  const off = { ins: { value: 0 }, pla: { value: 0 }, fin: { value: 0 }, h: u.h, w: u.w, night: { value: 0 } };
  const cut = new Plane(new Vector3(0, -1, 0), 0), wallCut = new Plane(new Vector3(0, -1, 0), 0);
  const std = (color, more) => new MeshStandardMaterial({ color, roughness: 0.85, envMapIntensity: 0.25, ...more });
  const bricks = { map: brick, normalMap: brickN };
  const mats = {
    brick: bricks, party: (bay) => baseMaterial(off, bay, bricks),
    frame: std('#26292C', { roughness: 0.4, metalness: 0.5, envMapIntensity: 0.6 }),
    pane: new MeshPhysicalMaterial({ color: '#fff', roughness: 0.04, reflectivity: 1, envMapIntensity: 1.1 }),
    slab: std('#CFC7B8', { normalMap: stucco }), rail: std('#1E2124', { roughness: 0.45, metalness: 0.5, envMapIntensity: 0.6 }), cornice: std('#E6DECD', { normalMap: stucco }),
    skirt: std('#4A4643', { roughness: 0.3, envMapIntensity: 0.6 }), ac: std('#fff', { map: acMap, roughness: 0.6 }), tank: std('#D9DDE0', { roughness: 0.5 }),
    tube: std('#8E9296', { roughness: 0.35, metalness: 0.8, envMapIntensity: 1, clippingPlanes: [cut] }), plank: std('#9A6B3C', { clippingPlanes: [cut] }), roof: std('#A79C8A', { normalMap: stucco }),
  };
  if (HOUSE) Object.assign(mats, {
    concrete: std('#A9A49B', { normalMap: stucco }), steel: std('#6B4A36', { metalness: 0.4 }), timber: std('#B08A5A'),
    soil: std('#B79C74', { normalMap: stucco }), lawn: std(new Color(0.42, 0.95, 0.5), { map: grass }), path: std('#D8CDB8', { map: paving, normalMap: pavingN }),
  });
  const town = streetMaterials({ brick, brickN, asphalt, asphaltN, paving, pavingN, stucco, treeA, treeB, car: carMap });

  /* a window: a dark room behind the glass with a pair of curtains; colour = (light after dark, random number, width) */
  mats.pane.onBeforeCompile = (s) => {
    s.uniforms.uNight = u.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color; varying vec3 vWin; varying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWin = color; vP = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWin; varying vec2 vP; uniform float uNight; float vCur;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float open = fract(vWin.y * 7.3), side = min(vP.x, 1. - vP.x), x = vP.x * vWin.z;
          float edge = mix(.06, .5, open * open) + .012 * sin(vP.y * 9. + vWin.y * 20.);
          vCur = vWin.y < 0. ? 0. : smoothstep(edge + .01, edge - .01, side);
          float fold = .62 + .38 * sin(x * 42. + sin(vP.y * 3. + vWin.y * 9.) * .8);
          vec3 cloth = mix(vec3(.62, .57, .48), mix(vec3(.50, .36, .28), vec3(.40, .45, .47), step(.5, fract(vWin.y * 13.))), step(.6, fract(vWin.y * 5.)));
          vec3 room = vec3(.035, .036, .036) * (.5 + 1.3 * vP.y);
          diffuseColor.rgb = mix(room, cloth * fold * .5, vCur); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .68, .36) * vWin.x * uNight * mix(.25 + .75 * smoothstep(.2, 1., vP.y), .55 * diffuseColor.g * 4., vCur);`);
  };

  /* sky, and what the glass mirrors: the sky above the far side of the street */
  const dome = new Mesh(new SphereGeometry(420, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), new MeshBasicMaterial({ map: daySky, side: BackSide, fog: false, depthWrite: false }));
  dome.rotation.y = 2.4; scene.add(dome);
  const envs = {};
  let duskSky = null;
  function reflections(dark) {
    const key = dark ? 'dusk' : 'day';
    if (envs[key]) return envs[key];
    const s = new Scene(), sky = dome.clone(); sky.material = dome.material.clone(); if (dark) sky.material.color.set('#231D2A'); s.add(sky);
    const b = new Boxes(), k = dark ? 0.12 : 0.62, win = dark ? [0.4, 0.27, 0.14] : [0.05, 0.06, 0.07];
    b.add(0, -7, 0, 300, 1, 300, dark ? [0.03, 0.03, 0.035] : [0.24, 0.23, 0.22]);
    for (let side = 0; side < 4; side++) for (let i = -5; i <= 5; i++) {
      const h = 7 + ((i * i * 7 + side * 5) % 9), x = i * 12, z = 26, turn = (a, y, c, p, q, r, col) => (side % 2 ? b.add((side === 1 ? 1 : -1) * c, y, a, r, q, p, col) : b.add(a, y, (side ? -1 : 1) * c, p, q, r, col));
      const c = [0.62, 0.55, 0.45].map((v) => v * k * (0.75 + ((i * 3 + side * 7 + 40) % 5) * 0.1));
      turn(x, h / 2 - 6, z + 5, 11.4, h, 10, c);
      for (let y = -4.5; y < h - 7.5; y += 3) for (let q = -4; q <= 4; q += 2.7) if (!dark || (i * 5 + Math.round(q * 3 + y * 7) + 90) % 3 === 0) turn(x + q, y, z - 0.05, 1.3, 1.5, 0.1, win);
    }
    s.add(b.mesh(new MeshBasicMaterial({ vertexColors: true })));
    const pm = new PMREMGenerator(renderer), auto = renderer.toneMapping;
    envs[key] = pm.fromScene(s, 0, 0.5, 900).texture;
    renderer.toneMapping = auto; pm.dispose();
    return envs[key];
  }

  let house = null, fit = [], late = [], bare = false, chosen = Math.max(0, FA.types.findIndex((t) => t.id === 'hashemi')); /* house calculator only */
  let model = null, cornices = [], scaffolds = [], extras = [], around = null, bounds = null, state = null, tone = {}, night = false;
  let view = { yaw: 0.4, pitch: 0.2 }, segs = [], clock = 0, playing = false, pending = 'full', visible = false, last = 0, frameId = 0, moved = false, slow = 0;

  const readHouse = () => {
    const type = FA.types[chosen], kind = TONES[type.id] ? type.id : 'paint', area = num(form.area.value) || 150, floors = Math.max(1, Math.round(num(form.floors.value)));
    const [w, d] = footprint(clamp(area, 40, 1000)), modern = kind === 'glass' || kind === 'cladding';
    return {
      type, kind, w, d, floors: Math.min(MAX_FLOORS, floors), capped: area > 1000 || floors > MAX_FLOORS, found: form.found.checked,
      n: 4, pct: 21, plaster: true, ins: false, scaffold: false, cornice: !modern, tone: tone[kind] || TONES[kind][0],
    };
  };
  const read = () => {
    if (HOUSE) return readHouse();
    const type = FA.types[form.type.value] || FA.types[0];
    const kind = TONES[type.id] ? type.id : 'paint';
    const w = num(form.w.value), floors = Math.max(1, Math.round(num(form.floors.value)));
    return {
      type, kind, w: clamp(w || 12, 3, MAX_W), floors: Math.min(MAX_FLOORS, floors), capped: w > MAX_W || floors > MAX_FLOORS,
      n: clamp(Number(form.n.value) || 1, 1, 4), pct: clamp(num(form.open.value), 0, 80), plaster: form.plaster.checked, ins: form.ins.checked,
      scaffold: form.scaffold.checked, cornice: form.cornice.checked, tone: tone[kind] || TONES[kind][0],
    };
  };

  const keep = new Set([...Object.values(mats), ...Object.values(town).flat()]);
  function dispose(g) {
    g.traverse((o) => {
      if (!o.geometry) return;
      if (o.geometry !== carShape && o.geometry !== acShape) o.geometry.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (!keep.has(o.material)) o.material.dispose();
    });
  }

  function rebuild(s, maps, accent) {
    if (model) { scene.remove(model); dispose(model); }
    model = new Group(); cornices = []; scaffolds = []; extras = []; fit = []; late = [];
    const units = [], spot = new Matrix4();
    const w = s.w, d = s.d || (s.n === 1 ? Math.min(w, 12) : w), h = s.floors * FLOOR + PARAPET;
    u.h.value = h; u.w.value = w;
    const faces = [['front', w, 0, [-w / 2, d / 2]], ['right', d, Math.PI / 2, [w / 2, d / 2]], ['left', d, -Math.PI / 2, [-w / 2, -d / 2]], ['back', w, Math.PI, [w / 2, -d / 2]]];
    const flat = s.kind === 'glass' || s.kind === 'cladding';
    let door = 0;
    if (accent) {
      /* the entrance and stairs stand forward in a second material, over the full height */
      const plan = openings(w, s.floors, s.pct, true, flat, true), at = plan.list.find((o) => o.kind === 'door'), tw = Math.min(3.4, plan.bw * 0.94), out = 0.7;
      door = at.x - w / 2;
      const list = [{ ...at, x: tw / 2 }];
      for (let f = 1; f < s.floors; f++) list.push({ kind: 'window', x: tw / 2, y: f * FLOOR + 0.45, w: tw * 0.42, h: 2.05, f, b: at.b });
      faces.push(['tower', tw, 0, [door - tw / 2, d / 2 + out], { list, bw: tw }], ['towerSide', out, Math.PI / 2, [door + tw / 2, d / 2 + out], { list: [], bw: out }], ['towerSide', out, -Math.PI / 2, [door - tw / 2, d / 2], { list: [], bw: out }]);
      faces[0][4] = { list: plan.list.map((o) => (o.b === at.b ? { kind: 'void', x: at.x, y: o.f * FLOOR + 0.02, w: tw * 0.8, h: 2.5, f: o.f, b: o.b } : o)), bw: plan.bw }; /* open behind the entrance block */
      const cap = new Boxes().add(door, h + 0.06, d / 2 + out / 2 - 0.1, tw + 0.3, 0.14, out + 0.5).mesh(mats.cornice);
      fit.push(cap); model.add(cap);
    } else if (HOUSE) { const at = openings(w, s.floors, s.pct, true, flat, true).list.find((o) => o.kind === 'door'); door = at.x - w / 2; }
    faces.forEach(([name, width, rot, pos, op], i) => {
      const tower = name.startsWith('tower'), done = tower || i < s.n;
      const f = buildFace({
        width, floors: s.floors, pct: s.pct, kind: tower ? accent.kind : s.tone[3] || s.kind, maps: tower ? accent.maps : maps, front: name === 'front', finished: done, wrapEnds: name === 'front' || name === 'back' || name === 'tower',
        cornice: s.cornice && !tower, op, house: HOUSE, clip: HOUSE ? [wallCut] : null,
      }, mats, u);
      f.group.rotation.y = rot; f.group.position.set(pos[0], 0, pos[1]);
      f.group.updateMatrix(); extras.push(...f.later); fit.push(...f.fit);
      f.units.forEach((p) => units.push(new Matrix4().multiplyMatrices(f.group.matrix, spot.makeTranslation(p[0] + 0.49, p[1] + 0.32, p[2] + 0.22))));
      if (f.cornice) cornices.push(...f.cornice);
      if (done && s.scaffold) { const sc = buildScaffold(width, s.floors, mats); f.group.add(sc); scaffolds.push(sc); }
      model.add(f.group);
    });

    if (units.length) {
      const m = new InstancedMesh(acShape, mats.ac, units.length);
      units.forEach((x, i) => m.setMatrixAt(i, x));
      m.castShadow = m.receiveShadow = true; extras.push(m); model.add(m);
    }
    const roof = new Boxes().add(0, h - PARAPET, 0, w - 0.3, 0.2, d - 0.3).add(-w * 0.2, h + 0.3, -d * 0.25, Math.min(3, w * 0.35), 2.2, Math.min(3, d * 0.35));
    late = [roof.mesh(mats.roof), new Boxes().add(w * 0.2, h + 0.1, -d * 0.28, 1.3, 1.6, 1.3).mesh(mats.tank)];
    model.add(...late);
    const g = HOUSE ? GARDEN : 0;
    if (HOUSE) {
      house = { ...buildStructure(w, d, s.floors, mats), ...buildGarden(w, d, door, mats) };
      model.add(house.group, house.soil, house.done);
    }

    around = buildStreet({ w: w + g * 2, d: d + g * 2, n: s.n, floors: s.floors }, town, mats.pane, carShape);
    model.add(around.group);
    if (HOUSE) [[-w / 2 - 1.7, -d * 0.12, 0.8, 1], [w / 2 + 1.7, -d * 0.42, 0.85, 0]].forEach((t) => around.tree(house.done, ...t));
    street.forEach((l, i) => l.position.copy(around.lamps[i]));
    scene.add(model);
    pipe.aim(new Vector3(0, h * 0.38, d * 0.1), Math.hypot(w, d, h) * 0.55 + 9);
    bounds = { w, d, h, n: s.n, g };
  }

  /* moves the camera back until the building and the pavement fit the picture */
  function frame() {
    const { w, d, h, n, g } = bounds, lim = n === 1 ? 0.8 : n === 2 ? 1.05 : n === 3 ? 1.9 : 99;
    view.yaw = clamp(view.yaw, n === 2 ? -0.5 : -lim, lim); view.pitch = clamp(view.pitch, 0.02, 0.7);
    const pad = g ? 2.2 : 1.6, top = h + 0.5, target = new Vector3(0, top * 0.47, 0), dir = new Vector3(Math.sin(view.yaw) * Math.cos(view.pitch), Math.sin(view.pitch), Math.cos(view.yaw) * Math.cos(view.pitch));
    const pts = [];
    for (const x of [-w / 2 - pad, w / 2 + pad]) for (const z of [-d / 2, d / 2 + (g || 2.4)]) for (const y of [-0.2, top]) if (!(y === top && z > d / 2)) pts.push(new Vector3(x, y, z)); else pts.push(new Vector3(clamp(x, -w / 2, w / 2), y, d / 2));
    const put = (dist) => { camera.position.copy(target).addScaledVector(dir, dist); camera.lookAt(target); camera.updateMatrixWorld(); return pts.map((p) => p.clone().project(camera)); };
    camera.clearViewOffset();
    let dist = 60;
    for (let pass = 0; pass < 4; pass++) {
      let a = 5, b = 400;
      for (let i = 0; i < 18; i++) {
        const m = (a + b) / 2;
        if (put(m).every((q) => Math.abs(q.x) < 0.97 && Math.abs(q.y) < 0.9 && q.z < 1)) b = m; else a = m;
      }
      dist = b;
      /* centre what is seen, not the middle of the building */
      const ys = put(dist).map((q) => q.y);
      target.y += ((Math.max(...ys) + Math.min(...ys)) / 2) * dist * Math.tan((camera.fov * Math.PI) / 360);
    }
    put(dist);
    camera.position.y = Math.max(1.5, camera.position.y);
    /* neighbours that stand between the camera and the building are left out; trees turn to the camera */
    const ray = new Ray(camera.position.clone(), target.clone().sub(camera.position).normalize()), hit = new Vector3();
    scene.fog.near = dist + 40; scene.fog.far = dist + 230;
    around.blocks.forEach((b) => {
      if (!b.userData.apart) return;
      if (b.userData.front !== undefined) { b.visible = camera.position.z < b.userData.front; return; }
      const box = b.userData.box.clone().expandByScalar(2.5), p = ray.intersectBox(box, hit);
      b.visible = !box.containsPoint(camera.position) && !(p && p.distanceTo(camera.position) < camera.position.distanceTo(target) - Math.hypot(w, d) / 2 - 1);
    });
    around.trees.forEach((t) => {
      t.rotation.y = Math.atan2(camera.position.x - t.position.x, camera.position.z - t.position.z);
      t.visible = t.position.distanceTo(camera.position) > 9;
    });
  }

  /* ---------- timeline ---------- */
  const caption = root.querySelector('[data-f3-step]'), steps = root.querySelector('[data-f3-steps]');
  function plan(s) {
    const list = [];
    if (HOUSE) {
      if (s.found) list.push(['found', 1.2, L('الأساسات', 'Foundations')]);
      list.push(['frame', Math.min(5.5, 1.1 + s.floors * 0.95), L('الهيكل الخرساني', 'Concrete structure')], ['wall', 2, L('المباني بالطوب الأحمر', 'Red brick walls')], ['pla', 0.9, L('محارة', 'Plastering')]);
      s = { ...s, plaster: false };
    }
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
  const end = () => (bare ? segs.find((g) => g.id === 'wall') : segs[segs.length - 1]).b;
  const at = (id) => { const g = segs.find((x) => x.id === id); return g ? clamp((clock - g.a) / (g.b - g.a), 0, 1) : 0; };

  function pose() {
    u.ins.value = ease(at('ins')); u.pla.value = ease(at('pla')); u.fin.value = at('fin');
    const top = u.h.value + 2.4, up = ease(at('up')) - ease(at('down'));
    cut.constant = up * top;
    scaffolds.forEach((g) => { g.visible = up > 0.001; });
    if (house) {
      const f = at('fin'), wall = at('wall');
      house.pose(state.found ? ease(at('found')) : 0, at('frame') * state.floors, wall);
      wallCut.constant = wall <= 0 ? -1 : wall * (u.h.value + 0.1);
      fit.forEach((m) => { m.visible = f > 0; }); late.forEach((m) => { m.visible = wall >= 1; });
      house.soil.visible = f < 0.9; house.done.visible = f >= 0.9;
    }
    const c = at('cor'), per = cornices.length ? state.floors : 1;
    cornices.forEach((m, i) => {
      const k = clamp(c * (per + 1.5) - (i % per), 0, 1.5) / 1.5, e = ease(k);
      m.visible = k > 0; m.position.z = (1 - e) * 1.1; m.scale.y = 1;
    });
    extras.forEach((m) => { m.visible = !bare && clock >= (segs.find((g) => g.id === 'down') || { a: end() }).a; });
    const now = segs.find((g) => clock >= g.a - 0.12 && clock < g.b);
    const done = clock >= end();
    caption.textContent = done && bare ? L('البيت على الطوب الأحمر', 'The house in bare brick') : HOUSE && !done && !now ? L('قطعة الأرض', 'The plot') : done ? L('الشكل النهائي: ', 'Finished look: ') + state.type[EN ? 'name_en' : 'name'] : now ? now.label : L('المبنى على الطوب', 'Bare brick');
    [...steps.children].forEach((li) => { const p = at(li.dataset.id); li.className = p >= 1 ? 'ok' : p > 0 ? 'on' : ''; });
  }

  function tick(ts) {
    if (failed) return;
    frameId = 0;
    const gap = (ts - last) / 1000, dt = Math.min(0.05, gap || 0.016); last = ts;
    const moving = playing || moved;
    if (playing) { clock += dt; if (clock >= end()) { clock = end(); playing = false; } pose(); }
    /* a weak phone: fewer pixels, once */
    if (moving && gap > 0.06 && gap < 1 && slow >= 0 && ++slow > 12) { slow = -1; pipe.sun.shadow.mapSize.set(1024, 1024); pipe.sun.shadow.map?.dispose(); pipe.sun.shadow.map = null; size(); }
    moved = false;
    pipe.frame(moving);
    if (playing || !pipe.done) wake();
  }
  function wake() { if (!frameId && visible && !failed) frameId = requestAnimationFrame(tick); }
  const redraw = () => { pipe.reset(); wake(); };

  /* from: 'full' starts at the bare brick, a step id starts at that step, 'end' shows the result at once */
  function play(from, forced) {
    if (!visible) { pending = pending === 'full' ? 'full' : from; return; }
    pending = null;
    const g = segs.find((x) => x.id === from), still = !forced && matchMedia('(prefers-reduced-motion: reduce)').matches;
    clock = still || from === 'end' ? end() : g ? g.a : 0;
    playing = clock < end(); last = performance.now();
    pose(); redraw();
  }

  async function light() {
    if (failed) return;
    const dark = night;
    if (dark && !duskSky) duskSky = await picture('sky-dusk');
    if (dark !== night) return;
    u.night.value = dark ? 1 : 0;
    dome.material.map = dark ? duskSky : daySky; dome.material.color.setScalar(dark ? 0.32 : 1.1); dome.rotation.y = dark ? 1.2 : 2.4;
    pipe.look = dark ? { sun: 0.12, sky: 0.42 } : { sun: 3.2, sky: 1.35 };
    pipe.sun.color.set(dark ? '#C9A6B8' : '#FFEBD0'); pipe.dome.color.set(dark ? '#8E93D6' : '#D3E2F5'); pipe.sky.color.copy(pipe.dome.color);
    pipe.bounce.groundColor.set(dark ? '#3A3036' : '#C9B79C'); pipe.bounce.intensity = dark ? 0.25 : 0.55;
    pipe.show.uniforms.glow.value = dark ? 0.16 : 0;
    street.forEach((l) => { l.intensity = dark ? 20 : 0; });
    town.lampHead.emissive.set(dark ? '#FFC27A' : '#000'); town.lampHead.emissiveIntensity = 4;
    town.tree.forEach((m) => m.color.set(dark ? '#8A8078' : '#E9E4D8'));
    scene.fog.color.set(dark ? '#3B3547' : '#C9D2DA'); renderer.setClearColor(scene.fog.color);
    scene.environment = reflections(dark);
    [mats.cornice, mats.slab].forEach((m) => m.emissive.set(dark ? '#3A2712' : '#000')); /* the uplights reach these too */
    stage.classList.toggle('night', dark);
    redraw();
  }

  /* ---------- controls ---------- */
  const matBox = root.querySelector('[data-f3-mats]'), toneBox = root.querySelector('[data-f3-tones]'), note = root.querySelector('[data-f3-cap]');
  FA.types.forEach((t, i) => {
    const b = document.createElement('button'), kind = TONES[t.id] ? t.id : 'paint', img = document.createElement('img'), s = document.createElement('span');
    b.type = 'button'; b.className = 'f3-mat'; img.alt = ''; img.width = img.height = 44; img.src = thumbnail(kind, TONES[kind][0][0]);
    s.textContent = t[EN ? 'name_en' : 'name']; b.append(img, s);
    b.addEventListener('click', () => {
      if (HOUSE) { chosen = i; setBare(false); update().catch(fail); return; }
      form.type.value = i; form.type.dispatchEvent(new Event('change', { bubbles: true }));
    });
    matBox.append(b);
  });
  function controls(s) {
    [...matBox.children].forEach((b, i) => { const on = FA.types[i] === s.type; b.setAttribute('aria-pressed', on); });
    toneBox.innerHTML = '';
    TONES[s.kind].forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.style.background = t[0]; b.title = t[EN ? 2 : 1]; b.setAttribute('aria-label', L('درجة: ', 'Shade: ') + t[EN ? 2 : 1]); b.setAttribute('aria-pressed', t === s.tone);
      b.addEventListener('click', () => { tone[s.kind] = t; update().catch(fail); [...toneBox.children].find((x) => x.getAttribute('aria-pressed') === 'true')?.focus(); });
      toneBox.append(b);
    });
    note.textContent = (s.capped ? L(`الرسم بيعرض لحد ${MAX_W} متر عرض و${MAX_FLOORS} دور، والحساب شغال على أرقامك كاملة. `, `The picture stops at ${MAX_W} m wide and ${MAX_FLOORS} floors; the cost uses your full numbers. `) : '') +
      (s.type.needsPlaster && !s.plaster ? L('من غير محارة، شكل الطوب بيبان من تحت الدهان. ', 'Without plaster, the brick shows through the paint. ') : '');
    canvas.setAttribute('aria-label', L(`رسم لمبنى، عدد الأدوار: ${s.floors}، عرض الواجهة: ${s.w} متر، التشطيب: ${s.type.name}`, `Drawing of a building. Floors: ${s.floors}. Facade width: ${s.w} m. Finish: ${s.type.name_en}`));
  }

  let job = 0, asked = '';
  async function update() {
    if (failed) return;
    const s = read(), key = JSON.stringify(s);
    if (key === asked) return;
    asked = key;
    const mine = ++job;
    controls(s); stage.classList.add('busy');
    const maps = await finishMaps(s.tone[3] || s.kind, s.tone[0], !!s.type.needsPlaster && !s.plaster, aniso);
    let accent = null;
    if (HOUSE && s.kind !== 'glass' && s.kind !== 'cladding') {
      const kind = s.kind === 'stone' ? 'hashemi' : 'stone';
      accent = { kind, maps: await finishMaps(kind, TONES[kind][0][0], false, aniso) };
    }
    if (mine !== job) return; /* the visitor has already chosen something else */
    stage.classList.remove('busy');
    const p = state, turned = p && p.n !== s.n;
    state = s;
    rebuild(s, maps, accent); plan(s);
    if (!p || turned) { view.yaw = s.n === 1 ? 0.3 : 0.6; view.pitch = 0.05; }
    frame();
    if (!p) play('full');
    else if (HOUSE && (p.floors !== s.floors || (!p.found && s.found))) play('full');
    else if (p.type !== s.type) play('fin');
    else if (!p.ins && s.ins) play('ins');
    else if (!p.plaster && s.plaster) play('pla');
    else if (!p.cornice && s.cornice) play('cor');
    else if (!p.scaffold && s.scaffold) play('up');
    else play('end');
  }
  let wait = 0;
  const later = () => { clearTimeout(wait); wait = setTimeout(() => update().catch(fail), 180); };
  form.addEventListener('input', later); form.addEventListener('change', later);

  const bb = root.querySelector('[data-f3-bare]');
  const setBare = (v) => { bare = v; bb?.setAttribute('aria-pressed', v); };
  bb?.addEventListener('click', () => { setBare(!bare); play(bare ? 'end' : 'pla', !bare); });
  root.querySelector('[data-f3-replay]').addEventListener('click', () => play('full', true));
  const nb = root.querySelector('[data-f3-night]');
  nb.addEventListener('click', () => { night = !night; nb.setAttribute('aria-pressed', night); light().catch(fail); });

  let px = 0, py = 0;
  const turn = (dx, dy) => { view.yaw -= dx; view.pitch += dy; frame(); moved = true; wake(); };
  let dragging = false;
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); stage.classList.add('touched'); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; turn((e.clientX - px) * 0.008, e.pointerType === 'mouse' ? (e.clientY - py) * 0.004 : 0); px = e.clientX; py = e.clientY; });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { dragging = false; }));
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] }[e.key];
    if (k) { e.preventDefault(); turn(...k); }
  });

  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !root.isConnected) return;
    renderer.setPixelRatio(slow < 0 ? 1 : Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(1.5e6 / (w * h)))));
    renderer.setSize(w, h, false); pipe.resize(canvas.width, canvas.height); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (bounds) { frame(); redraw(); }
  };
  /* some old graphics drivers accept the page but cannot draw it: find out before the picture is replaced */
  let broken = false;
  renderer.debug.onShaderError = () => { broken = true; };
  canvas.addEventListener('webglcontextlost', () => fail(new Error('context lost')));
  size(); await light(); await update();
  pipe.frame(true); pipe.reset();
  if (broken || !pipe.works()) throw new Error('cannot draw');
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver((es) => {
    visible = es[es.length - 1].isIntersecting;
    if (!visible) return;
    last = performance.now();
    if (pending) play(pending); else wake();
  }, { threshold: 0.25 }).observe(stage);
  root.classList.add('ready');
}

const form = document.querySelector('form[data-calc="facade"],form[data-calc="house"]'), root = document.querySelector('[data-facade3d]');
/* no WebGL, or a file did not arrive: ready-made pictures take the place of the moving one */
let failed = false;
/* The moving picture cannot run on this device: the same stages are shown as ready-made pictures, one fading into the next.
   The short code after the note (gl, lost, draw, load) says why, so that a screenshot is enough to find the cause. */
const fail = (e) => {
  if (failed) return;
  failed = true; console.warn('facade3d', e);
  const why = /context lost/.test(e) ? 'lost' : /cannot draw/.test(e) ? 'draw' : /webgl|context/i.test(e) ? 'gl' : 'load';
  root.classList.remove('ready'); root.classList.add('still'); root.querySelector('canvas')?.remove();
  const FA = window.SITE.calc.facade, house = form.dataset.calc === 'house', set = house ? 'house' : 'facade', stage = root.querySelector('[data-f3-stage]');
  const box = root.querySelector('[data-f3-mats]'), step = root.querySelector('[data-f3-step]'), poster = root.querySelector('[data-f3-poster]');
  const fresh = (q) => { const old = root.querySelector(q), b = old?.cloneNode(true); if (b) old.replaceWith(b); return b; }; /* without the listeners of the moving picture */
  const again = fresh('[data-f3-replay]'), bare = fresh('[data-f3-bare]');
  const before = house
    ? [['house-1', L('الأساسات', 'Foundations')], ['house-2', L('الهيكل الخرساني', 'Concrete structure')], ['house-3', L('المباني بالطوب الأحمر', 'Red brick walls')]]
    : [['facade-1', L('على الطوب', 'Bare brick')], ['facade-2', L('محارة الواجهة', 'Plastering')]];
  let pick = house ? Math.max(0, FA.types.findIndex((t) => t.id === 'hashemi')) : Number(form.type.value) || 0, timer = 0, top = poster, turn = 0;
  const finish = () => { const t = FA.types[pick]; return [`${set}-${TONES[t.id] ? t.id : 'paint'}`, L('صورة توضيحية: ', 'Example picture: ') + t[EN ? 'name_en' : 'name']]; };
  const show = async ([name, label]) => {
    const mine = ++turn, img = poster.cloneNode();
    img.src = file(`${name}.webp`); img.classList.add('f3-in');
    await img.decode().catch(() => {});
    if (mine !== turn) return;
    top.after(img); step.textContent = label;
    const old = top; top = img;
    setTimeout(() => old.remove(), 900);
  };
  const play = (list) => { clearTimeout(timer); show(list[0]); if (list.length > 1) timer = setTimeout(() => play(list.slice(1)), 1700); };
  const press = (v) => bare?.setAttribute('aria-pressed', v);
  const mark = () => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', i === pick));
  const choose = (i) => { pick = i; press(false); mark(); play([finish()]); };
  box.innerHTML = '';
  FA.types.forEach((t, i) => {
    const b = document.createElement('button'), s = document.createElement('span'), im = document.createElement('img');
    im.alt = ''; im.width = im.height = 44; im.src = file(`${set}-${TONES[t.id] ? t.id : 'paint'}.webp`);
    b.type = 'button'; b.className = 'f3-mat'; s.textContent = t[EN ? 'name_en' : 'name']; b.append(im, s);
    b.addEventListener('click', () => { if (house) choose(i); else { form.type.value = i; form.type.dispatchEvent(new Event('change', { bubbles: true })); } });
    box.append(b);
  });
  if (!house) form.type.addEventListener('change', () => choose(Number(form.type.value)));
  again?.addEventListener('click', () => { press(false); play([...before, finish()]); });
  bare?.addEventListener('click', () => { const on = bare.getAttribute('aria-pressed') !== 'true'; press(on); play([on ? before[2] : finish()]); });
  root.querySelector('[data-f3-cap]').textContent = L(`متصفحك مش بيشغّل الرسم المتحرك، فبنعرض صور جاهزة مش بتتغيّر مع المقاسات (كود: ${why}). `, `Your browser cannot run the moving drawing, so these are ready-made pictures that do not follow your measurements (code: ${why}). `);
  mark();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  new IntersectionObserver((es, ob) => { if (es.some((x) => x.isIntersecting)) { ob.disconnect(); if (still) play([finish()]); else play([...before, finish()]); } }, { threshold: 0.25 }).observe(stage);
};
if (form && root && window.SITE) start(form, root, window.SITE.calc.facade, form.dataset.calc === 'house').catch(fail);
