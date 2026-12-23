// tests/hd2d-saga.cjs - grafica HD-2D opzionale delle saghe (js/hd2d-saga.js) su «Rondine 1938-2038»:
// spenta = grafica classica identica (nessuna tela 3D), accesa = plastico 3D con blocchi, sagome, sprite; nelle tre epoche e in un interno
const L = require("./lib.cjs");
(async () => {
  const { browser, page, errors } = await L.setup({ w: 390, mod: "__tempo", key: "ali-di-rondine.tempo" });
  await page.evaluate(() => window.__tempo.open()); await page.evaluate(() => window.T_.click("Inizia la storia")); await L.advance(page);
  await page.waitForTimeout(500);
  const gl = () => page.evaluate(() => { const c = document.getElementById("hd2dCv"); return c ? c.style.display !== "none" : false; });
  // di partenza accesa; chi l'aveva spenta la ritrova spenta (tests/hd2d-default.cjs)
  if (!(await page.evaluate(() => window.__ali.SET.hd2d === true))) errors.push("HD-2D non accesa di partenza");
  await page.evaluate(() => { window.__ali.SET.hd2d = false; }); await page.waitForTimeout(600);
  if (await gl()) errors.push("tela HD-2D visibile con l'opzione spenta");
  await page.evaluate(() => { window.__ali.SET.hd2d = true; }); await page.waitForTimeout(900);
  if (!(await gl())) errors.push("tela HD-2D non visibile con l'opzione accesa");
  const w = await page.evaluate(() => { const W = window.__hd2dSaga._dbg.world; return W ? { props: W.props.length, blocks: !!W.blocks, lights: (W.lights || []).length } : null; });
  if (!w || !w.blocks || w.props < 10) errors.push("mondo HD-2D incompleto: " + JSON.stringify(w));
  // si cammina come sempre (stesse collisioni) e il «!» si proietta sullo schermo
  const p0 = await page.evaluate(() => window.__borgoApi.trPos()); await page.evaluate(() => { window.__ali.BW.keys.right = true; }); await page.waitForTimeout(500); await page.evaluate(() => { window.__ali.BW.keys.right = false; });
  const p1 = await page.evaluate(() => window.__borgoApi.trPos()); if (p1[0] <= p0[0]) errors.push("in HD-2D il Campione non cammina");
  const pr = await page.evaluate(() => window.__hd2dSaga.proj(window.__tr.TW.x, window.__tr.TW.y, 0)); if (!(pr[0] > 40 && pr[0] < 280 && pr[1] > 20 && pr[1] < 190)) errors.push("proiezione del Campione fuori schermo: " + pr);
  await L.shot(page, "hd2d_piazzale_2038");
  for (const [z, ep] of [["rt_piazzale", 1938], ["rt_campo", 1978], ["rt_officina", 0]]) {
    await page.evaluate(([z, ep]) => { const K = window.__tempo._dbg.K; if (ep) K.viaggia(ep); K.go(z); }, [z, ep]); await page.waitForTimeout(300); try { await L.advance(page); } catch (e) {}
    await page.waitForTimeout(700); if ((await L.zone(page)) !== z) errors.push("zona non raggiunta: " + z);
    if (!(await gl())) errors.push("HD-2D spento in " + z);
    await L.shot(page, "hd2d_" + z + "_" + (ep || "int"));
  }
  // spenta di nuovo: la tela 3D sparisce e torna la classica
  await page.evaluate(() => { window.__ali.SET.hd2d = false; }); await page.waitForTimeout(600);
  if (await gl()) errors.push("tela HD-2D ancora visibile dopo averla spenta");
  // il cut-in e la voce in Impostazioni
  const lab = await page.evaluate(() => typeof window.__hd2dSaga.frame === "function");
  if (!lab) errors.push("modulo HD-2D assente");
  L.check("HD-2D saghe (Rondine 1938-2038)", errors.filter((e) => !/GPU stall|ReadPixels|GL Driver/.test(e)));
  await browser.close();
})();
