// js/hd2d-saga.js - GRAFICA HD-2D per le zone delle saghe (motore comune js/saga-core.js), opzionale.
// Idea presa dal motore di «Cronache del Vento» (cronache/hd2d.js), riscritta per le mappe delle saghe:
//  - le tessere della saga si dipingono con il loro stesso disegno 2D su una tela grande quanto la mappa → pavimento 3D;
//  - le tessere solide senza pavimento sotto (muri, case, tribune) diventano blocchi: facciata in piedi, tetto sopra;
//  - le tessere solide con il pavimento sotto (alberi, lampioni, panchine, fontanelle) diventano sagome ritagliate in piedi;
//  - i personaggi sono sprite in piedi (billboard), con ombre vere del sole;
//  - luci: sole e cielo per ora del giorno, lampioni della saga → luci puntiformi; dopo: tilt-shift, bloom, filtri d'epoca.
// Si accende con Impostazioni › «Grafica saghe: HD-2D» (SET.hd2d) e solo nelle saghe con cfg.hd2d = true.
// Se WebGL manca o fallisce, ready() è false e il gioco disegna la grafica classica come sempre.
// Uso da game.js: HDS.frame({ id, w, h, map, hx, hy, info, paint, sprites }) poi HDS.proj(x, y, alto) → [sx, sy] su 320×200.
(function () {
  "use strict";
  if (window.__hd2dSaga) return;
  const SETK = "ali-di-rondine.impostazioni";
  let R = null, scene, cam, sun, hemi, rt, postScene, postCam, postMat, glc = null, failed = false, inited = false;
  let world = null; // { key, gc, gtex, pc, ptex, groundMesh, blocks, props, propCells }
  const pool = [], sprites = new Map();
  const TSZ = 16, CELLW = 16, CELLH = 32;
  let lastFrame = 0, frameN = 0, slowFrames = 0, scaleLow = false, lastSig = "";
  const V = { tx: 0, tz: 0 };

  const setOn = () => { try { return JSON.parse(localStorage.getItem(SETK) || "{}").hd2d !== false; } catch (e) { return true; } };
  function tex(c) { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  function init() {
    if (inited) return !failed; inited = true;
    try {
      if (!window.THREE) throw new Error("three assente");
      glc = document.createElement("canvas"); glc.id = "hd2dCv"; glc.setAttribute("aria-hidden", "true");
      glc.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:none;pointer-events:none;z-index:0;image-rendering:auto";
      R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, powerPreference: "high-performance", alpha: false });
      if (!R.getContext()) throw new Error("niente webgl");
      R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.outputColorSpace = THREE.LinearSRGBColorSpace;
      scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1.6, 0.5, 120);
      hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1); scene.add(hemi);
      sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
      const sc = sun.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 70; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
      scene.add(sun); scene.add(sun.target);
      for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffc070, 0, 6, 1); scene.add(l); pool.push(l); }
      rt = new THREE.WebGLRenderTarget(16, 16, { samples: 0, type: THREE.HalfFloatType }); rt.texture.minFilter = rt.texture.magFilter = THREE.LinearFilter;
      postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); postScene = new THREE.Scene();
      postMat = new THREE.ShaderMaterial({
        uniforms: { t: { value: rt.texture }, px: { value: new THREE.Vector2(1 / 640, 1 / 400) }, night: { value: 0 }, warm: { value: 0 }, filt: { value: 0 }, time: { value: 0 }, tilt: { value: 1 } },
        depthTest: false, depthWrite: false,
        vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: `uniform sampler2D t;uniform vec2 px;uniform float night,warm,filt,time,tilt;varying vec2 vUv;
          vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
          float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
          void main(){vec3 c=texture2D(t,vUv).rgb;float b=smoothstep(.18,.5,abs(vUv.y-.55))*2.6*tilt;vec3 acc=c;float w=1.;vec3 bl=vec3(0.);
            for(int i=0;i<10;i++){float a=float(i)*2.39996;float r=sqrt(float(i)+.5)/3.2;vec2 o=vec2(cos(a),sin(a))*r;acc+=texture2D(t,vUv+o*px*b*2.2).rgb;w+=1.;
              vec3 s2=texture2D(t,vUv+o*px*8.).rgb;bl+=max(s2-vec3(.7),vec3(0.));}
            c=mix(c,acc/w,clamp(b,0.,1.));c+=bl/10.*(night>.5?1.6:.7);
            c=aces(c*1.08);c=pow(c,vec3(1./2.2));
            c=mix(c,c*vec3(1.07,1.,.9),warm);
            float l=dot(c,vec3(.299,.587,.114));
            if(filt>.5&&filt<1.5){c=vec3(l)*vec3(1.02,1.,.94);c*=.97+.03*sin(time*21.);c+=(h(vUv*vec2(320.,200.)+floor(time*12.))-.5)*.06;}
            else if(filt>1.5&&filt<2.5){c=vec3(l)*vec3(1.1,.95,.72);}
            else if(filt>2.5){c=mix(vec3(l),c,1.15);c=mix(c,c*vec3(1.12,.98,.78),.6);}
            else c=mix(vec3(l),c,1.08);
            vec2 d=vUv-.5;c*=1.-dot(d,d)*(night>.5?.9:.5);gl_FragColor=vec4(c,1.);}`,
      });
      postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
      glc.addEventListener("webglcontextlost", (e) => { e.preventDefault(); failed = true; HDS.on = false; glc.style.display = "none"; }); // scheda grafica persa a metà partita: si torna alla Classica
      const loop = () => { if (glc && glc.style.display !== "none" && performance.now() - lastFrame > 160) glc.style.display = "none"; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      return true;
    } catch (e) { failed = true; try { console.warn("HD-2D non disponibile:", e && e.message); } catch (x) {} return false; }
  }

  // ---------------------------------------------------------------- costruzione del mondo di una zona
  function disposeWorld() {
    if (!world) return;
    [world.groundMesh, world.blocks, world.propMesh].forEach((m) => { if (m) { scene.remove(m); m.geometry.dispose(); } });
    [world.gtex, world.ptex].forEach((t) => t && t.dispose()); [world.gmat, world.bmat, world.pmat].forEach((m) => m && m.dispose());
    world = null;
  }
  // classifica le tessere: "f" pavimento, "b" blocco, "p" sagoma in piedi, "w" acqua (solida ma piatta)
  function classify(o) {
    const { w, h, map, info } = o, kind = [], solid = info.solid || "";
    for (let y = 0; y < h; y++) { kind.push([]); for (let x = 0; x < w; x++) {
      const ch = (map[y] && map[y][x]) || ",";
      if (!solid.includes(ch) || /[~w]/.test(ch)) { kind[y].push(/[~w]/.test(ch) ? "w" : "f"); continue; }
      kind[y].push(info.hasGround(ch, x, y) ? "p" : "b");
    } }
    return kind;
  }
  function build(o) {
    disposeWorld();
    const { w, h, info } = o, kind = classify(o);
    const gc = mk(w * TSZ, h * TSZ), props = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (kind[y][x] === "p") props.push([x, y]);
    const PC = Math.max(1, Math.min(32, props.length)), pc = mk(PC * CELLW, Math.max(1, Math.ceil(props.length / PC)) * CELLH);
    world = { key: o.key, w, h, kind, gc, pc, props, propCells: props.map((p, i) => [(i % PC) * CELLW, Math.floor(i / PC) * CELLH]), full: true };
    world.gtex = tex(gc); world.ptex = tex(pc);
    // pavimento: un piano grande quanto la mappa
    world.gmat = new THREE.MeshStandardMaterial({ map: world.gtex, roughness: 0.95, metalness: 0 });
    const gg = new THREE.PlaneGeometry(w, h); gg.rotateX(-Math.PI / 2); gg.translate(w / 2, 0, h / 2);
    world.groundMesh = new THREE.Mesh(gg, world.gmat); world.groundMesh.receiveShadow = true; scene.add(world.groundMesh);
    // blocchi: per ogni colonna, le corse verticali di tessere «b»
    const P = [], U = [], N = [], C = [], I = [];
    const uvx = (x) => x / w, uvy = (y) => 1 - y / h;
    const quad = (a, b, c, d, ua, ub, uc, ud, n, sh) => { const i0 = P.length / 3; [a, b, c, d].forEach((p) => P.push(p[0], p[1], p[2])); [ua, ub, uc, ud].forEach((u) => U.push(u[0], u[1])); for (let k = 0; k < 4; k++) { N.push(n[0], n[1], n[2]); C.push(sh, sh, sh); } I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); };
    for (let x = 0; x < w; x++) {
      let y = 0;
      while (y < h) {
        if (kind[y][x] !== "b") { y++; continue; }
        // la corsa si spezza dove cambia la casa (così due case una sotto l'altra restano due blocchi)
        const hid = info.houseId(x, y); let y1 = y; while (y1 + 1 < h && kind[y1 + 1][x] === "b" && info.houseId(x, y1 + 1) === hid) y1++;
        const n = y1 - y + 1; let f = Math.max(1, Math.min(n, info.facade(x, y1))); if (n === 1) f = 1;
        const H = f * 0.95, x0 = x, x1 = x + 1, zf = y1 + 1, zb = y;
        // facciata (sud): le f righe in basso, in piedi
        quad([x0, 0, zf], [x1, 0, zf], [x1, H, zf], [x0, H, zf], [uvx(x0), uvy(zf)], [uvx(x1), uvy(zf)], [uvx(x1), uvy(zf - f)], [uvx(x0), uvy(zf - f)], [0, 0, 1], 1);
        // tetto: le righe sopra la facciata, steso su tutta la profondità (se non ce ne sono, la riga più alta un po' più scura)
        const rTop = n - f > 0 ? zf - f : zb + 1;
        quad([x0, H, zf], [x1, H, zf], [x1, H, zb], [x0, H, zb], [uvx(x0), uvy(rTop)], [uvx(x1), uvy(rTop)], [uvx(x1), uvy(zb)], [uvx(x0), uvy(zb)], [0, 1, 0], n - f > 0 ? 1 : 0.72);
        // retro e fianchi, più scuri
        quad([x1, 0, zb], [x0, 0, zb], [x0, H, zb], [x1, H, zb], [uvx(x1), uvy(zb + 1)], [uvx(x0), uvy(zb + 1)], [uvx(x0), uvy(zb)], [uvx(x1), uvy(zb)], [0, 0, -1], 0.5);
        if (x === 0 || kind[y1][x - 1] !== "b") quad([x0, 0, zb], [x0, 0, zf], [x0, H, zf], [x0, H, zb], [uvx(x0), uvy(zb)], [uvx(x0 + 0.25), uvy(zb)], [uvx(x0 + 0.25), uvy(zf)], [uvx(x0), uvy(zf)], [-1, 0, 0], 0.62);
        if (x === w - 1 || kind[y1][x + 1] !== "b") quad([x1, 0, zf], [x1, 0, zb], [x1, H, zb], [x1, H, zf], [uvx(x1 - 0.25), uvy(zf)], [uvx(x1), uvy(zf)], [uvx(x1), uvy(zb)], [uvx(x1 - 0.25), uvy(zb)], [1, 0, 0], 0.62);
        y = y1 + 1;
      }
    }
    if (I.length) {
      const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); bg.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); bg.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); bg.setIndex(I);
      world.bmat = new THREE.MeshStandardMaterial({ map: world.gtex, vertexColors: true, roughness: 0.9, metalness: 0 });
      world.blocks = new THREE.Mesh(bg, world.bmat); world.blocks.castShadow = true; world.blocks.receiveShadow = true; scene.add(world.blocks);
    }
    // sagome in piedi: un rettangolo 1×2 per tessera, inclinato verso la camera
    if (props.length) {
      const PP = [], PU = [], PI = [], lean = 0.42, pcw = pc.width, pch = pc.height;
      props.forEach(([x, y], i) => {
        const [cx0, cy0] = world.propCells[i], zb = y + 0.78, hh = 2, dz = -Math.sin(lean) * hh, hy = Math.cos(lean) * hh * 1.08, i0 = PP.length / 3;
        PP.push(x, 0, zb, x + 1, 0, zb, x + 1, hy, zb + dz, x, hy, zb + dz);
        const u0 = cx0 / pcw, u1 = (cx0 + CELLW) / pcw, v0 = 1 - (cy0 + CELLH) / pch, v1 = 1 - cy0 / pch;
        PU.push(u0, v0, u1, v0, u1, v1, u0, v1); PI.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
      });
      const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(PP, 3)); pg.setAttribute("uv", new THREE.Float32BufferAttribute(PU, 2)); pg.setIndex(PI); pg.computeVertexNormals();
      world.pmat = new THREE.MeshStandardMaterial({ map: world.ptex, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, roughness: 0.9 });
      world.propMesh = new THREE.Mesh(pg, world.pmat); world.propMesh.castShadow = true; scene.add(world.propMesh);
    }
  }

  // ---------------------------------------------------------------- personaggi (sprite in piedi)
  const SPW = 40, SPH = 52;
  function sprite(key) {
    let s = sprites.get(key); if (s) return s;
    const c = mk(SPW, SPH), t = tex(c), m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
    const geo = new THREE.PlaneGeometry(SPW / TSZ, SPH / TSZ); geo.translate(0, SPH / TSZ / 2, 0);
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.rotation.x = -0.42; scene.add(mesh);
    if (key === "_me") { // Campione dietro una casa o un tetto: se ne vede la sagoma
      const gm = new THREE.MeshBasicMaterial({ map: t, color: 0x9fd8ff, alphaTest: 0.5, transparent: true, opacity: 0.55, depthFunc: THREE.GreaterDepth, depthWrite: false, side: THREE.DoubleSide });
      mesh.add(new THREE.Mesh(geo, gm));
    }
    s = { c, g: c.getContext("2d"), t, m, mesh, used: 0 }; sprites.set(key, s); return s;
  }

  // ---------------------------------------------------------------- luce per ora del giorno
  const TOD = {
    giorno: { bg: 0x9ec4ea, hemi: [0xfff4e0, 0x55604a, 1.05], sun: [0xfff0d0, 2.3], dir: [-6, 14, 9], night: 0, warm: 0.25 },
    alba: { bg: 0xe8b8c8, hemi: [0xffd8e0, 0x4a4060, 0.85], sun: [0xffb8a0, 1.6], dir: [-8, 11, 7], night: 0, warm: 0.4 },
    tramonto: { bg: 0xf0a070, hemi: [0xffd0a0, 0x503848, 0.8], sun: [0xff9a50, 1.9], dir: [8, 11, 7], night: 0, warm: 0.6 },
    notte: { bg: 0x0a0e24, hemi: [0x7080c8, 0x282838, 1.15], sun: [0xb0c0ff, 0.9], dir: [-6, 14, 8], night: 1, warm: 0 },
    interno: { bg: 0x120c08, hemi: [0xffe0b8, 0x3a3028, 1.1], sun: [0xffd8a0, 1.2], dir: [-3, 14, 6], night: 0.6, warm: 0.5 },
  };

  function resize() {
    const cv = document.getElementById("cv"); if (!cv) return;
    if (glc.parentNode !== cv.parentNode) { cv.parentNode.insertBefore(glc, cv); if (getComputedStyle(cv).position === "static") cv.style.position = "relative"; cv.style.zIndex = "1"; }
    glc.style.left = cv.offsetLeft + "px"; glc.style.top = cv.offsetTop + "px"; glc.style.width = cv.offsetWidth + "px"; glc.style.height = cv.offsetHeight + "px";
    const dpr = Math.min(window.devicePixelRatio || 1, scaleLow ? 1 : 1.5);
    let w = Math.round(cv.offsetWidth * dpr) || 640, h = Math.round(w / 1.6); if (w > 1280) { w = 1280; h = 800; } if (w < 320) { w = 320; h = 200; }
    if (rw !== w || rh !== h) { rw = w; rh = h; R.setSize(w, h, false); rt.setSize(w, h); postMat.uniforms.px.value.set(1 / w, 1 / h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  }
  let rw = 0, rh = 0;

  // ---------------------------------------------------------------- un fotogramma
  function frame(o) {
    if (!init()) return false;
    const t0 = performance.now(); frameN++;
    resize();
    const sig = o.id + "|" + o.info.era + "|" + o.w + "x" + o.h + "|" + o.map.map((r) => r.join ? r.join("") : r).join("");
    if (!world || sig !== lastSig) { lastSig = sig; build(Object.assign({ key: sig }, o)); }
    // camera: segue il Campione, ferma ai bordi come nel 2D
    const hx = o.hx / TSZ, hz = o.hy / TSZ, viewW = 19;
    const tx = o.w <= viewW ? o.w / 2 : Math.max(viewW / 2, Math.min(o.w - viewW / 2, hx)), tz = o.h <= 17 ? (10.4 + o.h - 6.4) / 2 : Math.max(10.4, Math.min(o.h - 6.4, hz)); // campo visivo: ~10.7 caselle sopra il Campione, ~6.6 sotto
    if (!V.init || o.id !== V.id) { V.tx = tx; V.tz = tz; V.init = true; V.id = o.id; } const ck = 1 - Math.exp(-13 * Math.min(0.1, Math.max(0, (t0 - lastFrame) / 1000))); V.tx += (tx - V.tx) * ck; V.tz += (tz - V.tz) * ck; // stessa corsa a 30, 60 o 120 fps
   
    const dist = 23, ang = 0.86; cam.position.set(V.tx, Math.sin(ang) * dist, V.tz + Math.cos(ang) * dist); cam.lookAt(V.tx, 0, V.tz); cam.updateMatrixWorld();
    // ridipinge le tessere visibili (animate: acqua, erba, neon) una volta ogni due fotogrammi
    if (world.full || frameN % 2 === 0) {
      const x0 = world.full ? 0 : Math.max(0, Math.floor(V.tx - 13)), x1 = world.full ? o.w - 1 : Math.min(o.w - 1, Math.ceil(V.tx + 13)), y0 = world.full ? 0 : Math.max(0, Math.floor(V.tz - 11)), y1 = world.full ? o.h - 1 : Math.min(o.h - 1, Math.ceil(V.tz + 6));
      const lights = o.paint(world.gc.getContext("2d"), world.pc.getContext("2d"), x0, y0, x1, y1, world) || [];
      world.full = false; world.gtex.needsUpdate = true; world.ptex.needsUpdate = true; world.lights = lights;
    }
    // ora del giorno ed epoca
    const tod = TOD[o.info.interior ? "interno" : o.info.time] || TOD.giorno;
    scene.background = new THREE.Color(tod.bg); scene.fog = new THREE.Fog(tod.bg, 26, 48);
    hemi.color.setHex(tod.hemi[0]); hemi.groundColor.setHex(tod.hemi[1]); hemi.intensity = tod.hemi[2];
    sun.color.setHex(tod.sun[0]); sun.intensity = tod.sun[1];
    sun.position.set(V.tx + tod.dir[0], tod.dir[1], V.tz + tod.dir[2]); sun.target.position.set(V.tx, 0, V.tz); sun.target.updateMatrixWorld();
    // lampioni e luci della saga → luci puntiformi, le più vicine al centro
    const L = (world.lights || []).map(([x, y, r, rgb, a]) => ({ x: x / TSZ, z: y / TSZ, r: (r || 30) / TSZ, rgb, a, d: Math.hypot(x / TSZ - V.tx, y / TSZ - V.tz) })).sort((a, b) => a.d - b.d);
    pool.forEach((l, i) => { const s = L[i]; if (!s || s.d > 16) { l.intensity = 0; return; } const c = String(s.rgb || "255,200,120").split(",").map((v) => +v / 255); l.color.setRGB(c[0], c[1], c[2]); l.position.set(s.x, 1.3, s.z); l.distance = Math.max(3, s.r * 1.6); l.intensity = (tod.night > 0.5 ? 9 : tod.night > 0 ? 6 : 2) * Math.min(1, (s.a || 0.3) * 2.2); });
    // personaggi
    sprites.forEach((s) => (s.used = 0));
    (o.sprites || []).forEach((p) => {
      const s = sprite(p.key); s.used = 1; s.g.clearRect(0, 0, SPW, SPH); try { p.draw(s.g, SPW / 2, SPH - 5); } catch (e) {} s.t.needsUpdate = true;
      s.mesh.position.set(p.x / TSZ, 0, p.y / TSZ + 0.05); s.mesh.visible = true;
    });
    sprites.forEach((s, k) => { if (!s.used) { s.mesh.visible = false; if (sprites.size > 40) { scene.remove(s.mesh); s.mesh.geometry.dispose(); s.m.dispose(); s.t.dispose(); sprites.delete(k); } } });
    // render + post
    const filt = { bn: 1, seppia: 2, anni70: 3 }[o.info.filter] || 0;
    postMat.uniforms.night.value = tod.night; postMat.uniforms.warm.value = filt ? 0 : tod.warm; postMat.uniforms.filt.value = filt; postMat.uniforms.time.value = t0 / 1000;
    R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); R.render(postScene, postCam);
    glc.style.display = ""; lastFrame = performance.now();
    // telefono lento: risoluzione più bassa e ombre più piccole
    const ms = performance.now() - t0; if (ms > 22) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 40 && !scaleLow) { scaleLow = true; sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } rw = 0; }
    HDS.ms = HDS.ms ? HDS.ms * 0.95 + ms * 0.05 : ms;
    return true;
  }

  const vtmp = { v: null };
  function proj(x, y, up) { // pixel della mappa (+ altezza in pixel) → punto sullo schermo 320×200
    if (!cam) return [x, y]; const v = vtmp.v || (vtmp.v = new THREE.Vector3());
    v.set(x / TSZ, (up || 0) / TSZ, y / TSZ).project(cam); return [(v.x + 1) * 160, (1 - v.y) * 100];
  }
  function ready() { return init(); } // l'opzione (SET.hd2d) la controlla game.js
  const HDS = (window.__hd2dSaga = { frame, proj, ready, setOn, on: false, get failed() { return failed; }, ms: 0, _dbg: { get world() { return world; }, get shown() { let k = 0; sprites.forEach((x) => { if (x.mesh.visible) k++; }); return k; } } });
})();
