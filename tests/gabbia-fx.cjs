// tests/gabbia-fx.cjs - Gabbia 3D: effetti d'impatto (scossa, fermo immagine, deformazioni), gol visibile in rete, camera uguale a ogni fps
const L = require("./lib.cjs");
(async () => {
  const { browser, page, errors } = await L.setup({ w: 390, h: 800 });
  const start = () => page.evaluate(() => {
    const P = window.__gabbia3d; P.close(); P.save(Object.assign(P.load(), { fmt: 3, cam: "tribuna" }));
    P.startMatch({ mode: "quick", opp: P.OPP_TIERS[0], arenaId: "darsena" });
    const G = P.state(); cancelAnimationFrame(G.raf); G.raf = 0; clearTimeout(G.swTimer);
    window.goal = (side) => { const s = side === "m" ? 1 : -1; G.goalFreeze = 0; G.all.forEach((p) => { p.speed = 0; if (p.isGk) p.z = 2; }); G.ball.owner = null; Object.assign(G.ball, { x: s * 10.6, y: 0.5, z: -1, vx: s * 18, vy: 0, vz: 0 }); P.advance(1 / 60); };
  });
  const no = (m, x) => errors.push(m + ": " + JSON.stringify(x));

  await page.evaluate(() => window.__gabbia3d.setFx(2)); await start();
  const a = await page.evaluate(() => {
    const P = window.__gabbia3d, G = P.state(), o = {}; window.goal("m");
    o.score = G.score[0]; o.inNet = G.ball.x > 10.6; o.stop = G.fx.stop; o.trauma = G.fx.trauma;
    const t0 = G.timeLeft; P.doShootOrTackle(); P.doPassOrSwitch(); o.locked = G.ball.owner === null;
    let n = 0; while (G.fx.stop > 0 && n < 60) { P.advance(1 / 60); n++; } o.stopFrames = n;
    while (G.fx.trauma > 0 && n < 200) { P.advance(1 / 60); n++; } o.traumaFrames = n;
    o.netX = G.ball.x; while (G.goalSide && n < 400) { P.advance(1 / 60); n++; }
    o.frames = n; o.kick = !!G.ball.owner && G.ball.owner.side === "o" && Math.abs(G.ball.x) < 2; o.time = t0 - G.timeLeft;
    for (let i = 0; i < 90; i++) P.advance(1 / 60);
    o.fov = G.camera.fov; o.scale = G.all.every((p) => p.popT > 0 || p.mesh.bodyRoot.scale.y === 1);
    return o;
  });
  if (a.score !== 1 || !a.inNet || !a.locked || a.stop <= 0.05 || a.stopFrames > 9 || a.traumaFrames > 60 || a.netX < 11 || !a.kick || a.frames > 110 || a.time > 0.05 || a.fov !== 52 || !a.scale) no("gol con effetti pieni", a);

  // gol decisivo: prima si vede la rete, poi il riepilogo
  const e = await page.evaluate(() => {
    const P = window.__gabbia3d, G = P.state(); G.score = [2, 0]; window.goal("m"); const early = G.over; let n = 0;
    while (!G.over && n < 300) { P.advance(1 / 60); n++; } return { early, n, over: G.over, my: G.score[0] };
  });
  if (e.early || !e.over || e.n < 60 || e.my !== 3) no("gol decisivo", e);

  // camera: stesso avvicinamento a 30 e 144 fps
  await start();
  const c = await page.evaluate(() => {
    const P = window.__gabbia3d, G = P.state(), r = {};
    [30, 144].forEach((f) => { const set = (x) => { G.goalFreeze = 9; G.ball.owner = null; Object.assign(G.ball, { x, vx: 0, vz: 0, z: 0 }); }; set(-8); G.camSnap = true; P.advance(1 / f); const x0 = G.camera.position.x; for (let i = 0; i < f * 0.5; i++) { set(8); P.advance(1 / f); } r[f] = (G.camera.position.x - x0) / 8; });
    return r;
  });
  if (Math.abs(c[30] - c[144]) > 0.03) no("camera dipende dagli fps", c);

  // ridotti: niente fermo immagine né zoom; spenti: nemmeno la scossa. Il gol si legge comunque
  for (const lvl of [1, 0]) {
    await page.evaluate((l) => window.__gabbia3d.setFx(l), lvl); await start();
    const r = await page.evaluate(() => { const G = window.__gabbia3d.state(); window.goal("o"); return { s: G.score[1], stop: G.fx.stop, fov: G.fx.fov, tr: G.fx.trauma, x: G.ball.x }; });
    if (r.s !== 1 || r.stop || r.fov || (lvl ? !r.tr : r.tr) || r.x > -10.6) no("livello " + lvl, r);
  }
  const lobby = await page.evaluate(() => { window.__gabbia3d.open(() => {}); const b = document.querySelector('.g3dOv [data-fx="2"]'); b.click(); return { n: document.querySelectorAll(".g3dOv [data-fx]").length, v: window.__gabbia3d.fx(), over: document.documentElement.scrollWidth - innerWidth }; });
  if (lobby.n !== 3 || lobby.v !== 2 || lobby.over > 1) no("scelta nel menu", lobby);
  await browser.close();
  L.check("Gabbia 3D, effetti d'impatto", errors);
})().catch((e) => { console.error(e); process.exit(1); });
