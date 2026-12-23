// tests/hd2d-default.cjs - HD-2D accesa di partenza: chi l'aveva spenta (o accesa) la tiene, altre impostazioni salvate non contano come scelta;
// se la scheda grafica si perde a metà partita si torna alla Classica
const L = require("./lib.cjs");
(async () => {
  const all = [], K = "ali-di-rondine.impostazioni";
  for (const [nome, salvato, atteso] of [["nuovo", null, true], ["mai scelto", { v: 1, speed: "normale" }, true], ["spenta a mano", { v: 1, hd2d: false }, false], ["accesa a mano", { v: 1, hd2d: true }, true]]) {
    const { browser, page, errors } = await L.setup({ w: 390, mod: "__tempo", key: "ali-di-rondine.tempo", extra: salvato ? { [K]: salvato } : {} });
    const gl = () => page.evaluate(() => { const c = document.getElementById("hd2dCv"); return !!c && c.style.display !== "none"; });
    await page.evaluate(() => window.__tempo.open()); await page.evaluate(() => window.T_.click("Inizia la storia")); await L.advance(page); await page.waitForTimeout(900);
    if ((await gl()) !== atteso) errors.push(nome + ": HD-2D " + (atteso ? "spenta" : "accesa"));
    if (nome === "nuovo") {
      await page.evaluate(() => document.getElementById("hd2dCv").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()); await page.waitForTimeout(700);
      if (await gl()) errors.push("scheda grafica persa: tela 3D ancora visibile");
      if (!(await page.evaluate(() => window.__hd2dSaga.failed))) errors.push("scheda grafica persa: niente ritorno alla Classica");
    }
    all.push(...errors.filter((e) => !/GPU stall|ReadPixels|GL Driver|Context Lost/i.test(e))); await browser.close();
  }
  L.check("HD-2D accesa di partenza", all);
})();
