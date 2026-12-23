// tests/calcio11-fx.cjs - Calcio a 11 3D: effetti d'impatto (scossa, fermo immagine, scintille, zoom), gol visibile in rete, stessa velocità a ogni fps, rivincita pulita
const L = require("./lib.cjs");
(async () => {
  const { browser, page, errors } = await L.setup({ w: 390, h: 800 });
  const no = (m, x) => errors.push(m + ": " + JSON.stringify(x));
  const start = (lvl) => page.evaluate((lvl) => {
    const C = window.__calcio11_3d; C.setFx(lvl); C.startMatch({ teamA: "rondine", teamB: "gabbiani", duration: 90, cam: "broadcast" });
    const S = C.state(); cancelAnimationFrame(S.animId);
    window.goal = (side) => { const s = side === "A" ? 1 : -1; S.ball.holder = null; S.teamA.concat(S.teamB).forEach((p) => { if (p.idx === 0) p.z = 9; }); Object.assign(S.ball, { x: s * 51.5, y: 0.8, z: -1, vx: s * 1.5, vy: 0, vz: 0 }); S.advance(1 / 60); };
  }, lvl);
  // di partenza: pieni
  if ((await page.evaluate(() => window.__calcio11_3d.fx())) !== 2) no("effetti non pieni di partenza", 0);

  await start(2);
  const a = await page.evaluate(() => {
    const S = window.__calcio11_3d.state(), o = {}; window.goal("A");
    o.score = S.score; o.inNet = S.ball.x > 52.5; o.stop = S.fx.stop; o.trauma = S.fx.trauma; o.sparks = S.sparks.filter((s) => s.m.visible).length;
    const t0 = S.time; S.act.tack(); S.act.pass(); o.locked = S.ball.holder === null;
    let n = 0; while (S.fx.stop > 0 && n < 60) { S.advance(1 / 60); n++; } o.stopFrames = n;
    while (S.fx.trauma > 0 && n < 200) { S.advance(1 / 60); n++; } o.netX = S.ball.x;
    while (S.goalT > 0 && n < 400) { S.advance(1 / 60); n++; } o.frames = n; o.kick = S.ball.holder === S.teamB[9]; o.time = t0 - S.time;
    for (let i = 0; i < 60; i++) S.advance(1 / 60);
    o.fov = S.camera.fov; o.sparksEnd = S.sparks.filter((s) => s.m.visible).length; return o;
  });
  if (a.score[0] !== 1 || !a.inNet || !a.locked || a.stop < 0.05 || a.trauma < 0.5 || a.sparks < 20 || a.stopFrames > 9 || a.netX < 53 || a.netX > 55 || a.frames < 80 || a.frames > 120 || !a.kick || a.time > 0.05) no("gol con effetti pieni", a);

  // tiro, contrasto: urto; tornano a zero da soli
  const u = await page.evaluate(() => {
    const S = window.__calcio11_3d.state(), o = {}; const calm = () => { for (let i = 0; i < 90; i++) { S.reset("A"); S.advance(1 / 60); } };
    calm(); o.zero = [S.fx.trauma, S.fx.stop, S.camera.fov]; S.act.shoot(1); o.tiro = [S.fx.trauma, S.fx.stop]; calm();
    const p = S.teamA[S.active], q = S.teamB[5]; q.x = p.x + 2; q.z = p.z; S.ball.holder = q; S.act.tack(); o.contrasto = [S.fx.trauma, S.fx.stop, S.ball.holder === p]; calm(); o.fine = [S.fx.trauma, S.fx.stop, S.camera.fov]; return o;
  });
  if (!(u.tiro[0] > 0.3 && u.tiro[1] > 0 && u.contrasto[0] > 0.3 && u.contrasto[2]) || [u.zero, u.fine].some((v) => v[0] || v[1] || v[2] !== 48)) no("tiro e contrasto", u);

  // parata sulla linea: tiro forte addosso al portiere, da vicino = mai gol
  const p = await page.evaluate(() => { const S = window.__calcio11_3d.state(); let gol = 0; for (let i = 0; i < 40; i++) { S.reset("A"); const g = S.teamA[0], s0 = S.score[1]; S.teamA.concat(S.teamB).forEach((q) => { if (q !== g) q.z = 30; }); g.z = 0; S.ball.holder = null; S.ball.lastKick = "B"; S.ball.kickT = 0; Object.assign(S.ball, { x: -48.2 - i * 0.05, y: 0.8, z: 0.3, vx: -2.4, vy: 0, vz: 0 }); for (let k = 0; k < 3; k++) S.step(1 / 60); if (S.score[1] > s0) { gol++; while (S.goalT > 0) S.step(1 / 60); } } return gol; });
  if (p) no("parate contate come gol", p);

  // ridotti = solo scossa; spenti = niente, ma il gol resta visibile
  for (const lvl of [1, 0]) {
    await start(lvl);
    const r = await page.evaluate(() => { const S = window.__calcio11_3d.state(); window.goal("B"); const o = { t: S.fx.trauma, stop: S.fx.stop, fov: S.fx.fov, g: S.goalT > 1, sc: S.score }; let n = 0; while (S.goalT > 0 && n < 300) { S.advance(1 / 60); n++; } o.n = n; o.kick = S.ball.holder === S.teamA[9]; return o; });
    if (r.stop || r.fov || !r.g || !r.kick || r.sc[1] !== 1 || (lvl ? !r.t : r.t)) no("effetti livello " + lvl, r);
  }

  // stessa strada percorsa in un secondo a 30, 60, 90 e 144 fps
  const v = await page.evaluate(() => {
    const S = window.__calcio11_3d.state(), r = {};
    [30, 60, 90, 144].forEach((f) => { S.reset("A"); S.bot = () => { S.input.x = 0; S.input.z = 1; }; const p = S.teamA[9], t0 = S.time; S.ball.noStealT = 9; S.teamB.forEach((q) => { q.stunT = 9; }); for (let i = 0; i < f; i++) S.advance(1 / f); r[f] = [+p.z.toFixed(2), +(t0 - S.time).toFixed(3)]; S.bot = null; }); return r;
  });
  const z = Object.values(v).map((x) => x[0]), t = Object.values(v).map((x) => x[1]);
  if (Math.max(...z) - Math.min(...z) > 0.8 || t.some((x) => Math.abs(x - 1) > 0.05) || z[0] < 5) no("velocità diversa tra fps", v);

  // fine partita e rivincite: una sola partita viva, niente tasti della partita vecchia
  const f = await page.evaluate(() => {
    const C = window.__calcio11_3d, before = C.load().played; for (let k = 0; k < 4; k++) { const S = C.state(); S.time = 0.01; for (let i = 0; i < 5 && C.state(); i++) S.advance(1 / 60); if (C.state()) return "partita ancora viva"; document.querySelector("#c11Rematch").click(); cancelAnimationFrame(C.state().animId); }
    const n = C.load().played - before; C.close(); return n === 4 && !C.state() ? "ok" : "partite contate " + n;
  });
  if (f !== "ok") no("rivincita", f);
  L.check("Calcio a 11 3D · effetti d'impatto", errors.filter((e) => !/GPU stall|ReadPixels|GL Driver/.test(e)));
  await browser.close();
})();
