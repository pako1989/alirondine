// tests/calcio11-bot.cjs [partite] - Playtest automatico del Calcio a 11 3D: quattro bot (attacca, passa, fermo, a caso) giocano partite intere
// a passi fissi e senza disegno. Errore se la palla resta bloccata, un portiere non rinvia, qualcuno resta fermo, la palla esce dal campo o il punteggio è assurdo.
const L = require("./lib.cjs");
(async () => {
  const { browser, page, errors } = await L.setup({ w: 390, h: 800 });
  const N = +process.argv[2] || 12;
  const out = await page.evaluate((N) => {
    const C = window.__calcio11_3d, res = [], real = Math.random; let seed = 20261223;
    Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // partite ripetibili
    for (let g = 0; g < N; g++) {
      const st = ["attacca", "passa", "fermo", "caso"][g % 4], opp = ["gabbiani", "faro", "ciabatta"][g % 3];
      C.startMatch({ teamA: "rondine", teamB: opp, duration: 180, formationA: ["4-3-3", "4-4-2", "3-5-2"][g % 3], cam: "broadcast" });
      const S = C.state(), b = S.ball, o = { st, opp, palla: 0, portiere: 0, fermo: 0, fuori: 0 }; cancelAnimationFrame(S.animId);
      let tk = 0, rx = 0, rz = 0, still = 0, gk = 0, px = 0, pz = 0, n = 0;
      const all = S.teamA.concat(S.teamB).map((p) => ({ p, x: p.x, z: p.z, t: 0 }));
      S.bot = () => {
        tk++; const me = S.teamA[S.active], I = S.input, has = b.holder === me; I.x = 0; I.z = 0;
        if (st === "fermo") return;
        if (st === "caso") {
          if (tk % 25 === 0) { rx = Math.random() * 2 - 1; rz = Math.random() * 2 - 1; const r = Math.random(); if (r < 0.2) S.act.pass(); else if (r < 0.3) S.act.filt(); else if (r < 0.4 && has) S.act.shoot(Math.random()); else if (r < 0.6) S.act.tack(); else if (r < 0.65) S.act.switch(); }
          I.x = rx; I.z = rz; return;
        }
        if (has) {
          const dx = 52.5 - me.x, l = Math.hypot(dx, me.z) || 1, near = S.teamB.some((q) => Math.hypot(q.x - me.x, q.z - me.z) < 4);
          if (dx < 24 && Math.abs(me.z) < 18) { I.z = Math.random() < 0.5 ? 1 : -1; S.act.shoot(0.6 + Math.random() * 0.4); return; }
          I.x = dx / l; I.z = -me.z / l; if (st === "passa" ? near || tk % 50 === 0 : near && tk % 30 === 0) S.act.pass(); return;
        }
        const l = Math.hypot(b.x - me.x, b.z - me.z) || 1; I.x = (b.x - me.x) / l; I.z = (b.z - me.z) / l;
        if (l < 4 && tk % 40 === 0 && b.holder && b.holder.team === "B") S.act.tack();
      };
      while (n < 60 * 330) {
        S.step(1 / 60); n++; if (C.state() !== S) break;
        if (S.goalT > 0) { still = 0; gk = 0; continue; }
        still = Math.hypot(b.x - px, b.z - pz) < 0.01 ? still + 1 : 0; px = b.x; pz = b.z; o.palla = Math.max(o.palla, still / 60);
        gk = b.holder && b.holder.idx === 0 ? gk + 1 : 0; o.portiere = Math.max(o.portiere, gk / 60);
        if (![b.x, b.y, b.z].every(isFinite) || Math.abs(b.x) > 52.6 || Math.abs(b.z) > 34.1 || b.y > 25) o.fuori++;
        all.forEach((s) => { if (Math.hypot(s.p.x - s.x, s.p.z - s.z) > 0.4) { s.x = s.p.x; s.z = s.p.z; s.t = 0; } else if (s.p.idx && !(s.p.team === "A" && s.p.idx === S.active)) { s.t++; o.fermo = Math.max(o.fermo, s.t / 60); } else s.t = 0; });
      }
      o.finita = C.state() !== S; o.gol = S.score; o.tiri = [S.shots.A, S.shots.B]; res.push(o);
    }
    Math.random = real; C.close(); return res;
  }, N);
  out.forEach((o) => {
    const t = `${o.st} vs ${o.opp} · gol ${o.gol.join("-")} · tiri ${o.tiri.join("-")} · palla ferma ${o.palla.toFixed(1)}s · portiere ${o.portiere.toFixed(1)}s · uomo fermo ${o.fermo.toFixed(1)}s`; console.log("  " + t);
    if (!o.finita) errors.push("partita mai finita: " + t); if (o.palla > 4.5) errors.push("palla bloccata: " + t); if (o.portiere > 4.2) errors.push("portiere che non rinvia: " + t);
    if (o.fermo > 25) errors.push("giocatore fermo: " + t); if (o.fuori) errors.push("palla fuori " + o.fuori + " passi: " + t); if (Math.max(...o.gol) > 18) errors.push("punteggio assurdo: " + t);
  });
  if (!out.some((o) => o.gol[0]) || !out.some((o) => o.gol[1])) errors.push("una delle due squadre non segna mai");

  // Coppa: vittoria = turno dopo, pareggio = si rigioca, terza vittoria = coppa in bacheca
  const cup = await page.evaluate(() => {
    const C = window.__calcio11_3d, r = C.load(); r.cupRun = null; C.save(r); const c0 = r.cups, log = []; C.open(); document.querySelector("#c11StartCup").click();
    [1, 0, 1, 1].forEach((w, i) => { const S = C.state(); cancelAnimationFrame(S.animId); if (w) { S.ball.holder = null; Object.assign(S.ball, { x: 52.4, y: 0.5, z: 0, vx: 1, vy: 0, vz: 0 }); S.teamB[0].z = 9; S.step(1 / 60); while (S.goalT > 0) S.step(1 / 60); } S.time = 0; S.step(1 / 60); const q = C.load(); log.push([q.cupRun ? q.cupRun.round : null, q.cups - c0]); if (i < 3) document.querySelector("#c11Rematch").click(); });
    C.close(); return JSON.stringify(log);
  });
  if (cup !== "[[1,0],[1,0],[2,0],[null,1]]") errors.push("Coppa: " + cup);
  L.check("Calcio a 11 3D · playtest automatico (" + N + " partite)", errors.filter((e) => !/GPU stall|ReadPixels|GL Driver/.test(e)));
  await browser.close();
})();
