// tests/hd2d-altre.cjs - HD-2D in tutte le saghe con cfg.hd2d: ogni zona si apre in 3D senza errori; guardie con lo stesso id = una sagoma ciascuna
// Uso: node tests/hd2d-altre.cjs [parte] [parti]   (senza argomenti: tutte)
const L = require("./lib.cjs"), fs = require("fs"), path = require("path");
const JS = path.join(__dirname, "..", "js"), part = +(process.argv[2] || 0), parts = +(process.argv[3] || 1);
const mods = fs.readdirSync(JS).filter((f) => f.endsWith(".js")).map((f) => [f, fs.readFileSync(path.join(JS, f), "utf8")])
  .filter(([, t]) => /hd2d: true/.test(t) && t.includes("__sagaCore.create({")).map(([f, t]) => "__" + (t.match(/if \(window\.__(\w+)/) || [0, f.slice(0, -3)])[1]).filter((_, i) => i % parts === part);
(async () => {
  const { browser, page, errors } = await L.setup({ w: 390 }); let n = 0;
  for (const m of mods) {
    const e0 = errors.length;
    await page.goto(L.BASE + "/index.html?debug", { waitUntil: "domcontentloaded" });
    await page.waitForFunction((m) => window.__borgoApi && window.__ali && window.__tr && window[m] && window[m]._dbg && Object.keys(window[m]._dbg.ZONES).length, m, { timeout: 20000 }); await page.waitForTimeout(300);
    const zs = await page.evaluate((m) => { const D = window[m]._dbg; window[m].open(); const M = D.mem(); M.intro = M.intro || {}; M.diffSet = true; Object.keys(D.ZONES).forEach((z) => (M.intro[z] = 1)); window.__ali.SET.hd2d = true; return Object.keys(D.ZONES); }, m);
    for (const z of zs) {
      await page.evaluate(([m, z]) => { const D = window[m]._dbg; D.go(z, ...D.ZONES[z].spec.start); }, [m, z]); await page.waitForTimeout(320); n++;
      const r = await page.evaluate(() => { const c = document.getElementById("hd2dCv"), W = window.__hd2dSaga._dbg.world; return { on: !!c && c.style.display !== "none", world: !!W, zone: window.__borgoApi.trZone() }; });
      if (!r.on || !r.world || r.zone !== z) errors.push(m + " · " + z + " non in HD-2D: " + JSON.stringify(r));
    }
    if (m === "__vuota") {
      const g = await page.evaluate(() => { window.__vuota._dbg.go("vs_cortile", ...window.__vuota._dbg.ZONES.vs_cortile.spec.start); return new Promise((ok) => setTimeout(() => ok([(window.__tr.TW.z.npcs || []).length, window.__hd2dSaga._dbg.shown]), 600)); });
      if (g[0] < 2 || g[1] !== g[0] + 1) errors.push("sagome mancanti nel cortile (personaggi, visibili): " + g);
    }
    if (errors.length > e0) console.log(m, errors.slice(e0));
  }
  L.check(`HD-2D, ${mods.length} saghe, ${n} zone`, errors.filter((e) => !/GPU stall|ReadPixels|GL Driver/.test(e)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
