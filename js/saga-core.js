// js/saga-core.js - MOTORE SAGA COMUNE
// Nasce dai motori delle ultime saghe (Libro dei Finali, Doppio Turno, Cristalli del Campo, Il Muro): stessa ossatura
// (salvataggio proprio, capitoli, zone camminabili sul motore TRZ di game.js, dialoghi, diario, finali, menu, uscita),
// ma ogni pezzo si può sostituire o allargare. Non limita la saga: tutto ciò che non serve si ignora, tutto ciò che serve
// di nuovo si aggiunge con un gancio (tessere, atmosfere, oggetti, meccaniche di zona, diario, menu, partite).
//
//   const E = window.__sagaCore.create({
//     id: "vento", key: "ali-di-rondine.vento", title: "La Valle del Vento Gentile", icon: "🍃", bg: "ve_valle", chapters: 3,
//     stats: { fiducia: [-9, 9, 0] },            // numeri propri della saga (salvati e controllati)
//     regions: { valle: { grass: [...], path: [...], stone: [...], wall: [...], water: [...], tall, tint, tintA, fx: "petals", dark } },
//     floors: "~", solid: "M", paint: { M(K, sx, sy, tx, ty, fr) {...} },  // tessere nuove o ridisegnate
//     floorPaint(K, f, sx, sy, tx, ty) { return false },                      // pavimenti propri (true = disegnato)
//     mood(g, fr, K) {},                                                      // atmosfera extra sopra quella comune
//     theme: { accent: "#7ab86a", ink: "#f4efe0", paper: "rgba(20,30,24,.84)", font: "Georgia, serif" },
//     heroLook(h, K) { return { shirt: "#..." } },
//     journal: { name: "Il Quaderno", sub: "...", html(K) { return "..." } },
//     endings: { id: ["TITOLO", "descrizione", "indizio"] },
//     mainExtra(K) { return [{ label, sub, fn }] }, zoneMenuExtra(K) { return [...] },
//     clock: { slots: ["Mattina", "Sera"], hud: true, tint: [...], onSlot(K, giorno, fascia, nome) { return [["voce", "..."]]; } },  // calendario: K.clock.advance(n), K.clock.is("Sera"); npcs(step, K)
//     flood: { stat: "acqua", names: [...], per: 4, hud: true, onRise(K, lv) { return [["voce", "..."]]; } },  // ACQUA CHE SALE: K.flood.get/add/drain/set; spec.flood = [[livello, x0, y0, x1, y1]] allaga le caselle (vedi sotto)
//     bonds: { talk: 4, max: 5, per: 10, names: ["Estranei", ...], scenes: { id_png: [{ lv: 2, id: "x", lines: [[chi, testo]], reward(K) {} }] } },  // RAPPORTI: K.rel.add(id, punti), K.rel.lv(id), K.rel.scene(id, then); cuori nella pagina Personaggi; scena a soglia al prossimo dialogo
//     inv: { items: { id: { n: "Nome", icon: "🗝️", d: "descrizione", match: { at: 1, df: 0, te: 0 }, gift: { id_png: punti }, giftAny: 2, react: { id_png: "battuta" }, refuse: { id_png: "battuta" } } } },  // INVENTARIO: spec.loot = { "x,y": { id, text, empty } } (tessera con azione), K.inv.give/has/take/count/bonus("at"), 🎒 Zaino nel menu: i regali alzano i Rapporti, gli oggetti passivi danno bonus in partita finché li tieni
//     plugins: [{ zone(zid, spec, Z, K), tick(zid, spec, px, py, dt, K), top(g, zid, spec, cx, cy, d, K), enter(zid, spec, K) }],
//     rest: { ch: "s", label: "Riposa", text: "..." },
//     plan: { name: "Il Piano", roles: { rk: { n, icon, d, fit: { id_membro: 2 } } } },  // IL PIANO (richiede crew): K.plan.open({ title, q, roles, pool }, back, inZone, cb(mappa)) assegna compagni a ruoli; K.plan.fit(rk, id)
//     scroll: { eng: "__scorri", name: "I livelli", levels: { id: { name, icon, d, theme, map: [righe], signs, boss } }, bonus(K), kit: "guanti", practice: { theme, map, signs }, practiceName, practiceSub, banName },  // A SCORRIMENTO: K.scroll.play(id, o, cb(r)) livello platform 2D (js/scorri.js); record per livello, Mappa dei livelli (K.scroll.open)
//     build: { name, res: "legno", empty: "O", kinds: { id: { n, icon, tile, cost, d } }, sites: { id: { zone, at: [tx, ty], tag, n } }, when(K) },  // LE COSTRUZIONI: cantieri sulla mappa, K.build.place/at/list/open; restano tra i capitoli
//     recall: { name, icon, era: "vero", tile: "§", after: ":", tellLabel, trueLabel, marks: { id: { zone, at: [tx, ty], t, d } }, when(K) },  // IL RICORDO: la zona in due versioni (spec.eras[era] è quella vera), discrepanze da trovare; K.recall.toggle/found/count/mark
//     board: { eng: "__tabellone", name: "Il Tabellone", cards: { id_oggetto: "id_carta" }, rivals: { k: { id, n, icon, col, ai } }, wins: "flag", caught: "flag" },  // IL TABELLONE: K.board.play({ from, to, rivals, story }, cb(r)) tirata di gioco dell'oca; carte dallo Zaino, vittorie/bari restano
//     deduce: { name: "Il Taccuino", group: 3, attrs: { a: { n, opts } }, faces: { fid: { t, img, ans, hide, notes } }, known, photo(g, W, H, f, K, sel), hintKey, onConfirm(K, fids) },  // IL TACCUINO: chi è chi (volti × attributi), conferma a terne; K.deduce.see/learn/note/set/open/count
//     perks: { name: "Il Bivio dei Poteri", perks: { id: { n, icon, d, max, tag } } },  // IL BIVIO DEI POTERI: K.perks.offer({ n: 3, tag, q }, cb(id)) scelta 1 su 3 di un potere che resta tra i capitoli; lv/give/all/list/html
//     rhythm: { eng: "__ritmo", name: "Il Repertorio", songs: { id: { n, icon, d, song, mode, venue, need } }, mates(K) },  // IL REPERTORIO: K.rhythm.play(id, o, cb(r)) brano a tempo (js/ritmo.js); stelle e precisione per brano, K.rhythm.open(back), morale() per la partita dopo
//     cold: { name: "Calore", icon: "🌡️", max: 8, sec: 14, home: ["zona", tx, ty], onZero(K) },  // IL TERMOMETRO: spec.cold (true o moltiplicatore) fa scendere il Calore; spec.warm = [[tx, ty, r]] e gli interni lo fanno risalire; K.cold.get/add/warm
//     alert: { max: 3, names: [...], rangeMul: 0.25, decay: true, hud: true, onChange(K, lv, old) },  // ALLERTA globale: ogni avvistamento +1 (K.alert.get/set/add), il raggio delle guardie cresce; hiding(K) → true = nascosto alle guardie
//   });
//   E.addChapter((K) => ({ n: 1, title, sub, goal(step), intro(), start: "zona", zones: {...}, patch: {...}, talk: {...}, obj: {...}, news(id, step) }));
//   window.__vento = E.api;   // { open, menuEntry, endings, info, addChapter, ... }
//
// Novità del motore rispetto alle saghe precedenti (da usare se servono):
//  - CASE DEGLI SCENARI: nel build, L.house(x, y, w, h, { door, enter }) dove enter è
//      "testo"                                   → la porta dà solo una descrizione
//      { room: "casa"|"bottega"|"mulino"|"locanda", name, who: [{ id, at }], id, chest, flavor } → si entra in una stanza
//                                                  arredata in automatico (diversa per ogni casa), con i personaggi da parlarci
//      { to: "zona", at: [tx, ty] }              → si entra in un interno disegnato a mano
//  - PROVE: K.evidence(id, { t, d, icon }) le definisce, K.giveClue(id) le dà, K.hasClue(id); K.present({ who, prompt, ok: [id], right(id), wrong(id), bg })
//    apre la scelta «Presenta la prova» (stile aula di tribunale): si sceglie un indizio tra quelli raccolti. Si leggono nel diario.
//  - COMMISSIONI: K.quest(id, titolo, descrizione) per darle, K.questDone(id) per chiuderle; si leggono nel diario.
//  - INTERNI: si entra davvero nelle case. Nella zona esterna spec.doors = { "x,y": "id_interno" } (o { to, at, locked(K) }),
//    l'interno è una zona con interior: true; la freccia «v» (o spec.exits) riporta fuori, davanti alla porta giusta.
//    Arredi pronti per gli interni: B letto · H camino · D credenza · T tavolo · L libreria · W parete con finestra.
//  - ORA DEL GIORNO: spec.time = "alba" | "giorno" | "tramonto" | "notte" (o una funzione del passo): luci e colori cambiano.
//  - VIAGGIO RAPIDO: cfg.travel = true e spec.travel = [tx, ty]: dal menu si torna nei luoghi già visitati.
//  - «NELLA PUNTATA PRECEDENTE»: chi torna dopo qualche ora ritrova tre righe di riassunto.
//  - MUSICHE: cfg.music = { tema: { bpm, chords, lead, bass, arp, drum… } } (stesso formato dei temi di game.js), cfg.musicMain = tema
//    delle zone e delle scene della saga (gli sfondi col prefisso di cfg.bg); spec.music cambia il tema di una zona; o.music in una partita.
//  - OSPITI DA ALTRE SAGHE: cfg.cameos = [{ id, zone, at: [tx, ty], when(K), lines: [[chi, testo], …] | talk(K) }]. Un personaggio
//    di un'altra saga compare solo se quella saga l'hai già giocata (K.otherSaga("ali-di-rondine.muro") legge il suo salvataggio).
//  - EPOCHE DELLE ZONE: spec.eras = { nome: { label, build(L, K), npcs(s), region, time, filter: "bn"|"seppia"|"anni70"|"pixel" } }.
//    K.setEra(zid, nome) (o null per il presente) ricostruisce la zona com'era allora, nello stesso punto; K.eraOf(zid).
//  - TUBI PNEUMATICI: spec.tubes = [{ at: [tx, ty] stazione (tessera solida, con l'azione), path: [[tx, ty], …], out: [tx, ty], when(K), shut, arrive(K), speed }]:
//    si vola in una capsula di vetro lungo il tubo (anche sopra case e canali), i tubi si vedono sopra la zona con le capsule che corrono.
//  - FILTRI D'EPOCA: K.filter(g, nome) colora qualsiasi tela (anche le partite): bianco e nero muto, seppia, anni '70, pixel 8-bit.
//  - FINALI CON INDIZIO: endings: { id: [titolo, descrizione, indizio] }; l'indizio si legge nel diario e nell'Album.
// Kit di partita: window.__sagaCore.pitch(o) è una partitella 2+portiere contro 2+portiere, con levetta, TIRA e PASSA,
// presentazione, intervallo e risultato, tutta personalizzabile con ganci (vento, regole, filtri, ostacoli, eventi).
(function () {
  "use strict";
  if (window.__sagaCore) return;

  const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const obj = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
  const arr = (a) => (Array.isArray(a) ? a : []);
  const clampI = (v, a, b, d) => { v = Math.round(+v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; };
  const rnd = (tx, ty, k) => hash(tx * 73 + ty * 131 + (k || 0) * 17) / 4294967296;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const frNow = () => Math.floor(performance.now() / 16);

  // ------------------------------------------------------------------ audio sintetico (niente file)
  let actx = null;
  function ac() { if (!actx && (window.AudioContext || window.webkitAudioContext)) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === "suspended") safe(() => actx.resume()); return actx; }
  const muted = () => safe(() => { const s = JSON.parse(localStorage.getItem("ali-di-rondine.impostazioni") || "{}"); return s.sfx === false || s.sound === false; }, false);
  function tone(f, d, type, vol, when, slide) { const c = ac(); if (!c || muted()) return; safe(() => { const t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); }); }
  function noise(d, vol, hp) { const c = ac(); if (!c || muted()) return; safe(() => { const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = "highpass"; f.frequency.value = hp || 800; g.gain.value = vol || 0.05; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); }); }
  const SFX0 = {
    chest: () => [330, 415, 494].forEach((f, i) => tone(f, 0.12, "triangle", 0.06, i * 0.08)),
    ding: () => [880, 988, 1175].forEach((f, i) => tone(f, 0.08, "triangle", 0.05, i * 0.05)),
    choice: () => { tone(523, 0.18, "triangle", 0.05); tone(784, 0.3, "sine", 0.04, 0.12); },
    warn: () => tone(220, 0.25, "square", 0.04, 0, 180),
    rest: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.3, "sine", 0.04, i * 0.12)),
    end: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, "triangle", 0.05, i * 0.16)),
    step: () => tone(70, 0.2, "sine", 0.08, 0, 50),
    wind: () => noise(0.8, 0.03, 600),
  };

  // ------------------------------------------------------------------ tessere comuni
  // Pavimenti: , erba/terra · : sentiero · + lastre · - campo · " tappeto · = assi · ; erba alta
  // Solidi: a muro · t albero · r roccia · y casa · q porta · w acqua · s punto di riposo · x baule · f staccionata · l lanterna
  //         b panca · g porta da calcio · j tribuna · n cartello · p colonna · z casse · u bancarella · fiori e frecce di uscita > < ^ v
  const FLOORS0 = ',:+-"=;';
  // DIFFICOLTÀ di ogni saga (si sceglie al primo avvio, si cambia dal menu): velocità e furbizia degli avversari, parate, monete
  const DIFFS = {
    storia: { label: "Storia", sub: "Per goderti la trama: avversari più lenti e meno precisi, il tuo portiere para di più", opp: 0.88, steal: 0.6, shot: 0.7, gk0: 0.15, gk1: -0.08, team: 0.82, coins: 1 },
    normale: { label: "Normale", sub: "L'equilibrio pensato per la saga", opp: 1, steal: 1, shot: 1, gk0: 0, gk1: 0, team: 0.95, coins: 1 },
    sfida: { label: "Sfida", sub: "Avversari più veloci e cattivi, il portiere para meno · monete × 1,5", opp: 1.1, steal: 1.3, shot: 1.15, gk0: -0.1, gk1: 0.08, team: 1.08, coins: 1.5 },
  };
  // il «carattere» degli avversari nelle partite del kit: equilibrata, pressing, difensiva, contropiede (e si adatta al punteggio)
  const STYLES = { equilibrata: "equilibrati", pressing: "pressing alto", difensiva: "tutti dietro", contropiede: "contropiede" };
  let CUR = { diff: "normale", style: "" };
  const SOLID0 = "atryqwsxflbgjnpzuBHDTLW";
  const REG0 = { grass: ["#4a7a3a", "#527f3f", "#467036"], path: ["#9a8a64", "#8e7e5a"], stone: ["#8a8a80", "#808076"], wall: ["#6a5a4a", "#5e4e40"], water: ["#2a5a7a", "#30648a"], tall: "#5f8a45", tint: "255,230,190", tintA: 0.08, fx: "", dark: 0.12 };

  // filtri d'epoca: si applicano a qualsiasi tela già disegnata (mondo camminabile, partite, scene)
  let PIX = null;
  function filter(g, kind, W, H) {
    W = W || 320; H = H || 200; const fr = frNow();
    if (kind === "bn" || kind === "seppia") {
      g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, W, H);
      if (kind === "seppia") { g.globalCompositeOperation = "color"; g.fillStyle = "rgba(160,120,70,.45)"; g.fillRect(0, 0, W, H); }
      g.restore(); g.save(); // pellicola: graffi, polvere, tremolio della luce
      g.fillStyle = `rgba(255,250,235,${0.03 + 0.03 * Math.sin(fr / 3)})`; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) { const x = (hash(Math.floor(fr / 4) * 7 + i) % W); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x, 0, 1, H); }
      for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(20,15,10,.35)"; g.fillRect(hash(fr * 13 + i) % W, hash(fr * 7 + i * 3) % H, 1.5, 1.5); }
      const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.55)"); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
    } else if (kind === "anni70") {
      g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = "rgba(255,150,60,.35)"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "saturation"; g.fillStyle = "rgba(255,0,0,.25)"; g.fillRect(0, 0, W, H); g.restore();
      g.save(); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${i % 2 ? "255,240,200" : "40,20,10"},.08)`; g.fillRect(hash(fr * 11 + i) % W, hash(fr * 5 + i * 7) % H, 2, 2); }
      const vg = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(40,20,0,.45)"); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
    } else if (kind === "pixel") {
      const cv = g.canvas, k = 4, w = Math.max(1, Math.floor(cv.width / k)), h = Math.max(1, Math.floor(cv.height / k));
      if (!PIX || PIX.width !== w || PIX.height !== h) { PIX = document.createElement("canvas"); PIX.width = w; PIX.height = h; PIX.g = PIX.getContext("2d"); }
      PIX.g.imageSmoothingEnabled = true; PIX.g.clearRect(0, 0, w, h); PIX.g.drawImage(cv, 0, 0, w, h);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(PIX, 0, 0, cv.width, cv.height); g.restore();
      g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "rgba(255,0,0,.35)"; g.fillRect(0, 0, W, H); g.restore();
      g.save(); g.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1); g.restore();
    }
  }

  function create(cfg) {
    cfg = obj(cfg);
    const ID = String(cfg.id || "saga"), KEY = cfg.key || "ali-di-rondine." + ID, TS = 16;
    let NCH = cfg.chapters || 3;
    const BASE = cfg.chapters || 3; // capitoli "veri" della saga: i Dossier Incompiuti sono solo quelli OLTRE questi
    const isDossierEnabled = () => safe(() => localStorage.getItem("ali.dossier_enabled") !== "0", true);
    const hasDossier = () => Object.keys(CHAPTERS).some((k) => +k > BASE);
    const dossierOpen = () => { const m = mem(); return isDossierEnabled() && !!(m.ends && m.ends.length >= 2); };
    const chLimit = () => (dossierOpen() ? Math.max(BASE, ...Object.keys(CHAPTERS).map(Number)) : BASE);
    let avatarOverride = null;
    const TITLE = cfg.title || "Saga", ICON = cfg.icon || "📖", BG0 = cfg.bg || "title";
    const TH = Object.assign({ accent: "#e8c46a", ink: "#f4efe0", paper: "rgba(18,20,26,.84)", font: "Georgia, serif", chipBg: "#2a2c34ee", chipBorder: "#8a8070" }, obj(cfg.theme));
    let api = null, tries = 0, EXIT = null, inMatch = false;
    const SFX = Object.assign({}, SFX0, obj(cfg.sfx));

    // -------------------------------------------------------------- salvataggio
    const FLAG_RE = /^[a-z0-9_]{1,40}$/, REW_RE = /^[a-z0-9_:]{1,60}$/, ZONE_RE = /^[a-z0-9_]{1,24}$/;
    const STATS = obj(cfg.stats), LORE = {}, ENDINGS = Object.assign({}, obj(cfg.endings));
    function norm(o) {
      o = obj(o);
      const m = { v: 1, ch: clampI(o.ch, 1, 9, 1), step: {}, flags: {}, rew: {}, done: {}, zone: "", log: [], intro: {}, ends: [], lore: [], wins: clampI(o.wins, 0, 1e6, 0), losses: clampI(o.losses, 0, 1e6, 0), last: clampI(o.last, 0, 1e14, 0), st: {}, diff: DIFFS[o.diff] ? o.diff : "normale", diffSet: !!o.diffSet };
      Object.keys(STATS).forEach((k) => { const [a, b, d] = STATS[k]; m.st[k] = clampI(obj(o.st)[k], a, b, d); });
      const st = obj(o.step); Object.keys(st).slice(0, 20).forEach((k) => { const n = clampI(k, 1, 9, 0); if (n) m.step[n] = clampI(st[k], 0, 99, 0); });
      const fl = obj(o.flags); let c = 0;
      Object.keys(fl).forEach((k) => { if (c >= 400 || !FLAG_RE.test(k)) return; const v = fl[k]; if (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && v.length <= 40)) { m.flags[k] = v; c++; } });
      Object.keys(obj(o.rew)).forEach((k) => { if (REW_RE.test(k) && Object.keys(m.rew).length < 250) m.rew[k] = 1; });
      const dn = obj(o.done); Object.keys(dn).forEach((k) => { const n = clampI(k, 1, 9, 0); if (n && typeof dn[k] === "string" && dn[k].length <= 24) m.done[n] = dn[k]; });
      // le scelte importanti fatte (domande con almeno una risposta «big»): servono allo schema delle scelte
      m.choices = arr(o.choices).filter((x) => x && typeof x.q === "string" && Array.isArray(x.o)).slice(-60).map((x) => ({ c: clampI(x.c, 1, 9, 1), k: String(x.k || "").slice(0, 12), q: x.q.slice(0, 140), o: x.o.filter((l) => typeof l === "string").slice(0, 6).map((l) => l.slice(0, 90)), p: clampI(x.p, 0, 5, 0), d: typeof x.d === "string" ? x.d.slice(0, 80) : "" }));
      // istantanee all'ingresso di ogni capitolo (statistiche e scelte): servono a rigiocare un capitolo con gli stessi parametri della prima volta
      const cleanSnap = (sn) => {
        sn = obj(sn); const e = { st: {}, flags: {} };
        Object.keys(STATS).forEach((q) => { const [a, b, d] = STATS[q]; e.st[q] = clampI(obj(sn.st)[q], a, b, d); });
        let c2 = 0; Object.keys(obj(sn.flags)).forEach((q) => { if (c2 >= 400 || !FLAG_RE.test(q)) return; const v = sn.flags[q]; if (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && v.length <= 40)) { e.flags[q] = v; c2++; } });
        return e;
      };
      m.snap = {};
      Object.keys(obj(o.snap)).slice(0, 9).forEach((k) => { const n = clampI(k, 1, 9, 0); if (n) m.snap[n] = cleanSnap(o.snap[k]); });
      m.choices.forEach((x, i) => { const src = arr(o.choices).filter((y) => y && typeof y.q === "string" && Array.isArray(y.o)).slice(-60)[i]; if (src && src.s) { x.s = cleanSnap(src.s); x.s.step = clampI(obj(src.s).step, 0, 99, 0); x.s.zone = typeof obj(src.s).zone === "string" && ZONE_RE.test(src.s.zone) ? src.s.zone : ""; } });
      m.zone = typeof o.zone === "string" && ZONE_RE.test(o.zone) ? o.zone : "";
      m.log = arr(o.log).filter((x) => typeof x === "string").map((x) => x.slice(0, 220)).slice(-80);
      Object.keys(obj(o.intro)).forEach((k) => { if (FLAG_RE.test(k)) m.intro[k] = 1; });
      m.ends = [...new Set(arr(o.ends).filter((x) => typeof x === "string" && FLAG_RE.test(x)))].slice(0, 16);
      m.lore = [...new Set(arr(o.lore).filter((x) => typeof x === "string" && FLAG_RE.test(x)))].slice(0, 60);
      m.met = [...new Set(arr(o.met).filter((x) => typeof x === "string" && FLAG_RE.test(x)))].slice(0, 80); // i personaggi incontrati (per la pagina «Personaggi»)

      // capitolo più avanzato raggiunto: i capitoli già raggiunti restano giocabili anche dopo un «rivivi»
      m.max = Math.max(m.ch, clampI(o.max, 1, 9, 1), ...Object.keys(m.done).map((k) => Math.min(+k + 1, BASE)), m.ends.length ? BASE : 1);
      return m;
    }
    let MEM = null;
    const mem = () => MEM || (MEM = norm(safe(() => JSON.parse(localStorage.getItem(KEY) || "{}"), {})));
    const save = () => { safe(() => localStorage.setItem(KEY, JSON.stringify(mem()))); };
    const reload = () => { MEM = null; return mem(); };
    const F = {
      get: (k, d) => { const v = mem().flags[k]; return v === undefined ? d : v; },
      set: (k, v) => { if (FLAG_RE.test(k)) { mem().flags[k] = v; save(); } },
      is: (k) => !!mem().flags[k],
      add: (k, n) => { const v = (+mem().flags[k] || 0) + (n || 1); F.set(k, v); return v; },
    };
    const takeSnap = (n) => { const m = mem(); m.snap = m.snap || {}; m.snap[n] = { st: Object.assign({}, m.st), flags: Object.assign({}, m.flags) }; };
    // rigiocare il capitolo n: stato com'era quando ci sei entrato la prima volta (i finali trovati, le monete e i cosmetici restano tuoi)
    function rewindTo(n) {
      const m = mem(); let sn = m.snap && m.snap[n];
      if (!sn && n === 1) { sn = { st: {}, flags: {} }; Object.keys(STATS).forEach((q) => { sn.st[q] = STATS[q][2]; }); }
      m.max = Math.max(m.max || 1, m.ch, n);
      const c = CHAPTERS[n];
      if (c && c.avatar) { avatarOverride = Object.assign({ num: 10 }, c.avatar); castHero(); }
      else { avatarOverride = null; castHero(); }
      if (!sn) { m.ch = n; save(); return false; } // salvataggio vecchio, senza istantanea: si rigioca com'è
      m.st = Object.assign({}, sn.st); m.flags = Object.assign({}, sn.flags); m.zone = "";
      // si rigioca davvero: tornano le scene d'apertura dei capitoli da n in poi e quelle dei loro luoghi
      m.intro = m.intro || {}; Object.keys(CHAPTERS).map(Number).filter((k) => k >= n).forEach((k) => { delete m.intro["ch" + k]; }); Object.keys(ZONES).forEach((z) => { if ((ZONES[z].ch | 0) >= n) delete m.intro[z]; });
      delete m.step[n]; delete m.done[n];
      m.choices = (m.choices || []).filter((x) => x.c < n);
      m.ch = n; save(); return true;
    }
    const stepOf = (ch) => mem().step[ch] | 0;
    const setStep = (ch, n) => { mem().step[ch] = clampI(n, 0, 99, 0); save(); };
    const note = (txt) => { const m = mem(); if (!m.log.includes(txt)) { m.log.push(txt); if (m.log.length > 80) m.log.shift(); save(); } };
    const once = (key, fn) => { const m = mem(); if (m.rew[key]) return false; m.rew[key] = 1; save(); fn(); return true; };
    const stat = (k) => mem().st[k] | 0;
    const bond = (k, d) => { const m = mem(), s = STATS[k]; if (!s) return 0; m.st[k] = Math.max(s[0], Math.min(s[1], (m.st[k] | 0) + d)); save(); return m.st[k]; };

    // -------------------------------------------------------------- il Campione
    const hero = () => {
      if (avatarOverride) return avatarOverride;
      return safe(() => (typeof window.heroLoad === "function" ? window.heroLoad() : null), null);
    };
    function T(s) {
      const h = hero() || { name: "Campione", num: 9, shotName: "il tuo tiro" };
      return String(s).replace(/\{n\}/g, () => h.name).replace(/\{num\}/g, () => h.num).replace(/\{tiro\}/g, () => h.shotName || "il tuo tiro");
    }
    function castHero() {
      const h = hero(), C = api && api.CAST; if (!h || !C) return;
      if (avatarOverride && avatarOverride.cast) {
        C.hero = Object.assign({}, C.hero || {}, avatarOverride.cast, { name: avatarOverride.name || h.name });
        return;
      }
      const extra = cfg.heroLook ? obj(safe(() => cfg.heroLook(h, K), {})) : {};
      C.hero = Object.assign({}, C.hero || {}, { name: h.name, tag: "", hair: h.hair, style: h.style, skin: h.skin, eye: h.eye, bg: ["#1a1c24", TH.accent], shirt: h.shirt, num: String(h.num), acc: h.acc, accId: h.accId, cap: h.acc === "cappellino" ? "#ffd23f" : h.acc === "berretto" ? "#26324a" : undefined }, extra);
    }
    const coinsGive = (n) => (n > 0 && typeof window.addCoins === "function" ? safe(() => { window.addCoins(n); return n; }, 0) : 0);
    const bal = () => safe(() => (typeof window.bCoins === "function" ? window.bCoins() : 0), 0);

    // -------------------------------------------------------------- epoche e filtri
    const eraOf = (zid) => { const e = F.get("era_" + zid, ""); const z = ZONES[zid]; return e && z && z.spec.eras && z.spec.eras[e] ? e : null; };
    const eraSpec = (zid) => { const e = eraOf(zid); return e ? ZONES[zid].spec.eras[e] : null; };
    // -------------------------------------------------------------- tessere
    const REG = {}; Object.keys(obj(cfg.regions)).forEach((k) => { REG[k] = Object.assign({}, REG0, cfg.regions[k]); }); if (!Object.keys(REG).length) REG.base = Object.assign({}, REG0);
    const REG_FIRST = Object.keys(REG)[0];
    if (!REG.casa && !REG.interno) REG.interno = Object.assign({}, REG0, { wall: ["#c8a87a", "#bc9c6e"], stone: ["#b8a890", "#ac9c84"], path: ["#c8a878", "#bc9c6c"], tint: "255,210,150", tintA: 0.1, fx: "dust", dark: 0.16 }); // stanze automatiche
    const FLOORS = FLOORS0 + (cfg.floors || ""), SOLID = (SOLID0 + (cfg.solid || "")).split("").filter((c) => !FLOORS.includes(c)).join("");
    const isFloor = (ch) => !!ch && FLOORS.includes(ch);
    const ZX = { map: null, under: null, meta: null, id: "", rg: REG[REG_FIRST], rk: REG_FIRST, lights: [], decor: [], spec: null };
    const at = (tx, ty) => (ZX.map && ZX.map[ty] && ZX.map[ty][tx]) || "a";
    const undAt = (tx, ty) => (ZX.under && ZX.under[ty] && ZX.under[ty][tx]) || ",";
    let GP = null;
    const ctx = () => GP || (GP = document.getElementById("cv").getContext("2d"));
    const P = (x, y, w, h, c) => { GP.fillStyle = c; GP.fillRect(x, y, w, h); };
    function glow(g, x, y, r, rgb, a) { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    const light = (x, y, r, rgb, a) => { if (ZX.lights.length < 60) ZX.lights.push([x, y, r, rgb, a]); };
    const shadow = (sx, sy, w) => { if (ZX.noGround) return; GP.fillStyle = "rgba(0,0,0,.25)"; GP.beginPath(); GP.ellipse(sx + 9, sy + 14, w || 7, 2.6, 0, 0, 7); GP.fill(); };
    const later = (fn) => { if (ZX.decor.length < 80) ZX.decor.push(fn); }; // disegna sopra le tessere (per oggetti alti: statue, mulini, alberi grandi)

    function floorPaint(f, sx, sy, tx, ty) {
      if (cfg.floorPaint && cfg.floorPaint(K, f, sx, sy, tx, ty)) return;
      const R = ZX.rg, r = rnd(tx, ty, 1);
      if (f === ",") { P(sx, sy, 16, 16, R.grass[hash(tx * 3 + ty * 7) % R.grass.length]); for (let i = 0; i < 4; i++) P(sx + ((tx * 5 + i * 4) % 15), sy + ((ty * 7 + i * 5) % 13), 1, 3, "rgba(0,0,0,.14)"); if (r < 0.05) P(sx + 5, sy + 6, 2, 2, "rgba(255,250,220,.7)"); }
      else if (f === ":") { P(sx, sy, 16, 16, R.path[(tx + ty) % 2]); for (let i = 0; i < 3; i++) P(sx + ((tx * 7 + i * 5) % 14), sy + ((ty * 5 + i * 6) % 14), 2, 1, "rgba(0,0,0,.18)"); if (undAt(tx, ty - 1) !== ":" && at(tx, ty - 1) !== ":") P(sx, sy, 16, 1, "rgba(0,0,0,.12)"); }
      else if (f === "+") { P(sx, sy, 16, 16, R.stone[(tx + ty) % 2]); P(sx, sy + 15, 16, 1, "rgba(0,0,0,.18)"); P(sx + 15, sy, 1, 16, "rgba(0,0,0,.14)"); P(sx, sy, 16, 1, "rgba(255,255,255,.1)"); if (r < 0.12) P(sx + 4, sy + 6, 5, 1, "rgba(0,0,0,.2)"); }
      else if (f === "-") { P(sx, sy, 16, 16, tx % 2 ? "#4f8a3e" : "#57943f"); for (let i = 0; i < 3; i++) P(sx + ((tx * 5 + i * 5) % 15), sy + ((ty * 7 + i * 4) % 13), 1, 3, "rgba(255,255,255,.1)"); }
      else if (f === '"') { P(sx, sy, 16, 16, "#6a2a2a"); P(sx, sy + 1, 16, 1, "rgba(232,196,106,.45)"); P(sx, sy + 14, 16, 1, "rgba(232,196,106,.45)"); }
      else if (f === "=") { P(sx, sy, 16, 16, "#7a5a3a"); for (let i = 0; i < 4; i++) P(sx, sy + i * 4 + 3, 16, 1, "rgba(0,0,0,.25)"); P(sx, sy, 16, 1, "#9a7a4a"); }
      else if (f === ";") { P(sx, sy, 16, 16, R.grass[hash(tx * 3 + ty * 7) % R.grass.length]); const fr = frNow(), sw = Math.sin(fr / 30 + tx * 0.7 + ty) * 1.5 + (ZX.wind || 0); for (let i = 0; i < 7; i++) { const x = sx + 1 + i * 2.2 + ((tx + i) % 2), h = 10 + ((tx * 3 + i * 5 + ty) % 6); GP.strokeStyle = i % 2 ? R.tall : "#4a7034"; GP.lineWidth = 1.4; GP.beginPath(); GP.moveTo(x, sy + 15); GP.quadraticCurveTo(x + sw * 0.5, sy + 15 - h * 0.6, x + sw, sy + 15 - h); GP.stroke(); } }
      else P(sx, sy, 16, 16, R.grass[0]);
    }
    function houseTile(sx, sy, tx, ty) {
      const m = ZX.meta && ZX.meta[ty] && ZX.meta[ty][tx], R = ZX.rg;
      if (!m) { P(sx, sy, 16, 16, R.wall[0]); return; }
      const o = m.o, roof = o.roof || "#8a4a3a", wall = o.wall || "#d8c8a8";
      if (m.ry < o.rr) {
        P(sx, sy, 16, 16, roof); for (let i = 0; i < 4; i++) P(sx, sy + i * 4 + 3, 16, 1, "rgba(0,0,0,.22)"); for (let i = 0; i < 16; i += 4) P(sx + i + (m.ry % 2) * 2, sy, 1, 16, "rgba(0,0,0,.1)");
        if (m.ry === 0) P(sx, sy, 16, 2, "rgba(255,255,255,.18)"); if (m.ry === o.rr - 1) P(sx, sy + 13, 16, 3, "rgba(0,0,0,.35)");
        if (o.chimney && m.rx === o.w - 2 && m.ry === 0) { P(sx + 4, sy - 6, 6, 10, "#5a4a3a"); const f = frNow(); for (let i = 0; i < 3; i++) { GP.fillStyle = `rgba(220,220,220,${0.35 - i * 0.1})`; GP.beginPath(); GP.arc(sx + 7 + Math.sin(f / 20 + i) * 2 + (ZX.wind || 0) * i, sy - 10 - i * 5 - (f / 6 % 5), 2 + i, 0, 7); GP.fill(); } }
        return;
      }
      P(sx, sy, 16, 16, wall); P(sx, sy, 16, 1, "rgba(0,0,0,.2)");
      if (o.timber) { P(sx, sy + 7, 16, 2, o.timber); if (m.rx % 2 === 0) P(sx, sy, 2, 16, o.timber); }
      const win = m.rx > 0 && m.rx < o.w - 1 && m.rx % 2 === 1 && !(o.door && o.door[0] === tx && o.door[1] === ty);
      if (win) { const lit = o.lit != null ? o.lit : rnd(tx, ty, 5) < 0.5; P(sx + 4, sy + 3, 8, 8, "#3a2a1a"); P(sx + 5, sy + 4, 6, 6, lit ? "#ffd98a" : "#7aa0c0"); P(sx + 7, sy + 4, 1, 6, "#3a2a1a"); P(sx + 5, sy + 7, 6, 1, "#3a2a1a"); if (o.flowers) { P(sx + 3, sy + 11, 10, 2, "#6a4a2a"); for (let i = 0; i < 4; i++) P(sx + 4 + i * 2.4, sy + 9, 2, 2, ["#e85a6a", "#ffd23f", "#f2f2f2", "#c77dff"][(tx + i) % 4]); } if (lit) light(sx + 8, sy + 7, 14, "255,210,130", 0.35); }
      if (m.rx === 0) P(sx, sy, 1, 16, "rgba(255,255,255,.12)"); if (m.rx === o.w - 1) P(sx + 15, sy, 1, 16, "rgba(0,0,0,.3)");
    }
    function arrowTile(ch, sx, sy, tx, ty) {
      floorPaint(undAt(tx, ty), sx, sy, tx, ty); const b = Math.sin(frNow() / 8) * 1.5;
      GP.fillStyle = TH.accent; GP.strokeStyle = "rgba(0,0,0,.5)"; GP.lineWidth = 1; GP.beginPath();
      if (ch === ">") { GP.moveTo(sx + 4 + b, sy + 4); GP.lineTo(sx + 12 + b, sy + 8); GP.lineTo(sx + 4 + b, sy + 12); } else if (ch === "<") { GP.moveTo(sx + 12 - b, sy + 4); GP.lineTo(sx + 4 - b, sy + 8); GP.lineTo(sx + 12 - b, sy + 12); } else if (ch === "v") { GP.moveTo(sx + 4, sy + 4 + b); GP.lineTo(sx + 8, sy + 12 + b); GP.lineTo(sx + 12, sy + 4 + b); } else { GP.moveTo(sx + 4, sy + 12 - b); GP.lineTo(sx + 8, sy + 4 - b); GP.lineTo(sx + 12, sy + 12 - b); }
      GP.closePath(); GP.fill(); GP.stroke();
    }
    const ground = (sx, sy, tx, ty) => { ZX.gHit = 1; if (ZX.noGround) return; floorPaint(undAt(tx, ty), sx, sy, tx, ty); }; // ZX.noGround: grafica HD-2D, la sagoma senza il pavimento sotto
    const PAINT0 = {
      a(sx, sy, tx, ty) { const R = ZX.rg; P(sx, sy, 16, 16, R.wall[(tx + ty) % 2]); P(sx, sy + 7, 16, 1, "rgba(0,0,0,.25)"); P(sx + ((ty % 2) * 8), sy, 1, 7, "rgba(0,0,0,.2)"); P(sx + (((ty + 1) % 2) * 8), sy + 8, 1, 8, "rgba(0,0,0,.2)"); if (at(tx, ty - 1) !== "a") P(sx, sy, 16, 2, "rgba(255,255,255,.14)"); if (at(tx, ty + 1) !== "a") P(sx, sy + 13, 16, 3, "rgba(0,0,0,.3)"); },
      t(sx, sy, tx, ty, fr) { ground(sx, sy, tx, ty); shadow(sx, sy, 8); P(sx + 6, sy + 6, 4, 9, "#5a3e24"); const sw = Math.sin(fr / 60 + tx * 0.7) * 0.8 + (ZX.wind || 0) * 0.6, c = ZX.rg.tree || ["#2f5a2a", "#3e7032", "#5a9a44"]; GP.fillStyle = c[0]; GP.beginPath(); GP.arc(sx + 8 + sw, sy - 1, 8, 0, 7); GP.fill(); GP.fillStyle = c[1]; GP.beginPath(); GP.arc(sx + 7 + sw, sy - 3, 6.5, 0, 7); GP.fill(); GP.fillStyle = c[2]; GP.beginPath(); GP.arc(sx + 5 + sw, sy - 5, 3, 0, 7); GP.fill(); },
      r(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 7); GP.fillStyle = "#7a7a72"; GP.beginPath(); GP.ellipse(sx + 8, sy + 9, 7, 6, 0, 0, 7); GP.fill(); GP.fillStyle = "rgba(255,255,255,.2)"; GP.beginPath(); GP.ellipse(sx + 6, sy + 6, 3.5, 2.5, -0.4, 0, 7); GP.fill(); if (rnd(tx, ty, 3) < 0.4) P(sx + 4, sy + 12, 5, 2, "rgba(70,110,50,.6)"); },
      y: (sx, sy, tx, ty) => houseTile(sx, sy, tx, ty),
      q(sx, sy, tx, ty) { const m = ZX.meta && ZX.meta[ty] && ZX.meta[ty][tx]; P(sx, sy, 16, 16, (m && m.o.wall) || ZX.rg.wall[0]); P(sx + 3, sy + 2, 10, 14, "#5a3a22"); P(sx + 3, sy + 2, 10, 2, "#7a5a32"); P(sx + 8, sy + 2, 1, 14, "rgba(0,0,0,.35)"); P(sx + 10, sy + 9, 2, 2, "#e8c46a"); },
      w(sx, sy, tx, ty, fr) { const R = ZX.rg; P(sx, sy, 16, 16, R.water[(tx + ty) % 2]); const o = (fr / 3 + tx * 5 + ty * 3) % 16; P(sx + o - 4, sy + 4 + (ty % 2) * 6, 6, 1, "rgba(255,255,255,.3)"); if (at(tx, ty - 1) !== "w") P(sx, sy, 16, 2, "rgba(255,255,255,.3)"); },
      s(sx, sy, tx, ty, fr) { ground(sx, sy, tx, ty); shadow(sx, sy, 6); P(sx + 3, sy + 9, 10, 6, "#5a5a62"); P(sx + 2, sy + 8, 12, 2, "#7a7a82"); for (let i = 0; i < 3; i++) { const h = 4 + Math.abs(Math.sin(fr / 6 + i * 2)) * 4; P(sx + 4 + i * 3, sy + 8 - h, 2, h, i === 1 ? "#ffd36b" : "#ff8a3a"); } light(sx + 8, sy + 5, 24, "255,170,80", 0.45); },
      x(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 7); const open = ZX.chestOpen && ZX.chestOpen(tx, ty); P(sx + 2, sy + 6, 12, 8, "#7a4a24"); P(sx + 2, sy + 9, 12, 1, "#c9a227"); if (open) { P(sx + 2, sy + 2, 12, 4, "#4a2a14"); P(sx + 3, sy + 6, 10, 2, "#1a120a"); } else { P(sx + 2, sy + 3, 12, 4, "#8a5a2c"); P(sx + 7, sy + 7, 2, 3, "#ffd23f"); } },
      f(sx, sy, tx, ty) { ground(sx, sy, tx, ty); P(sx, sy + 6, 16, 2, "#8a6a40"); P(sx, sy + 10, 16, 2, "#8a6a40"); P(sx + 2, sy + 4, 2, 11, "#a07a48"); P(sx + 12, sy + 4, 2, 11, "#a07a48"); },
      l(sx, sy, tx, ty, fr) { ground(sx, sy, tx, ty); shadow(sx, sy, 3); P(sx + 7, sy + 2, 2, 13, "#3a3a3a"); P(sx + 4, sy - 2, 8, 6, "#2a2a2a"); P(sx + 5, sy - 1, 6, 4, "#ffd98a"); light(sx + 8, sy + 1, 24 + Math.sin(fr / 10 + tx) * 2, "255,200,110", 0.45); },
      b(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 7); P(sx + 1, sy + 6, 14, 3, "#8a6a40"); P(sx + 2, sy + 9, 2, 5, "#5a3a1a"); P(sx + 12, sy + 9, 2, 5, "#5a3a1a"); },
      g(sx, sy, tx, ty) { ground(sx, sy, tx, ty); P(sx + 2, sy + 2, 12, 12, "rgba(255,255,255,.18)"); for (let i = 3; i < 14; i += 3) { P(sx + i, sy + 2, 1, 12, "rgba(255,255,255,.45)"); P(sx + 2, sy + i, 12, 1, "rgba(255,255,255,.45)"); } P(sx + 1, sy + 1, 14, 2, "#f2f2f2"); },
      j(sx, sy, tx, ty, fr) { P(sx, sy, 16, 16, "#5a4a40"); P(sx, sy + 7, 16, 2, "rgba(0,0,0,.3)"); const c = ZX.standCol || ["#e85a4a", "#3fa7ff", "#ffd23f"]; for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { const jmp = (Math.floor(fr / 12) + tx + i) % 5 === 0 ? 1 : 0; P(sx + 2 + i * 7, sy + 2 + k * 8 - jmp, 5, 5, c[(tx + i + k) % c.length]); P(sx + 3 + i * 7, sy + 1 + k * 8 - jmp, 3, 2, "#e0b48a"); } },
      n(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 4); P(sx + 7, sy + 7, 2, 8, "#5a3a1a"); P(sx + 2, sy + 1, 12, 8, "#b08a5a"); P(sx + 2, sy + 1, 12, 1, "#d0aa7a"); P(sx + 4, sy + 4, 8, 1, "#3a2a10"); P(sx + 4, sy + 6, 6, 1, "#3a2a10"); },
      p(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 6); const c = ZX.rg.column || "#c8c0b0"; P(sx + 3, sy - 4, 10, 18, c); P(sx + 3, sy - 4, 3, 18, "rgba(255,255,255,.2)"); P(sx + 10, sy - 4, 3, 18, "rgba(0,0,0,.2)"); P(sx + 2, sy - 6, 12, 3, c); P(sx + 2, sy + 12, 12, 3, c); },
      z(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 7); if ((tx + ty) % 2) { P(sx + 3, sy + 3, 10, 12, "#7a5a34"); P(sx + 3, sy + 5, 10, 1, "#3a2a10"); P(sx + 3, sy + 11, 10, 1, "#3a2a10"); } else { P(sx + 2, sy + 4, 12, 10, "#9a7a4a"); P(sx + 2, sy + 4, 12, 1, "#ba9a6a"); P(sx + 7, sy + 4, 1, 10, "rgba(0,0,0,.3)"); } },
      u(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 8); P(sx + 1, sy + 7, 14, 7, "#7a5a30"); P(sx + 1, sy + 7, 14, 1, "#aa8a50"); const c = ["#e85a4a", "#ffd23f", "#7ab86a", "#f2e2c0"]; for (let i = 0; i < 3; i++) { GP.fillStyle = c[(tx + i) % 4]; GP.beginPath(); GP.arc(sx + 4 + i * 4, sy + 6, 2, 0, 7); GP.fill(); } P(sx, sy - 2, 16, 3, (tx % 2) ? "#e85a4a" : "#f2e2c0"); },
      // arredi degli interni
      B(sx, sy, tx, ty) { ground(sx, sy, tx, ty); const top = at(tx, ty - 1) !== "B"; P(sx + 1, sy + (top ? 2 : 0), 14, top ? 14 : 13, "#8a5a32"); if (top) { P(sx + 2, sy + 3, 12, 5, "#f4efe0"); P(sx + 2, sy + 7, 12, 1, "rgba(0,0,0,.15)"); } else { P(sx + 2, sy, 12, 11, ZX.spec && ZX.spec.quilt || "#c85a5a"); for (let i = 0; i < 3; i++) P(sx + 3 + i * 4, sy + 2, 2, 8, "rgba(255,255,255,.18)"); P(sx + 1, sy + 13, 14, 2, "#5a3a1a"); } },
      H(sx, sy, tx, ty, fr) { P(sx, sy, 16, 16, "#8a7a6a"); P(sx, sy, 16, 3, "#6a5a4a"); P(sx + 2, sy + 5, 12, 11, "#2a1a14"); for (let i = 0; i < 3; i++) { const h = 3 + Math.abs(Math.sin(fr / 5 + i * 2)) * 5; P(sx + 4 + i * 3, sy + 15 - h, 2, h, i === 1 ? "#ffd36b" : "#ff7a2a"); } P(sx + 3, sy + 14, 10, 2, "#5a3a1a"); light(sx + 8, sy + 12, 30, "255,150,60", 0.5); },
      D(sx, sy, tx, ty) { ground(sx, sy, tx, ty); P(sx + 1, sy - 4, 14, 19, "#7a4a2a"); P(sx + 2, sy - 3, 12, 6, "#5a3418"); for (let i = 0; i < 4; i++) { GP.fillStyle = ["#f4efe0", "#7ab8d8", "#e8c46a", "#c85a5a"][(tx + i) % 4]; GP.beginPath(); GP.arc(sx + 4 + i * 2.7, sy, 1.4, 0, 7); GP.fill(); } P(sx + 2, sy + 4, 6, 10, "#8a5a32"); P(sx + 8, sy + 4, 6, 10, "#8a5a32"); P(sx + 7, sy + 8, 1, 2, "#e8c46a"); P(sx + 8, sy + 8, 1, 2, "#e8c46a"); },
      T(sx, sy, tx, ty) { ground(sx, sy, tx, ty); shadow(sx, sy, 7); P(sx + 1, sy + 3, 14, 8, "#a07040"); P(sx + 1, sy + 3, 14, 1, "#c09060"); P(sx + 2, sy + 11, 2, 4, "#6a4a24"); P(sx + 12, sy + 11, 2, 4, "#6a4a24"); if (rnd(tx, ty, 2) < 0.5) { P(sx + 5, sy + 4, 5, 3, "#f4efe0"); P(sx + 6, sy + 5, 3, 1, "#c85a5a"); } else { P(sx + 9, sy + 2, 3, 4, "#7ab8d8"); P(sx + 4, sy + 5, 4, 2, "#e8c46a"); } },
      L(sx, sy, tx, ty) { P(sx, sy, 16, 16, "#5a3a20"); for (let i = 0; i < 3; i++) { P(sx + 1, sy + 1 + i * 5, 14, 4, "#2a1a10"); for (let k = 0; k < 6; k++) P(sx + 2 + k * 2.2, sy + 1 + i * 5 + (k % 3 === 0 ? 1 : 0), 1.8, 4 - (k % 3 === 0 ? 1 : 0), ["#a8322a", "#e8c46a", "#3a6a8a", "#5a8a4a", "#d8c8a0"][(tx + i + k) % 5]); } },
      W(sx, sy, tx, ty, fr) { PAINT.a(sx, sy, tx, ty); const night = timeNow() === "notte"; P(sx + 3, sy + 2, 10, 10, "#5a3a20"); P(sx + 4, sy + 3, 8, 8, night ? "#1a2a4a" : timeNow() === "tramonto" ? "#ffb070" : "#a8d8f0"); P(sx + 7, sy + 3, 1, 8, "#5a3a20"); P(sx + 4, sy + 6, 8, 1, "#5a3a20"); if (night) P(sx + 5, sy + 4, 1, 1, "#fff"); else light(sx + 8, sy + 14, 16, "255,240,200", 0.25); P(sx + 2, sy + 12, 12, 2, "#7a5a32"); },
      ">": (sx, sy, tx, ty) => arrowTile(">", sx, sy, tx, ty), "<": (sx, sy, tx, ty) => arrowTile("<", sx, sy, tx, ty), "^": (sx, sy, tx, ty) => arrowTile("^", sx, sy, tx, ty), v: (sx, sy, tx, ty) => arrowTile("v", sx, sy, tx, ty),
    };
    const PAINT = Object.assign({}, PAINT0);
    Object.keys(obj(cfg.paint)).forEach((ch) => { const fn = cfg.paint[ch]; PAINT[ch] = (sx, sy, tx, ty, fr) => fn(K, sx, sy, tx, ty, fr); });
    function drawTile(ch, sx, sy, tx, ty) {
      ctx();
      if (isFloor(ch) && !cfg.paint?.[ch]) { floorPaint(ch, sx, sy, tx, ty); return true; }
      const fn = PAINT[ch]; if (fn) { fn(sx, sy, tx, ty, frNow()); return true; }
      floorPaint(",", sx, sy, tx, ty); return true;
    }
    // HD-2D: la tessera ha il pavimento sotto (allora è una sagoma: albero, lampione, panchina) o è piena (muro, casa)?
    const HGC = {}; let HGCV = null;
    function hdHasGround(ch, x, y) {
      if (ch in HGC) return HGC[ch];
      HGCV = HGCV || document.createElement("canvas"); HGCV.width = 16; HGCV.height = 32;
      const old = GP, nl = ZX.lights.length, nd = ZX.decor.length; GP = HGCV.getContext("2d"); ZX.gHit = 0; ZX.noGround = true;
      try { drawTile(ch, 0, 16, x, y); } catch (e) {} finally { GP = old; ZX.noGround = false; ZX.lights.length = nl; ZX.decor.length = nd; }
      return (HGC[ch] = !!ZX.gHit);
    }
    const HIDS = new WeakMap(); let hidN = 0;
    const hdHouse = (x, y) => { const m = ZX.meta && ZX.meta[y] && ZX.meta[y][x]; if (!m || !m.o) return 0; if (!HIDS.has(m.o)) HIDS.set(m.o, ++hidN); return HIDS.get(m.o); };
    const hdFacade = (x, y) => { const m = ZX.meta && ZX.meta[y] && ZX.meta[y][x]; return m && m.o && m.o.h ? Math.max(1, m.o.h - (m.o.rr || 1)) : 1; };
    function makeLayers(w, h, base) {
      const m = ZX.map, u = Array.from({ length: h }, () => Array(w).fill(base || ",")), meta = Array.from({ length: h }, () => Array(w).fill(null));
      ZX.under = u; ZX.meta = meta;
      const put = (x, y, ch) => { if (m[y] && x >= 0 && x < w) { m[y][x] = ch; if (isFloor(ch)) u[y][x] = ch; } };
      const lay = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, ch); };
      const autos = [];
      const house = (x, y, hw, hh, o) => { o = Object.assign({ w: hw, h: hh, rr: Math.max(1, Math.floor(hh / 2)) }, o || {}); if (o.enter && o.door) autos.push({ x: o.door[0], y: o.door[1], def: o.enter }); for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < hw; xx++) { put(x + xx, y + yy, "y"); if (meta[y + yy]) meta[y + yy][x + xx] = { o, rx: xx, ry: yy }; } if (o.door) { put(o.door[0], o.door[1], o.door[2] || "q"); if (meta[o.door[1]]) meta[o.door[1]][o.door[0]] = { o, rx: o.door[0] - x, ry: o.door[1] - y }; } };
      const tag = (x, y, data) => { if (meta[y]) meta[y][x] = Object.assign({}, meta[y][x] || {}, { tag: data }); }; // dati liberi su una tessera (es. «questo mulino è il n. 3»)
      return { lay, put, house, tag, w, h, under: u, meta, autos };
    }

    // -------------------------------------------------------------- atmosfera
    let BLUR = null; const PART = []; const FX = { enter: -999, title: "" };
    function particles(g, fr, kind) {
      while (PART.length < 34) PART.push({ x: Math.random() * 320, y: Math.random() * 200, s: Math.random(), p: Math.random() * 6.28 });
      const wnd = ZX.wind || 0;
      if (kind === "rain") { g.strokeStyle = "rgba(170,190,230,.32)"; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 47 + fr * 1.6) % 340 - 10, y = (i * 71 + fr * 5) % 210 - 5; g.moveTo(x, y); g.lineTo(x - 2 + wnd, y + 7); } g.stroke(); return; }
      PART.forEach((p) => {
        if (kind === "wind") { p.x += 1.2 + p.s * 1.6 + wnd; p.y += Math.sin(fr / 30 + p.p) * 0.3; g.fillStyle = p.s > 0.5 ? "rgba(255,255,255,.28)" : "rgba(220,210,180,.6)"; g.fillRect(p.x, p.y, p.s > 0.5 ? 9 + p.s * 8 : 2, 1); }
        else if (kind === "fog") { if (p.s > 0.45) return; p.x += 0.15 + p.s * 0.2; g.fillStyle = `rgba(225,230,225,${0.03 + p.s * 0.05})`; g.beginPath(); g.ellipse(p.x, p.y, 40 + p.s * 30, 10 + p.s * 6, 0, 0, 7); g.fill(); }
        else if (kind === "snow") { p.y += 0.3 + p.s * 0.5; p.x += Math.sin(fr / 40 + p.p) * 0.4 + wnd * 0.5; g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(p.x, p.y, 1 + (p.s > 0.6), 1 + (p.s > 0.6)); }
        else if (kind === "petals" || kind === "leaves") { p.y += 0.25 + p.s * 0.35; p.x += Math.sin(fr / 35 + p.p) * 0.6 + 0.3 + wnd; g.save(); g.translate(p.x, p.y); g.rotate(fr / 30 + p.p); g.fillStyle = kind === "petals" ? (p.s > 0.5 ? "rgba(255,200,215,.9)" : "rgba(255,240,245,.9)") : (p.s > 0.5 ? "rgba(220,160,60,.85)" : "rgba(150,170,60,.85)"); g.beginPath(); g.ellipse(0, 0, 2.4, 1.2, 0, 0, 7); g.fill(); g.restore(); }
        else if (kind === "float") { p.x += Math.sin(fr / 90 + p.p) * 0.25 + (p.s - 0.5) * 0.2; p.y += Math.cos(fr / 110 + p.p * 2) * 0.22; g.save(); g.translate(p.x, p.y); g.rotate(fr / 60 * (p.s - 0.5) + p.p); g.fillStyle = p.s > 0.7 ? "rgba(200,240,255,.55)" : p.s > 0.35 ? "rgba(255,220,150,.45)" : "rgba(180,190,210,.4)"; g.fillRect(-1, -1, p.s > 0.7 ? 2 : 3, p.s > 0.7 ? 2 : 1.5); g.restore(); if (p.y < -5) p.y = 204; }
        else if (kind === "fireflies") { p.x += Math.sin(fr / 50 + p.p) * 0.4; p.y += Math.cos(fr / 60 + p.p) * 0.3; const a = 0.4 + 0.5 * Math.sin(fr / 12 + p.p * 3); if (a > 0.2) { g.save(); g.globalCompositeOperation = "lighter"; glow(g, p.x, p.y, 5, "220,255,140", a * 0.7); g.restore(); g.fillStyle = `rgba(240,255,180,${a})`; g.fillRect(p.x, p.y, 1, 1); } }
        else if (kind === "sparks") { p.y -= 0.4 + p.s * 0.6; p.x += Math.sin(fr / 20 + p.p) * 0.4; g.fillStyle = `rgba(255,${150 + p.s * 80 | 0},80,${0.5 + p.s * 0.4})`; g.fillRect(p.x, p.y, 1, 1); if (p.y < -5) p.y = 205; }
        else { p.y += 0.05 + p.s * 0.05; p.x += Math.sin(fr / 80 + p.p) * 0.15; g.fillStyle = `rgba(255,230,180,${0.2 + p.s * 0.3})`; g.fillRect(p.x, p.y, 1, 1); }
        if (p.x > 340) p.x = -40; if (p.x < -50) p.x = 330; if (p.y > 205) p.y = -5;
      });
    }
    // ora del giorno della zona: cambia il colore della luce e accende le lanterne di sera
    function timeNow() { const sp = ZX.era && ZX.era.time ? ZX.era : ZX.spec; if (!sp || !sp.time) return "giorno"; const zr = ZONES[ZX.id]; return typeof sp.time === "function" ? safe(() => sp.time(zr ? stepOf(zr.ch) : 0, K), "giorno") : sp.time; }
    const TIME_FX = { alba: ["255,170,190", 0.16, "rgba(40,20,60,.10)"], tramonto: ["255,140,60", 0.2, "rgba(60,20,40,.14)"], notte: ["70,90,170", 0.0, "rgba(8,12,40,.48)"] };
    const HDON = () => !!(window.__hd2dSaga && window.__hd2dSaga.on); // la grafica HD-2D fa da sé luce, filtri d'epoca e sfocatura
    function mood(g, fr) {
      const R = ZX.rg, tod = timeNow(), tf = TIME_FX[tod], hd = HDON();
      if (tf && !hd) { if (tf[1]) { g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(${tf[0]},${tf[1] * 2.5})`; g.fillRect(0, 0, 320, 200); g.restore(); } g.fillStyle = tf[2]; g.fillRect(0, 0, 320, 200); }
      const lk = tod === "notte" ? 1.5 : tod === "tramonto" ? 1.1 : 0.8;
      g.save(); g.globalCompositeOperation = "lighter"; ZX.lights.forEach(([x, y, r, rgb, a]) => glow(g, x, y, r * (tod === "notte" ? 1.3 : 1), rgb, Math.min(1, a * lk))); g.restore(); ZX.lights.length = 0;
      if (tod === "notte" && !ZX.spec?.interior) for (let i = 0; i < 18; i++) { const tw = Math.sin(fr / 20 + i * 1.7) > 0.3; if (tw) { g.fillStyle = "rgba(255,255,230,.8)"; g.fillRect((i * 97) % 320, (i * 53) % 40, 1, 1); } }
      [].concat(R.fx || []).forEach((k) => k && particles(g, fr, k));
      if (cfg.mood) safe(() => cfg.mood(g, fr, K));
      if (ZX.era && ZX.era.filter && !hd) safe(() => filter(g, ZX.era.filter));
      if (R.tintA && !hd) { g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(${R.tint},${R.tintA * 2.2})`; g.fillRect(0, 0, 320, 200); g.restore(); }
      if (cfg.depthBlur !== false && !hd) safe(() => { // bordi sfocati (profondità, come nelle saghe HD-2D)
        const cv = g.canvas, cw = cv.width, chh = cv.height, s = chh / 200;
        if (!BLUR || BLUR.width !== cw || BLUR.height !== chh) { BLUR = document.createElement("canvas"); BLUR.width = cw; BLUR.height = chh; BLUR.g = BLUR.getContext("2d"); }
        const b = BLUR.g; b.clearRect(0, 0, cw, chh); b.filter = `blur(${1.2 * s}px)`; b.drawImage(cv, 0, 0); b.filter = "none";
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); [[0, 12, 0.8], [12, 12, 0.4], [188, 12, 0.8], [176, 12, 0.4]].forEach(([y, h, a]) => { g.globalAlpha = a; g.drawImage(BLUR, 0, y * s, cw, h * s, 0, y * s, cw, h * s); }); g.restore();
      });
      const vg = g.createRadialGradient(160, 100, 80, 160, 100, 210); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(5,5,10,${(R.dark || 0) + 0.12})`); g.fillStyle = vg; g.fillRect(0, 0, 320, 200);
      const e = fr - FX.enter;
      if (e >= 0 && e < 150 && FX.title) { // cartiglio con il nome del luogo
        const a = e < 20 ? e / 20 : e > 120 ? (150 - e) / 30 : 1; g.save(); g.globalAlpha = a; g.font = `bold 11px ${TH.font}`; const w = g.measureText(FX.title).width + 40, x = 160 - w / 2, y = 38;
        g.fillStyle = TH.paper; g.fillRect(x, y, w, 22); g.fillStyle = TH.accent; g.fillRect(x, y, 3, 22); g.fillRect(x + w - 3, y, 3, 22); g.fillStyle = TH.ink; g.textAlign = "center"; g.fillText(FX.title, 160, y + 15); g.textAlign = "left"; g.restore();
      }
    }

    // -------------------------------------------------------------- capitoli e zone
    const CHAPTERS = {}, ZONES = {}, COS = {}, PENDING = [], PLUG = arr(cfg.plugins);
    const PASS = Object.freeze({ pass: true }); // K.PASS: «qui risponde il capitolo prima»
    const zoneRec = () => (api ? ZONES[api.trZone()] || null : null);
    const bgNow = () => (zoneRec() && zoneRec().spec.bg) || BG0;
    const activeChapter = () => { const m = mem(), lim = chLimit(); let best = null; Object.keys(CHAPTERS).map(Number).sort((a, b) => a - b).forEach((n) => { if (n <= m.ch && n <= lim) best = CHAPTERS[n]; }); return best || CHAPTERS[1] || null; };
    const CAST_OK = (id) => !!(api && api.CAST && api.CAST[id]);
    const goalFull = () => { const c = activeChapter(); return c && c.goal ? T(c.goal(stepOf(c.n))) : ""; };
    // OBIETTIVI VAGHI (Impostazioni › Obiettivi, chiave ali-di-rondine.obiettivi = "vaghi" | "chiari"): si vede solo il contesto,
    // senza parentesi e punti cardinali; il «🧭 Dove vado?» del Menu costa GOAL_COST monete e svela l'obiettivo esatto fino al passo successivo
    const GOAL_COST = 10;
    const goalVagueOn = () => { try { return localStorage.getItem("ali-di-rondine.obiettivi") !== "chiari"; } catch (e) { return true; } };
    const goalKey = () => { const c = activeChapter(); return c ? c.n + ":" + stepOf(c.n) : ""; };
    const goalPaid = () => mem().goalPaid === goalKey();
    const goalVague = (g) => {
      let v = String(g).replace(/\s*\([^)]*\)/g, "").replace(/,?\s*\b(?:a|ad|verso|più a|sul lato|dal lato)\s+(?:nord|sud|est|ovest)(?:-(?:est|ovest))?\b/gi, "").replace(/\s+([.,:;!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
      const ss = v.match(/[^.!?]+[.!?]+/g) || [v];
      if (ss.length > 1 && ss[0].trim().length >= 12) v = ss[0].trim();
      return v;
    };
    const goalHidden = () => { const g = goalFull(); return !!g && goalVagueOn() && !goalPaid() && goalVague(g) !== g; };
    const goalNow = () => (goalHidden() ? goalVague(goalFull()) : goalFull());
    function goalBuy(back) {
      const g = goalFull(), have = bal();
      if (have < GOAL_COST) return say([["voce", `🧭 Ti servono ${GOAL_COST} monete per l'indizio esatto. Ne hai ${have}. Intanto: parla con la gente, guarda i cartelli, esplora.`]], back);
      safe(() => window.addCoins(-GOAL_COST)); mem().goalPaid = goalKey(); save(); refreshZone();
      say([["voce", `🧭 <b>Dove vado?</b> (−${GOAL_COST} monete)<br>${esc(g)}`]], back);
    }
    const chainFor = (zr) => { const m = mem(); return Object.keys(CHAPTERS).map(Number).filter((n) => n >= zr.ch && n <= m.ch).sort((a, b) => b - a).map((n) => CHAPTERS[n]); };
    function refreshZone() {
      const zr = zoneRec(); if (!zr) return;
      const c = CHAPTERS[zr.ch]; castHero();
      const s = stepOf(c.n), es = eraSpec(api.trZone()); let list = es ? (es.npcs ? es.npcs(s, K) : []) : zr.spec.npcs ? zr.spec.npcs(s, K) : [];
      chainFor(zr).slice().reverse().forEach((cc) => { const p = cc.n !== zr.ch && cc.patch && cc.patch[api.trZone()]; if (p && p.npcs) list = p.npcs(stepOf(cc.n), list); });
      arr(cfg.cameos).forEach((c) => { if (c.zone === api.trZone() && !list.some((n) => n.id === c.id) && safe(() => c.when(K), false)) list.push({ id: c.id, at: c.at, cameo: true }); });
      // IL GRUPPO: i compagni di cfg.party(K) camminano in fila dietro al Campione (non bloccano, ci si parla guardandoli)
      if (cfg.party && !zr.spec.noParty) arr(safe(() => cfg.party(K), [])).forEach((id, i) => { if (!list.some((n) => n.id === id)) { const p = api.trPos && api.trPos(); list.push({ id, ghost: true, follower: i, at: p ? [Math.floor(p[0] / TS), Math.floor((p[1] - 4) / TS)] : zr.spec.start }); } });
      zr.Z.npcs = list.filter((n) => CAST_OK(n.id));
      const hints = Object.assign({}, typeof zr.spec.hints === "function" ? zr.spec.hints(s) : zr.spec.hints || {}), gl = goalNow(), tip = typeof zr.spec.tip === "function" ? zr.spec.tip(s) : zr.spec.tip || "";
      [...new Set([...(zr.spec.areas || []).map((a) => a[4]), zr.spec.short])].forEach((k) => { if (k) hints[k] = (gl ? "Obiettivo: " + gl + (goalHidden() ? " (🧭 Dove vado? nel Menu: " + GOAL_COST + " monete)" : "") + " · " : "") + (tip ? tip + " " : "") + (hints[k] || ""); });
      zr.Z.hints = hints;
    }
    let soon = 0;
    const refreshSoon = () => { clearTimeout(soon); soon = setTimeout(() => safe(refreshZone), 0); };
    const done = () => { refreshZone(); api.trResume(); };
    function lines(ls, bg) { return ls.map((l) => api.L(l[0], T(l[1]), l[2] || bg || bgNow())); }
    function say(ls, then) { safe(() => arr(ls).forEach((l) => Array.isArray(l) && meet(l[0]))); api.trSay(lines(ls), typeof then === "function" ? then : done); }
    // PERSONAGGI DELLA SAGA: chi parla in un dialogo o in una scena viene «incontrato» e compare nella pagina Personaggi del menu
    const SCAST = [];
    function meet(id) { if (typeof id !== "string" || !SCAST.includes(id)) return; const m = mem(); if (m.met.includes(id)) return; m.met.push(id); save(); }
    // cosa dà il prossimo livello dei Rapporti (mostrato in Personaggi)
    function relHint(id) {
      const lv = relLv(id), sc = arr(BND.scenes && BND.scenes[id]), nx = sc.find((q) => !F.get("relsc_" + q.id));
      const prog = lv >= BND.max ? "Livello massimo." : `${relPts(id) - lv * BND.per}/${BND.per} al prossimo livello.`;
      if (!nx) return prog;
      return `${prog} ${nx.lv <= lv ? "🎁 Scena pronta: parlaci." : `🔒 Al livello ${nx.lv}: ${nx.prize || "una scena e un piccolo bonus"}.`}`;
    }
    function persone(back) {
      const m = mem(), B = window.__borgoApi || {}, C = api.CAST || {}, BIO = api.BIO || {}, met = SCAST.filter((id) => m.met.includes(id) && C[id]);
      if (!document.getElementById("scPersCss")) { const st = document.createElement("style"); st.id = "scPersCss"; st.textContent = `.scPers{position:fixed;inset:0;z-index:330;background:rgba(10,12,18,.97);color:#f4f0e4;font-family:system-ui,sans-serif;overflow:auto}.scPers .w{max-width:520px;margin:0 auto;padding:10px 12px 30px}.scPers .bar{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;background:rgba(10,12,18,.97);padding:6px 0}.scPers h2{margin:0;font:800 18px system-ui;color:var(--sc,#ffd23f)}.scPers .x{width:42px;height:42px;border-radius:8px;border:1px solid #556;background:#1c2232;color:#f4f0e4;font-size:16px}.scPers .sum{font-size:13px;opacity:.8;margin:4px 0 10px}.scPers .c{display:grid;grid-template-columns:64px 1fr;gap:10px;align-items:start;background:#161b28;border:1px solid #2c3446;border-left:3px solid var(--sc,#ffd23f);border-radius:10px;padding:8px;margin:8px 0}.scPers img,.scPers .ph{width:64px;height:64px;border-radius:8px;object-fit:cover;background:#0006;display:block}.scPers b{font-size:14px}.scPers p{margin:4px 0 0;font-size:12.5px;line-height:1.45;opacity:.9}.scPers .lock{opacity:.45}`; document.head.appendChild(st); }
      const ov = document.createElement("div"); ov.className = "scPers"; ov.style.setProperty("--sc", TH.accent || "#ffd23f");
      const card = (id) => { const img = safe(() => B.portraitImg && B.portraitImg(id), null), c = C[id], rel = BND ? `<div style="color:#fb7185;font-size:13px;letter-spacing:2px;margin-top:4px">${"♥".repeat(relLv(id))}${"♡".repeat(BND.max - relLv(id))} <span style="letter-spacing:0;font-size:11px;color:#fda4af">${esc(BND.names[relLv(id)] || "")}</span><div style="letter-spacing:0;font-size:11px;color:#fecdd3;margin-top:2px">${esc(relHint(id))}</div></div>` : ""; return `<div class="c">${img ? `<img alt="" src="${img}">` : `<span class="ph"></span>`}<div><b>${esc(c.name || id)}</b>${rel}<p>${esc(BIO[id] || "")}</p></div></div>`; };
      const left = SCAST.length - met.length;
      ov.innerHTML = `<div class="w"><div class="bar"><h2>👥 Personaggi · ${esc(TITLE)}</h2><button type="button" class="x" aria-label="Chiudi">✕</button></div><p class="sum">Incontrati: ${met.length} su ${SCAST.length}. Gli altri compaiono quando ci parli.</p>${BND ? `<p class="sum">♥ Rapporti: salgono con regali (🎒 Zaino), aiuti e risposte gentili. Ogni livello sblocca una scena con un premio: parla di nuovo al personaggio.</p>` : ""}${met.map(card).join("")}${left ? `<div class="c lock"><span class="ph"></span><div><b>??? × ${left}</b><p>Personaggi che non hai ancora incontrato.</p></div></div>` : ""}</div>`;
      ov.querySelector(".x").onclick = () => { ov.remove(); back(); };
      document.body.appendChild(ov);
    }
    // SCELTE A TEMPO: ask(chi, domanda, opzioni, sfondo, { secs, def }) mostra una barra che si svuota; se non scegli in tempo,
    // vale l'opzione numero «def» (di solito il silenzio, o l'esitazione). K.timedFire() la fa scattare subito (per i test).
    let TIMED = null;
    function ask(who, prompt, opts, bg, tm) {
      if (opts.some((q) => q.big) && opts.filter((q) => !q.disabled).length >= 2) { // scelta importante: la ricordiamo per lo schema delle scelte
        const ch = (activeChapter() || {}).n || 1, lab = opts.map((q) => String(T(q.label)).replace(/<[^>]*>/g, "")), key = String(hash(ch + "|" + String(prompt).slice(0, 80)));
        const pre = { st: Object.assign({}, mem().st), flags: Object.assign({}, mem().flags), step: mem().step[ch] | 0, zone: mem().zone || "" }; 
        opts = opts.map((q, i) => (q.fn && !q.disabled ? Object.assign({}, q, { fn: () => { const m = mem(); m.choices = (m.choices || []).filter((x) => x.k !== key); m.choices.push({ c: ch, k: String(key).slice(0, 12), q: String(T(prompt)).replace(/<[^>]*>/g, "").slice(0, 140), o: lab.slice(0, 6), p: Math.min(i, 5), s: pre }); if (m.choices.length > 60) m.choices.shift(); m.choices.forEach((x, j) => { if (x.s && j < m.choices.length - 25) delete x.s; }); save(); q.fn(); const rec = m.choices.find((x) => x.k === String(key).slice(0, 12)); const eff = () => { if (!rec) return; const cur = mem().st, d = Object.keys(STATS).filter((z) => STATS[z][3] && (cur[z] | 0) !== (pre.st[z] | 0)).map((z) => `${STATS[z][3]} ${(cur[z] | 0) - (pre.st[z] | 0) > 0 ? "+" : ""}${(cur[z] | 0) - (pre.st[z] | 0)}`).join(", "); if (d !== rec.d) { rec.d = d; save(); } }; eff(); setTimeout(eff, 6000); } }) : q));
      }
      meet(who); if (TIMED) { clearInterval(TIMED.iv); TIMED = null; }
      const tok = {}; const wrap = (o) => (o.fn ? () => { if (TIMED && TIMED.tok === tok) { clearInterval(TIMED.iv); TIMED = null; } if (o.big) SFX.choice(); o.fn(); } : o.fn);
      api.trAsk(who, esc(T(prompt)).replace(/\n/g, "<br>"), opts.map((o) => ({ label: T(o.label), sub: o.sub ? T(o.sub) : undefined, cls: o.cls || "", disabled: !!o.disabled, fn: wrap(o) })), bg || bgNow());
      if (!tm || !tm.secs) return;
      const def = opts[tm.def == null ? opts.length - 1 : tm.def], t0 = Date.now(), ms = tm.secs * 1000;
      const fire = () => { if (!TIMED || TIMED.tok !== tok) return; clearInterval(TIMED.iv); TIMED = null; const bar = document.getElementById("scTimer"); if (bar) bar.remove(); SFX.choice && SFX.choice(); def.fn(); };
      setTimeout(() => { const ch = document.getElementById("choices"); if (!ch || !TIMED || TIMED.tok !== tok) return; let bar = document.getElementById("scTimer"); if (!bar) { bar = document.createElement("div"); bar.id = "scTimer"; bar.style.cssText = "grid-column:1/-1;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:2px 0 4px"; bar.innerHTML = '<i style="display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff5a3a,#ffd23f);transition:width .2s linear"></i>'; ch.prepend(bar); } }, 30);
      TIMED = { tok, fire, iv: setInterval(() => { if (Date.now() - t0 > 500 && !document.getElementById("scTimer")) { clearInterval(TIMED.iv); TIMED = null; return; } const left = 1 - (Date.now() - t0) / ms, i = document.querySelector("#scTimer i"); if (i) i.style.width = Math.max(0, left * 100) + "%"; if (left <= 0) fire(); }, 100) };
    }
    function reward(key, o) {
      const msg = [];
      once(key, () => { if (o.coins) { const n = coinsGive(Math.round(o.coins * (DIFFS[mem().diff] || DIFFS.normale).coins)); if (n) msg.push(`+${n} monete`); } (o.cos ? [].concat(o.cos) : []).forEach((id) => { const c = api.COSM && api.COSM[id] && safe(() => api.bCos(id), false) ? api.COSM[id].label : null; if (c) msg.push(`Nuovo in guardaroba: ${c}`); }); });
      return msg;
    }
    function setTiles(x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (ZX.map && ZX.map[y] && x >= 0 && x < ZX.map[y].length) { ZX.map[y][x] = ch; if (isFloor(ch) && ZX.under && ZX.under[y]) ZX.under[y][x] = ch; } }
    function go(zid, tx, ty) { const tr = api.trRec(); tr.pos[zid] = [tx * TS + 8, ty * TS + 12]; enterZone(zid); }
    function enterZone(zid) {
      pickZone(zid); const zr = ZONES[zid]; if (!zr) return;
      const m = mem(); m.zone = zid; m.last = Date.now(); save();
      castHero(); api.trRec().seen[zid] = true;
      FX.enter = frNow(); FX.title = zr.spec.short;
      PLUG.forEach((p) => p.enter && safe(() => p.enter(zid, zr.spec, K)));
      if (zr.spec.onEnter) safe(() => zr.spec.onEnter(K));
      api.trGo(zid); refreshZone();
      if (!m.intro[zid]) { m.intro[zid] = 1; save(); if (zr.spec.intro && zr.spec.intro.length) return say(zr.spec.intro, done); }
    }

    // -------------------------------------------------------------- bauli, riposo, diario
    const chestKey = (zid, tx, ty) => `x_${zid}_${tx}_${ty}`;
    function learnLore(id, quiet) { const m = mem(); if (!LORE[id] || m.lore.includes(id)) return false; m.lore.push(id); save(); if (!quiet) SFX.ding(); return true; }
    function openChest(zid, tx, ty, def) {
      const k = chestKey(zid, tx, ty);
      if (F.is(k)) return say([["voce", (cfg.texts && cfg.texts.chestEmpty) || "Il baule è vuoto."]]);
      F.set(k, true); SFX.chest();
      const msg = def && def.cos ? reward("chest:" + k, { cos: def.cos }) : [];
      if (def && def.coins) { const n = coinsGive(def.coins); if (n) msg.unshift(`+${n} monete`); }
      if (def && def.lore) learnLore(def.lore, true);
      say([["voce", `${(cfg.texts && cfg.texts.chestOpen) || "Apri il baule."} ${def && def.text ? def.text + " " : ""}${msg.length ? "<b>" + msg.join(" · ") + "</b>" : ""}${def && def.lore && LORE[def.lore] ? ` · Nel ${esc(JN().toLowerCase())}: «${LORE[def.lore].t}».` : ""}`]]);
    }
    const REST = Object.assign({ ch: "s", label: "Riposa", text: "Ti fermi un momento. (Il gioco salva da solo: qui puoi rileggere il diario.)" }, obj(cfg.rest));
    function rest(back) {
      SFX.rest(); refreshZone();
      ask("voce", REST.text, [{ label: JN(), cls: "hot", fn: () => journal(() => rest(back), true) }, { label: "Riprendi il cammino", fn: back || done }]);
    }
    const JN = () => (cfg.journal && cfg.journal.name) || "Il Diario";
    const BOND_TXT = (v) => (v >= 5 ? "fortissimo" : v >= 3 ? "forte" : v >= 1 ? "c'è" : v <= -3 ? "incrinato" : "nessuno");
    function journalHtml() {
      if (cfg.journal && cfg.journal.html) return cfg.journal.html(K);
      const m = mem(), h0 = hero() || { name: "Campione", num: 9 };
      const stats = Object.keys(STATS).filter((k) => STATS[k][3]).map((k) => `${esc(STATS[k][3])}: ${BOND_TXT(m.st[k])}`).join(" · ");
      const lore = Object.keys(LORE).map((k) => (m.lore.includes(k) ? `• <b>${esc(LORE[k].t)}</b><br><span style="color:var(--dim)">${esc(T(LORE[k].d))}</span>` : "<span style='color:var(--dim)'>• ???</span>")).join("<br>");
      return `<b>${esc(h0.name)}</b> · n. ${esc(h0.num)}${stats ? "<br>" + stats : ""}<br><br><b>Pagine</b> (${m.lore.length}/${Object.keys(LORE).length})<br>${lore || "<span style='color:var(--dim)'>Niente, per ora.</span>"}<br><br><b>Finali</b><br>${endingsHtml()}`;
    }
    function endingsHtml() { const m = mem(); return Object.keys(ENDINGS).map((k) => (m.ends.includes(k) ? `✓ <b>${esc(ENDINGS[k][0])}</b> <span style="color:var(--dim)">${esc(ENDINGS[k][1])}</span>` : `<span style='color:var(--dim)'>• ??? ${ENDINGS[k][2] ? "· " + esc(ENDINGS[k][2]) : ""}</span>`)).join("<br>"); }
    // ripartire da una scelta precisa: stato com'era un attimo prima di sceglierla
    function rewindToChoice(x) {
      const m = mem(); if (!x || !x.s) return false; const n = x.c;
      m.st = Object.assign({}, x.s.st); m.flags = Object.assign({}, x.s.flags);
      m.step[n] = x.s.step | 0; delete m.done[n]; m.max = Math.max(m.max || 1, m.ch, n);
      const at = m.choices.indexOf(x); m.choices = m.choices.slice(0, at >= 0 ? at : m.choices.length);
      m.ch = n; m.zone = x.s.zone || ""; save(); return true;
    }
    function choiceMenu(back, inZone) {
      const m = mem(), l = (m.choices || []).filter((x) => x.s).slice(-10).reverse();
      const show = (html, opts) => (inZone ? api.trAsk("voce", html, opts, bgNow()) : api.scene(BG0, "voce", html, opts, JN()));
      const opts = l.map((x) => ({ label: (x.q.length > 56 ? x.q.slice(0, 54) + "…" : x.q), sub: `Capitolo ${x.c} · hai scelto: ${x.o[x.p] || ""}`.slice(0, 90), fn: () => show(`<b>Rivivere questa scelta?</b><br>${esc(x.q)}<br><span style="color:var(--dim)">Torni a un attimo prima, con le statistiche di allora. Da qui in poi le scelte successive si rifanno. Finali trovati, monete e cosmetici restano tuoi.</span>`, [{ label: "Sì, riparti da qui", cls: "hot", fn: () => { rewindToChoice(x); continueStory(); } }, { label: "◂ Indietro", fn: () => choiceMenu(back, inZone) }]) }));
      opts.push({ label: "◂ Indietro", fn: () => journal(back, inZone) });
      show(`<b>Rivivi una scelta</b><br><span style="color:var(--dim)">Le ultime scelte importanti, dalla più recente.</span>`, opts);
    }
    // schema delle scelte (alla Detroit): per capitolo, cosa hai deciso e le strade che non hai preso
    function choicesHtml() {
      const m = mem(), l = m.choices || []; if (!l.length) return "";
      let out = "<br><br><b>Schema delle scelte</b>";
      const maxCh = isDossierEnabled() ? Math.max(BASE, ...Object.keys(CHAPTERS).map(Number)) : BASE;
      for (let n = 1; n <= maxCh; n++) {
        const cs = l.filter((x) => x.c === n); if (!cs.length) continue;
        out += `<br><span style="color:var(--dim)">Capitolo ${n}${CHAPTERS[n] ? " · " + esc(CHAPTERS[n].title) : ""}</span>`;
        cs.forEach((x) => { out += `<br>• ${esc(x.q.length > 90 ? x.q.slice(0, 88) + "…" : x.q)}` + x.o.map((t, i) => `<br>&nbsp;&nbsp;${i === x.p ? "<b>▶ " + esc(t) + "</b>" + (x.d ? ` <span style="color:var(--dim)">(${esc(x.d)})</span>` : "") : `<span style="color:var(--dim)">▷ ${esc(t)}</span>`}`).join(""); });
      }
      return out + `<br><span style="color:var(--dim)">▷ = strade non prese. Per provarle: Capitoli → rigioca.</span>`;
    }
    function journal(back, inZone) {
      const html = journalHtml() + (CRW ? CRW.html() : "") + (PLN ? PLN.html() : "") + (BLB ? BLB.html() : "") + (PRS ? PRS.html() : "") + (SCR ? SCR.html() : "") + (RIT ? RIT.html() : "") + (BLD ? BLD.html() : "") + (RCL ? RCL.html() : "") + (PRK ? PRK.html() : "") + (BRD ? BRD.html() : "") + (DDC ? DDC.html() : "") + (DOS ? DOS.html() : "") + (RTE ? RTE.html() : "") + (CAT ? CAT.html() : "") + (STM ? STM.html() : "") + (WGT ? WGT.html() : "") + (RAD ? RAD.html() : "") + choicesHtml() + cluesHtml() + questsHtml();
      const jb = (DDC && DDC.total() ? [{ label: `${DDC.faces && cfg.deduce.icon || "📓"} ${cfg.deduce.name || "Il Taccuino"} · ${DDC.count()}/${DDC.total()}`, sub: "Chi è chi: volti, nomi e destini", fn: () => DDC.open(() => journal(back, inZone), inZone) }] : []).concat(RAD ? [{ label: `${RAD.icon} ${RAD.name} · ${RAD.freq().toFixed(1)} MHz`, sub: "Ruota la manopola e intercetta segnali", fn: () => RAD.open(() => journal(back, inZone), inZone) }] : []).concat(BLB ? [{ label: `${BLB.icon} ${BLB.name}`, sub: BLB.statusTxt(), fn: () => BLB.open(() => journal(back, inZone), inZone) }] : []).concat(PRS ? [{ label: `${PRS.icon} ${PRS.name}`, sub: PRS.statusTxt(), fn: () => PRS.open(() => journal(back, inZone), inZone) }] : []).concat(DOS ? Object.keys(DOS.cases).filter((c) => DOS.list(c).length).map((c) => ({ label: "🗂️ Dossier · " + DOS.cases[c].t, sub: "Confronta prove e testimonianze", fn: () => DOS.open(c, () => journal(back, inZone), inZone) })) : []).concat(CAT && CAT.list().length ? [{ label: "🃏 Album", sub: `${CAT.team().length}/${CAT.max} in squadra`, fn: () => CAT.open(() => journal(back, inZone), inZone) }] : []).concat(CRW && CRW.count() ? [{ label: "⚔️ Schiera la compagnia", sub: `${CRW.field().length}/${CRW.max} in squadra`, fn: () => CRW.pick(() => journal(back, inZone), inZone) }] : []).concat((mem().choices || []).some((x) => x.s) ? [{ label: "↩ Rivivi una scelta", sub: "Ripartire da un bivio con le statistiche di allora", fn: () => choiceMenu(back, inZone) }] : []).concat([{ label: "◂ Indietro", fn: back }]);
      if (inZone) return api.trAsk("voce", html, jb, bgNow());
      api.scene(BG0, "voce", html, jb, JN());
    }
    function finishChapter(n, ending) {
      const m = mem(); m.done[n] = String(ending || "ok").slice(0, 24);
      const curMax = chLimit(); // i Dossier si aprono solo con l'opzione attiva e 2 finali trovati
      if (m.ch <= n && n < curMax && CHAPTERS[n + 1]) m.ch = n + 1;
      if (n < curMax && CHAPTERS[n + 1]) takeSnap(n + 1);
      m.max = Math.max(m.max || 1, m.ch, Math.min(n + 1, curMax));
      save(); SFX.end();
    }

    // -------------------------------------------------------------- zone sul motore TRZ
    // PERSONAGGI CHE CAMMINANO: un PNG con route: [[x,y], [x,y], …] gira per la zona (speed, pause). Si ferma e si gira
    // verso il Campione quando gli passi accanto, così ci si può sempre parlare. La posizione resta anche cambiando capitolo.
    const WALK = {};
    function walkTick(zid) {
      const zr = ZONES[zid]; if (!zr || !zr.Z.npcs) return null; const me = api.trPos && api.trPos();
      zr.Z.npcs.forEach((n) => {
        if (!Array.isArray(n.route) || n.route.length < 2) return;
        const k = zid + ":" + n.id, w = WALK[k] || (WALK[k] = { x: n.route[0][0] * TS + 8, y: n.route[0][1] * TS + 12, i: 1, wait: 0, ph: 0 });
        const near = !n.guard && me && Math.hypot(me[0] - w.x, me[1] - w.y) < 28;
        if (near) { n.walk = 0; n.face = Math.abs(me[0] - w.x) > Math.abs(me[1] - w.y) ? (me[0] < w.x ? "left" : "right") : me[1] < w.y ? "up" : "down"; }
        else if (w.wait > 0) { w.wait--; n.walk = 0; }
        else {
          const tg = n.route[w.i % n.route.length], tx = tg[0] * TS + 8, ty = tg[1] * TS + 12, dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy), sp = n.speed || 0.45;
          if (d <= sp) { w.x = tx; w.y = ty; w.i++; w.wait = n.pause == null ? 50 : n.pause; n.walk = 0; }
          else { w.x += (dx / d) * sp; w.y += (dy / d) * sp; n.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; w.ph += 0.18; n.walk = w.ph; }
        }
        n.px = w.x; n.py = w.y; n.at = [Math.floor(w.x / TS), Math.floor((w.y - 4) / TS)];
      });
      return null;
    }
    // GUARDIE (furtivo): un PNG con guard: { range: caselle (4), cone: mezzo angolo (0.55), turn: fotogrammi per girarsi (se è fermo) }
    // guarda davanti a sé con un cono di vista (fermato dai muri). Se il Campione ci resta dentro per un attimo, viene visto:
    // torna a spec.sneakStart (o all'inizio della zona) e si chiama spec.onSeen(K, guardia). Non ti vede chi sta su una tessera
    // di spec.hide (casse, ombre, cespugli) e, nelle zone con il buio (spec.buio), ti vede solo da metà distanza se non sei alla luce.
    const GUARD = { zid: "", seen: 0, cool: 0, who: null };
    const DIRS = ["down", "left", "up", "right"], FACE_A = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
    function guardPos(n) { return n.px != null ? [n.px, n.py] : [n.at[0] * TS + 8, n.at[1] * TS + 12]; }
    function blocks(c) { return c === undefined || c === null || c === "y" || SOLID.includes(c) || "~#TSGMORWLNHBDW".includes(c); }
    function sight(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 5); for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 - 6 + ((y1 - y0) * i) / n; if (blocks(at(Math.floor(x / TS), Math.floor(y / TS)))) return false; } return true; }
    function guardsOf(zid) { const zr = ZONES[zid]; return zr && zr.Z.npcs ? zr.Z.npcs.filter((n) => n.guard && n.at) : []; }
    function inDark(spec, px, py) {
      const a = typeof spec.buio === "function" ? +safe(() => spec.buio(K), 0) : +spec.buio || 0; if (a < 0.3) return false;
      const L = spec.luci ? arr(safe(() => spec.luci(K), [])) : []; return !L.some(([tx, ty, r]) => Math.hypot(px - (tx * TS + 8), py - (ty * TS + 8)) < (r || 3) * TS * 0.7);
    }
    function guardTick(zid, spec, px, py) {
      if (ALR && ALR_Z.zid !== zid) { ALR_Z.zid = zid; if (alLv() > 0 && ALR.decay !== false) ALERT.add(-1); }
      const gs = guardsOf(zid); if (!gs.length || window.__noGuards) return null; const G = GUARD; if (G.zid !== zid) { G.zid = zid; G.seen = 0; G.cool = 40; }
      gs.forEach((n) => { if (n.guard.turn && !(Array.isArray(n.route) && n.route.length > 1)) n.face = DIRS[Math.floor(frNow() / n.guard.turn) % 4]; n.__alert = 0; });
      if (G.cool > 0) { G.cool--; return null; }
      const hid = (spec.hide && spec.hide.includes(at(Math.floor(px / TS), Math.floor((py - 4) / TS)))) || (cfg.hiding && safe(() => cfg.hiding(K), false)), dark = inDark(spec, px, py);
      let by = null;
      if (!hid) gs.forEach((n) => {
        const [gx, gy] = guardPos(n), dx = px - gx, dy = py - gy, d = Math.hypot(dx, dy), range = (n.guard.range || 4) * TS * (dark ? 0.5 : 1) * alMul();
        if (d > range) return; let da = Math.atan2(dy, dx) - (FACE_A[n.face || "down"] || 0); while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        if (Math.abs(da) > (n.guard.cone || 0.55) && d > 12) return; if (!sight(gx, gy, px, py)) return; by = n;
      });
      if (by) { G.seen++; by.__alert = G.seen; G.who = by; if (G.seen === 1) safe(() => tone(520, 0.08, "square", 0.03)); }
      else G.seen = Math.max(0, G.seen - 2);
      if (G.seen > 22) {
        G.seen = 0; G.cool = 70; const back = spec.sneakStart || spec.start || [1, 1], who = G.who; if (ALR) ALERT.add(1);
        safe(() => tone(220, 0.35, "sawtooth", 0.05)); GUARD.caught = (GUARD.caught | 0) + 1;
        setTimeout(() => safe(() => (spec.onSeen ? spec.onSeen(K, who) : say([["voce", (cfg.texts && cfg.texts.seen) || "Ti hanno visto! Torni indietro, nell'ombra, e riprovi."]], done))), 0);
        return [back[0] * TS + 8, back[1] * TS + 12];
      }
      return null;
    }
    // il cono di vista disegnato a raggi (si ferma sui muri): giallo, rosso quando ti sta vedendo
    // punto della mappa → schermo, in Classica o in HD-2D (up = altezza in pixel)
    const scr = (x, y, cx, cy, up) => (HDON() ? window.__hd2dSaga.proj(x, y, up || 0) : [x - cx, y - cy - (up || 0)]);
    function guardDraw(g, zid, cx, cy) {
      const gs = guardsOf(zid); if (!gs.length) return;
      gs.forEach((n) => {
        const [gx, gy] = guardPos(n), fa = FACE_A[n.face || "down"] || 0, cone = n.guard.cone || 0.55, range = (n.guard.range || 4) * TS * alMul(), alert = n.__alert || 0, N = 14;
        const [ox, oy] = scr(gx, gy - 6, cx, cy), [ex, ey] = scr(gx, gy, cx, cy, 26);
        g.save(); g.beginPath(); g.moveTo(ox, oy);
        for (let i = 0; i <= N; i++) { const a = fa - cone + (cone * 2 * i) / N; let r = 6; while (r < range && !blocks(at(Math.floor((gx + Math.cos(a) * r) / TS), Math.floor((gy - 6 + Math.sin(a) * r) / TS)))) r += 4; g.lineTo(...scr(gx + Math.cos(a) * r, gy - 6 + Math.sin(a) * r, cx, cy)); }
        g.closePath(); const gr = g.createRadialGradient(ox, oy, 4, ox, oy, range);
        const col = alert ? "255,70,50" : "255,230,120"; gr.addColorStop(0, `rgba(${col},${alert ? 0.42 : 0.26})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fill(); g.restore();
        if (alert > 6) { g.font = "900 12px system-ui"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#111"; g.strokeText("!", ex, ey); g.fillStyle = alert > 14 ? "#ff4a3a" : "#ffd23f"; g.fillText("!", ex, ey); }
      });
    }
    // DIORAMA (cfg.diorama o spec.diorama): effetto «tilt-shift», come un plastico fotografato da vicino. Il bordo in alto e
    // quello in basso si sfocano piano, il centro resta nitido; sopra, una luce calda morbida. Si spegne con spec.diorama = false.
    let DIO = null;
    function diorama(g, spec) {
      const on = spec.diorama != null ? spec.diorama : cfg.diorama; if (!on || HDON()) return;
      const c = g.canvas, w = c.width, h = c.height; if (!w || !h) return;
      DIO = DIO || document.createElement("canvas"); if (DIO.width !== w || DIO.height !== h) { DIO.width = w; DIO.height = h; }
      const a = DIO.getContext("2d"); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.clearRect(0, 0, w, h);
      a.filter = `blur(${Math.max(1, (w / 320) * 1.7)}px)`; a.drawImage(c, 0, 0); a.filter = "none";
      a.globalCompositeOperation = "destination-in"; const gr = a.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.24, "rgba(0,0,0,0)"); gr.addColorStop(0.74, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); a.fillStyle = gr; a.fillRect(0, 0, w, h);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(DIO, 0, 0); g.globalCompositeOperation = "soft-light"; const lg = g.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.35, w * 0.7); lg.addColorStop(0, "rgba(255,235,190,.5)"); lg.addColorStop(1, "rgba(60,40,20,.25)"); g.fillStyle = lg; g.fillRect(0, 0, w, h); g.restore();
    }
    // TUBI PNEUMATICI (spec.tubes): ogni tubo è { at: [tx, ty] la stazione (una tessera solida da usare con l'azione), path: [[tx, ty], …]
    // le caselle che il tubo attraversa (anche sopra case, acqua e muri), out: [tx, ty] dove si scende (camminabile), when(K) → aperto?,
    // shut: la frase se è chiuso, arrive(K) all'arrivo, speed (pixel per fotogramma, 3.2) }. Il Campione vola in una capsula di vetro e la
    // visuale lo segue; i tubi si disegnano sopra la zona, trasparenti, con le capsule degli altri che corrono avanti e indietro.
    // K.tubeRide(zid, i) fa partire un viaggio da codice, K.tubeBusy() dice se sei in viaggio.
    const TUBE = { zid: "", pts: null, d: 0, L: 0, tube: null };
    const plen = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
    function alongP(p, d) { for (let i = 1; i < p.length; i++) { const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= s) { const k = s ? d / s : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } d -= s; } return p[p.length - 1].slice(); }
    const tubePts = (t) => [t.at].concat(arr(t.path), [t.out]).map(([x, y]) => [x * TS + 8, y * TS + 12]);
    function tubeRide(zid, i) {
      const zr = ZONES[zid], t = zr && arr(zr.spec.tubes)[i]; if (!t || TUBE.pts) return false;
      if (t.when && !safe(() => t.when(K), false)) { say([["voce", t.shut || "Il tubo è chiuso."]], done); return false; }
      const p = tubePts(t); TUBE.zid = zid; TUBE.pts = p; TUBE.d = 0; TUBE.L = plen(p); TUBE.tube = t; TUBE.t0 = frNow();
      safe(() => { noise(0.5, 0.04, 900); tone(260, 0.5, "sine", 0.05, 0, 900); }); return true;
    }
    function tubeTick(zid) {
      if (!TUBE.pts) return null; if (TUBE.zid !== zid) { TUBE.pts = null; return null; }
      TUBE.d += TUBE.tube.speed || 3.2;
      if (TUBE.d >= TUBE.L) { const t = TUBE.tube, q = TUBE.pts[TUBE.pts.length - 1].slice(); TUBE.pts = null; safe(() => tone(820, 0.16, "triangle", 0.05, 0, 420)); if (t.arrive) setTimeout(() => safe(() => t.arrive(K)), 0); return q; }
      return alongP(TUBE.pts, TUBE.d);
    }
    function tubeDraw(g, zid, cx, cy) {
      const zr = ZONES[zid], ts = zr && arr(zr.spec.tubes); if (!ts || !ts.length) return; const f = frNow();
      ts.forEach((t, k) => {
        const p = tubePts(t).map(([x, y]) => scr(x, y, cx, cy, 10)), open = !t.when || safe(() => t.when(K), false);
        const path = () => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
        g.save(); g.lineJoin = "round"; g.lineCap = "round";
        path(); g.strokeStyle = "rgba(10,20,40,.35)"; g.lineWidth = 11; g.stroke();
        path(); g.strokeStyle = open ? "rgba(170,230,255,.32)" : "rgba(150,150,170,.3)"; g.lineWidth = 9; g.stroke();
        path(); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1.5; g.setLineDash([10, 6]); g.lineDashOffset = -f * 0.6; g.stroke(); g.setLineDash([]);
        // le fasce di ottone ogni tanto, e le capsule degli altri che corrono
        const L = plen(p); for (let d = 12; d < L; d += 26) { const [x, y] = alongP(p, d); g.fillStyle = "#c8a040"; g.fillRect(x - 1.5, y - 5, 3, 10); }
        if (open && L > 40) for (let c = 0; c < 2; c++) { const d = ((f * 1.6 + c * L * 0.5 + k * 37) % (L * 2)), dd = d > L ? L * 2 - d : d, [x, y] = alongP(p, dd); g.fillStyle = c ? "#ffd23f" : "#ff8a5a"; g.beginPath(); g.ellipse(x, y, 4, 3, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(x - 2, y - 2, 2, 1); }
        g.restore();
      });
      // la capsula del Campione: vetro e una scia di bolle d'aria
      if (TUBE.pts && TUBE.zid === zid) { const [x, y] = alongP(TUBE.pts, TUBE.d).map((v, i) => v - (i ? cy + 12 : cx)); g.save(); g.fillStyle = "rgba(200,240,255,.35)"; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - 4, 10, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(x - 6, y - 12, 3, 6); for (let i = 1; i < 6; i++) { const [bx, by] = alongP(TUBE.pts, Math.max(0, TUBE.d - i * 7)); g.beginPath(); g.arc(bx - cx, by - cy - 12 + Math.sin(f / 3 + i) * 2, 1.6 - i * 0.2, 0, 7); g.stroke(); } g.restore(); }
    }
    const TRAIL = { zid: "", pts: [] };
    function followTick(zid) {
      const zr = ZONES[zid], me = api.trPos && api.trPos(); if (!zr || !zr.Z.npcs || !me) return null;
      const fol = zr.Z.npcs.filter((n) => n.ghost); if (!fol.length) return null;
      if (TRAIL.zid !== zid || !TRAIL.pts.length || Math.hypot(me[0] - TRAIL.pts[0][0], me[1] - TRAIL.pts[0][1]) > 40) { TRAIL.zid = zid; TRAIL.pts = [[me[0], me[1]]]; }
      const moved = Math.hypot(me[0] - TRAIL.pts[0][0], me[1] - TRAIL.pts[0][1]) >= 1.2; if (moved) { TRAIL.pts.unshift([me[0], me[1]]); if (TRAIL.pts.length > 90) TRAIL.pts.length = 90; }
      fol.forEach((n) => {
        const i = Math.min(TRAIL.pts.length - 1, (n.follower + 1) * 11), p = TRAIL.pts[i], q = TRAIL.pts[Math.max(0, i - 3)];
        n.px = p[0]; n.py = p[1]; n.at = [Math.floor(p[0] / TS), Math.floor((p[1] - 4) / TS)];
        if (moved && i > 0) { const dx = q[0] - p[0], dy = q[1] - p[1]; if (Math.abs(dx) + Math.abs(dy) > 0.5) n.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; n.wph = (n.wph || 0) + 0.25; n.walk = n.wph; } else n.walk = 0;
      });
      return null;
    }
    const GRV = { zid: "", x: 0, y: 0, vx: 0, vy: 0, ang: 0, mode: "" };
    function gravOf(spec, chN, zid) { const es = zid ? eraSpec(zid) : null, g = es && es.gravity !== undefined ? es.gravity : spec.gravity; return String((typeof g === "function" ? safe(() => g(K, stepOf(chN)), "") : g) || ""); }
    function gravFree(x, y) { for (const [ox, oy] of [[-5, -4], [5, -4], [-5, 2], [5, 2]]) { const c = at(Math.floor((x + ox) / TS), Math.floor((y + oy) / TS)); if (c === undefined || c === null || SOLID.includes(c) || "~#TSGMORWLNHBDW".includes(c)) return false; } return true; }
    function gravTick(zid, spec, chN, px, py) {
      const G = GRV, mode = gravOf(spec, chN, zid); G.mode = mode;
      if (G.zid !== zid || Math.hypot(px - G.x, py - G.y) > 6) { G.zid = zid; G.x = px; G.y = py; G.vx = G.vy = 0; }
      const flip = /flip/.test(mode), zero = /zero/.test(mode);
      if (!flip && !zero) { G.x = px; G.y = py; return null; }
      const k = (api.trKeys && api.trKeys()) || {}; let ix = (k.right ? 1 : 0) - (k.left ? 1 : 0), iy = (k.down ? 1 : 0) - (k.up ? 1 : 0);
      if (flip) { ix = -ix; iy = -iy; } if (ix && iy) { ix *= 0.72; iy *= 0.72; }
      if (flip && (ix || iy) && api.trFace) api.trFace(ix && !iy ? (ix > 0 ? "right" : "left") : iy > 0 ? "down" : "up");
      if (zero) { G.vx = G.vx * 0.965 + ix * 1.5 * 0.035 * 1.6; G.vy = G.vy * 0.965 + iy * 1.5 * 0.035 * 1.6; const v = Math.hypot(G.vx, G.vy); if (v > 2.2) { G.vx *= 2.2 / v; G.vy *= 2.2 / v; } }
      else { G.vx = ix * 1.5; G.vy = iy * 1.5; }
      if (gravFree(G.x + G.vx, G.y)) G.x += G.vx; else G.vx = zero ? -G.vx * 0.5 : 0;
      if (gravFree(G.x, G.y + G.vy)) G.y += G.vy; else G.vy = zero ? -G.vy * 0.5 : 0;
      return [G.x, G.y];
    }
    // la visuale ruota quando la gravità è girata (animata, così si vede il «giro»)
    function gravView(g) {
      const want = /flip/.test(GRV.mode) && GRV.zid === ZX.id ? Math.PI : 0; GRV.ang += (want - GRV.ang) * 0.08; if (Math.abs(want - GRV.ang) < 0.01) GRV.ang = want;
      if (GRV.ang < 0.01) return;
      const cv = g.canvas; if (!GRV.cv || GRV.cv.width !== cv.width || GRV.cv.height !== cv.height) { GRV.cv = document.createElement("canvas"); GRV.cv.width = cv.width; GRV.cv.height = cv.height; }
      const t = GRV.cv.getContext("2d"); t.clearRect(0, 0, cv.width, cv.height); t.drawImage(cv, 0, 0);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#05060c"; g.fillRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height / 2); g.rotate(GRV.ang); g.drawImage(GRV.cv, -cv.width / 2, -cv.height / 2); g.restore();
    }
    // BUIO E LUCI (luce dinamica): spec.buio = 0..1 (o funzione di K) copre la zona di buio; spec.luci(K) → [[tx, ty, raggio in caselle, "r,g,b"?], …]
    // e la luce dell'eroe (spec.heroLight caselle, 3 se non indicato) bucano il buio con aloni morbidi. Si vede solo ciò che è illuminato.
    let BUIO_CV = null;
    function buio(g, spec, cx, cy) {
      const a = typeof spec.buio === "function" ? +safe(() => spec.buio(K), 0) : +spec.buio || 0; if (a <= 0.01) return;
      const W = 320, H = 200; BUIO_CV = BUIO_CV || document.createElement("canvas"); if (BUIO_CV.width !== W) { BUIO_CV.width = W; BUIO_CV.height = H; }
      const b = BUIO_CV.getContext("2d"); b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, W, H); b.fillStyle = `rgba(4,6,18,${Math.min(0.97, a)})`; b.fillRect(0, 0, W, H);
      b.globalCompositeOperation = "destination-out";
      const hole = (x, y, r, k) => { const gr = b.createRadialGradient(x, y, r * 0.25, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, "rgba(0,0,0,0)"); b.fillStyle = gr; b.fillRect(x - r, y - r, r * 2, r * 2); };
      const SP = (x, y) => (HDON() ? window.__hd2dSaga.proj(x, y, 8) : [x - cx, y - cy - 8]); // in HD-2D lo schermo segue la camera 3D
      const p = api.trPos && api.trPos(), fl = 1 + Math.sin(frNow() / 7) * 0.03, pp = p && SP(p[0], p[1]); if (p) hole(pp[0], pp[1], (spec.heroLight || 3) * TS * fl, 1);
      const L = spec.luci ? arr(safe(() => spec.luci(K), [])) : []; L.forEach(([tx, ty, r]) => { const q = SP(tx * TS + 8, ty * TS + 16); hole(q[0], q[1], (r || 3) * TS * (1 + Math.sin(frNow() / 9 + tx) * 0.04), 1); });
      g.drawImage(BUIO_CV, 0, 0);
      g.save(); g.globalCompositeOperation = "lighter"; L.forEach(([tx, ty, r, rgb]) => { const q = SP(tx * TS + 8, ty * TS + 16); glow(g, q[0], q[1], (r || 3) * TS * 0.8, rgb || "255,200,120", 0.16); }); if (p) glow(g, pp[0], pp[1], (spec.heroLight || 3) * TS * 0.6, "255,220,160", 0.1); g.restore();
    }
    const ZALL = {};
    function registerZone(chN, zid, spec) {
      const rk = spec.region && REG[spec.region] ? spec.region : REG_FIRST;
      const syncZX = () => { const es = eraSpec(zid), rk2 = es && es.region && REG[es.region] ? es.region : rk; ZX.id = zid; ZX.rk = rk2; ZX.rg = REG[rk2]; ZX.era = es; ZX.eraName = eraOf(zid); ZX.spec = spec; ZX.standCol = spec.stands; ZX.chestOpen = (tx, ty) => F.is(chestKey(zid, tx, ty)); };
      const Z = {
        name: spec.name, short: spec.short, sub: spec.sub || "", need: 0, w: spec.w, h: spec.h, start: spec.start, theme: spec.music || cfg.musicMain || "torino", isCustomSaga: true,
        bus: "uscita", busLabel: "Esci dalla saga",
        item: spec.item || cfg.item || ["Piuma", "Piume"], itemCos: spec.itemCos, items: spec.items || [], bld: [], npcs: [], areas: spec.areas || [], hints: {}, pitch: spec.pitch || [-20, -20, 1, 1],
        solid: SOLID, act: Object.assign({ [REST.ch]: REST.label, x: "Apri il baule", q: "Entra" }, obj(cfg.act), spec.act || {}), intro: [],
        me: () => { if (avatarOverride && avatarOverride.cast) return Object.assign({}, avatarOverride.cast); const c = api.CAST.hero || api.CAST.leo; return Object.assign({}, c); },
        pass: () => (cfg.pass ? safe(() => cfg.pass(K, zid), "") || "" : ""), // tessere che l'eroe può attraversare adesso (forme, poteri)
        heroFx: cfg.heroFx ? () => safe(() => cfg.heroFx(K, zid), null) : null, // l'aspetto dell'eroe in esplorazione: { s: scala, dy: volo, cape: colore, aura }
        drawItem(x, y, i) {
          const g = ctx(), f = frNow();
          if (cfg.drawItem) return safe(() => cfg.drawItem(g, x, y, i, f, K));
          g.save(); g.globalCompositeOperation = "lighter"; glow(g, x, y, 9, "255,240,200", 0.35 + 0.15 * Math.sin(f / 10 + i)); g.restore();
          g.save(); g.translate(x, y); g.rotate(-0.6 + Math.sin(f / 20 + i) * 0.2); g.fillStyle = "#f4efe0"; g.beginPath(); g.ellipse(0, 0, 2.5, 6.5, 0, 0, 7); g.fill(); g.fillStyle = "#9a9a8a"; g.fillRect(-0.5, -6, 1, 12); g.restore();
        },
      };
      Object.defineProperty(Z, "tail", { enumerable: true, configurable: true, get: () => `Menu in basso: ${JN()} ed Esci.` });
      Z.build = function (m) {
        ZX.map = m; syncZX(); ctx();
        const Ls = makeLayers(spec.w, spec.h, spec.base || ","); Ls.lay(0, 0, spec.w - 1, spec.h - 1, spec.base || ",");
        const es = eraSpec(zid); if (es && es.build) es.build(Ls, K); else spec.build(Ls, K);
        chainFor(ZONES[zid]).slice().reverse().forEach((cc) => { const p = cc.n !== chN && cc.patch && cc.patch[zid]; if (p && p.build) p.build(Ls, stepOf(cc.n), K); });
        if (FLD && spec.flood) spec.flood.forEach((a) => { if (FLD.get() >= a[0]) Ls.lay(a[1], a[2], a[3], a[4], a[5] || "~"); });
        if (BLD) BLD.apply(zid, Ls);
        if (RCL) RCL.apply(zid, Ls);
        spec.__doors = {};
        Ls.autos.forEach((a, i) => {
          const d = a.def, k = a.x + "," + a.y;
          if (typeof d === "string" || d.text && !d.room && !d.to) { spec.__doors[k] = { text: typeof d === "string" ? d : d.text }; return; }
          if (d.to) { spec.__doors[k] = d; return; }
          const iid = d.id || (zid.slice(0, 18) + "_i" + i);
          if (!ZONES[iid]) registerZone(chN, iid, autoRoom(iid, d, spec));
          spec.__doors[k] = { to: iid, locked: d.locked };
        });
        refreshSoon();
      };
      Z.tile = function (ch, sx, sy, tx, ty) { ctx(); if (ZX.id !== zid) syncZX(); return drawTile(ch, sx, sy, tx, ty); };
      // GRAFICA HD-2D (js/hd2d-saga.js, solo con cfg.hd2d): dati della zona e pittura delle tessere su tele fuori schermo
      if (cfg.hd2d) {
        Z.hd2d = true;
        Z.hdInfo = () => { ctx(); if (ZX.id !== zid) syncZX(); return { time: timeNow(), filter: (ZX.era && ZX.era.filter) || "", era: ZX.eraName || "", interior: !!spec.interior, solid: SOLID, hasGround: hdHasGround, houseId: hdHouse, facade: hdFacade }; };
        Z.hdPaint = function (gc, pc, x0, y0, x1, y1, W, extra) {
          const old = GP; ctx(); if (ZX.id !== zid) syncZX();
          try {
            ZX.lights.length = 0;
            GP = pc; ZX.noGround = true; // sagome in piedi: la tessera senza il pavimento, in una cella 16×32 (spazio per ciò che sporge in alto)
            W.props.forEach(([x, y], i) => {
              if (x < x0 || x > x1 || y < y0 || y > y1) return; const c = W.propCells[i];
              pc.setTransform(1, 0, 0, 1, c[0] - x * TS, c[1] + TS - y * TS); pc.clearRect(x * TS, y * TS - TS, TS, TS * 2);
              pc.save(); pc.beginPath(); pc.rect(x * TS, y * TS - TS, TS, TS * 2); pc.clip(); safe(() => drawTile(at(x, y), x * TS, y * TS, x, y)); pc.restore();
            });
            pc.setTransform(1, 0, 0, 1, 0, 0); ZX.noGround = false;
            GP = gc; // pavimento e facciate: le tessere come nel 2D (sotto le sagome solo il pavimento)
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (W.kind[y][x] === "p") safe(() => ground(x * TS, y * TS, x, y)); else safe(() => drawTile(at(x, y), x * TS, y * TS, x, y)); }
            Z.decor(0, 0); if (extra) safe(() => extra(gc));
            return ZX.lights.splice(0);
          } finally { GP = old; ZX.noGround = false; }
        };
      }
      const dd = (cx, cy) => ({ X: (tx) => tx * TS - cx, Y: (ty) => ty * TS - cy, fr: frNow(), step: stepOf(chN) });
      // negli interni basta camminare sulla soglia (la freccia in basso) per uscire
      if (spec.interior) { const ex = spec.exits ? Object.keys(spec.exits) : null; let armed = false; spec.__exitTick = (px, py) => { const tx = Math.floor(px / TS), ty = Math.floor((py - 4) / TS), on = ex ? ex.includes(tx + "," + ty) : at(tx, ty) === "v"; if (!on) { armed = true; return null; } if (armed) { armed = false; setTimeout(() => safe(() => leaveInterior(zid)), 0); } return null; }; }
      // GRAVITÀ della zona (spec.gravity: "zero" | "flip" | "zeroflip", o una funzione (K, step) che restituisce uno di questi):
      //  - zero: si fluttua, con inerzia (i comandi spingono, e quando li lasci continui a scivolare e rimbalzi sui muri);
      //  - flip: la gravità è girata, la visuale ruota di 180° e i comandi restano quelli dello schermo.
      // meccaniche per-zona: spec.tick (movimento del Campione, può spostarlo) e i plugin della saga
      const ticks = []; if (spec.__exitTick) ticks.push((px, py) => spec.__exitTick(px, py)); if (spec.tick) ticks.push((px, py, dt) => spec.tick(px, py, dt, K, stepOf(chN))); PLUG.forEach((p) => { if (p.tick) ticks.push((px, py, dt) => p.tick(zid, spec, px, py, dt, K)); }); if (spec.gravity || (spec.eras && Object.values(spec.eras).some((e) => e.gravity))) ticks.unshift((px, py) => gravTick(zid, spec, chN, px, py));
      ticks.push(() => walkTick(zid)); ticks.push(() => followTick(zid)); ticks.push((px, py) => guardTick(zid, spec, px, py)); if (spec.tubes) ticks.push(() => tubeTick(zid)); if (COLD && (spec.cold || spec.warm || spec.interior)) ticks.push((px, py, dt) => COLD.tick(zid, spec, px, py, dt));
      if (ticks.length) Z.tick = function (px, py, dt, moving) { if (api.trZone() !== zid) return null; let r = null; ticks.forEach((t) => { const q = safe(() => t(r ? r[0] : px, r ? r[1] : py, Math.min(0.05, dt || 0.016), moving), null); if (q && q.length === 2) r = q; }); return r; };
      Z.decor = function (cx, cy) { const d = dd(cx, cy); ZX.decor.splice(0).forEach((fn) => safe(() => fn(GP, cx, cy, d))); if (spec.decor) safe(() => spec.decor(GP, cx, cy, d, K)); };
      Z.top = function (cx, cy) {
        const d = dd(cx, cy);
        if (spec.top) safe(() => spec.top(GP, cx, cy, d, K));
        chainFor(ZONES[zid]).forEach((cc) => { const p = cc.n !== chN && cc.patch && cc.patch[zid]; if (p && p.top) safe(() => p.top(GP, cx, cy, d, stepOf(cc.n), K)); });
        PLUG.forEach((p) => p.top && safe(() => p.top(GP, zid, spec, cx, cy, d, K)));
        safe(() => tubeDraw(GP, zid, cx, cy));
        safe(() => gravView(GP));
        safe(() => mood(GP, frNow()));
        safe(() => buio(GP, spec, cx, cy));
        safe(() => guardDraw(GP, zid, cx, cy));
        safe(() => diorama(GP, spec));
        if (spec.hud) safe(() => spec.hud(GP, K, stepOf(chN)));
        PLUG.forEach((p) => p.hud && safe(() => p.hud(GP, zid, spec, K)));
        if (CLK) safe(() => clkHud(GP));
        if (ALR) safe(() => alHud(GP));
        if (RAD && RAD.hud) safe(() => RAD.draw(GP, zid));
        if (COLD && (spec.cold || spec.warm)) safe(() => COLD.draw(GP));
      };
      Z.onObj = function (ch, tx, ty) {
        let f = null;
        chainFor(ZONES[zid]).some((c) => { f = c.obj && (c.obj[zid + ":" + ch + ":" + tx + "," + ty] || c.obj[zid + ":" + ch]); return !!f; });
        if (f) { f({ ch, tx, ty, zid }); return true; }
        const own = spec.objects && (spec.objects[tx + "," + ty] || spec.objects[ch]); if (own) { own({ ch, tx, ty, zid }, K); return true; }
        const lt = INV && spec.loot && spec.loot[tx + "," + ty];
        if (lt) { const lk = "loot_" + zid + "_" + tx + "_" + ty; if (F.get(lk)) say([["voce", lt.empty || "Qui non c'è più niente da prendere."]], done); else { F.set(lk, true); invGive(lt.id); say([["voce", (lt.text || "Trovi qualcosa.") + ` <b>${esc((itemDef(lt.id) || {}).n || lt.id)}</b> nello zaino.`]], done); } return true; }
        const plug = PLUG.find((p) => p.obj && p.obj(ch, tx, ty, zid, spec, K)); if (plug) return true;
        if (TUBE.pts) return true;
        const ti = arr(spec.tubes).findIndex((t) => t.at && t.at[0] === tx && t.at[1] === ty); if (ti >= 0) { tubeRide(zid, ti); return true; }
        if (BLD && BLD.tap(zid, tx, ty)) return true;
        if (RCL && RCL.tap(zid, tx, ty)) return true;
        const dr = (spec.doors && spec.doors[tx + "," + ty]) || (spec.__doors && spec.__doors[tx + "," + ty]);
        if (dr) { if (dr.text && !dr.to) say([["voce", dr.text]], done); else enterDoor(zid, tx, ty, dr); return true; }
        if (spec.interior && (ch === "v" || (spec.exits && spec.exits[tx + "," + ty]))) { leaveInterior(zid); return true; }
        if (ch === REST.ch) { rest(done); return true; }
        if (ch === "x") { const def = spec.chests && spec.chests[tx + "," + ty]; openChest(zid, tx, ty, def || { coins: 10 }); return true; }
        const rawFlav = spec.flavor && (spec.flavor[tx + "," + ty] || spec.flavor[ch]);
        const flav = typeof rawFlav === "function" ? safe(() => rawFlav(K), "") : rawFlav;
        if (flav) { say([["voce", Array.isArray(flav) ? pick(flav) : flav]], done); return true; }
        if (Z.act[tx + "," + ty] || Z.act[ch]) { say([["voce", (cfg.texts && cfg.texts.nothing) || "Niente di speciale."]], done); return true; }
        return false;
      };
      Z.menu = () => zoneMenu();
      PLUG.forEach((p) => p.zone && safe(() => p.zone(zid, spec, Z, K)));
      if (BLD) BLD.acts(zid, Z);
      if (RCL) RCL.acts(zid, Z);
      api.TRZ[zid] = Z;
      ZONES[zid] = { ch: chN, spec, Z };
      (ZALL[zid] = ZALL[zid] || {})[chN] = ZONES[zid];
    }
    // una zona ridefinita da più capitoli (stesso id): vale la versione dell'ultimo capitolo che la definisce, fino a quello in corso
    function pickZone(zid) {
      const all = ZALL[zid], ns = all ? Object.keys(all).map(Number).sort((a, b) => a - b) : []; if (ns.length < 2) return;
      const m = mem(); let n = ns[0]; ns.forEach((k) => { if (k <= m.ch) n = k; });
      if (ZONES[zid] !== all[n]) { ZONES[zid] = all[n]; api.TRZ[zid] = all[n].Z; }
    }

    // -------------------------------------------------------------- stanze automatiche: arredi diversi per ogni casa (seme = id)
    const ROOM_TXT = {
      B: ["Un letto rifatto con cura. Sul cuscino, l'impronta di un sonno lungo.", "Un letto con una coperta a quadri. Qualcuno ci ha dimenticato un libro aperto."],
      H: ["Il camino scoppietta. L'odore di legna ti entra nei vestiti e ci resta.", "Sulla mensola del camino, una fila di sassi lisci. Ognuno ha una data scritta a matita."],
      D: ["La credenza: piatti spaiati, un barattolo di miele, una tazza con il manico incollato.", "Nella credenza, dietro i bicchieri buoni, una scatola di latta piena di bottoni."],
      T: ["Sul tavolo, briciole e una tovaglia ricamata a mano.", "Il tavolo ha un cassetto che non si apre. Nessuno ricorda cosa ci sia dentro."],
      L: ["Libri vecchi, con le orecchie alle pagine. Uno parla di calcio, con le figure.", "Uno scaffale pieno di quaderni. Sulle coste, solo anni: 1987, 1988, 1989…"],
      W: ["Dalla finestra si vede la strada di fuori. Da qui dentro, sembra più piccola.", "Il vetro ha una bolla. Se ci guardi attraverso, il mondo si piega un po'."],
      z: ["Casse e sacchi. Uno ha un buco, e ne esce un filo di farina.", "Barili impilati. Uno suona vuoto. Uno suona pieno. Uno, stranamente, risponde."],
      b: ["Una panca consumata da tante attese."],
    };
    function autoRoom(iid, d, outer) {
      const kind = d.room || "casa", hs = hash(iid + kind), r = (k) => (hash(iid + ":" + k) % 1000) / 1000;
      const W = 20, Hh = 13, door = [10, 12], start = [10, 10];
      const reg = REG.casa ? "casa" : REG.interno ? "interno" : REG_FIRST;
      const spots = [[10, 4], [5, 7], [15, 7], [7, 9], [13, 9]];
      return {
        interior: true, region: reg, name: d.name || "Una casa", short: d.name || "Una casa", sub: d.sub || "", bg: d.bg || outer.bg, w: W, h: Hh, start, quilt: ["#c85a5a", "#5a8ac8", "#7ab86a", "#d8a83a"][hs % 4],
        intro: d.intro ? [["voce", d.intro]] : [],
        npcs: (s) => arr(typeof d.who === "function" ? safe(() => d.who(s, K), []) : d.who).map((w, i) => ({ id: typeof w === "string" ? w : w.id, at: (w && typeof w === "object" && Array.isArray(w.at) && w.at) || spots[i % spots.length] })), // (attenzione: "testo".at è una funzione)
        chests: d.chest ? { "18,10": d.chest } : {},
        act: Object.assign({ B: "Guarda il letto", H: "Scaldati al camino", D: "Apri la credenza", T: "Guarda il tavolo", L: "Sfoglia i libri", W: "Guarda dalla finestra", z: "Guarda le casse", b: "Siediti", v: "Esci" }, d.act || {}),
        flavor: Object.assign({}, ROOM_TXT, obj(cfg.roomText), d.flavor || {}),
        build(L) {
          const { lay, put } = L, floor = kind === "bottega" || kind === "ufficio" || kind === "spogliatoio" ? "+" : kind === "mulino" ? ":" : "=";
          lay(0, 0, W - 1, Hh - 1, floor); lay(0, 0, W - 1, 1, "a"); lay(0, 0, 0, Hh - 1, "a"); lay(W - 1, 0, W - 1, Hh - 1, "a"); lay(0, Hh - 1, W - 1, Hh - 1, "a"); put(door[0], door[1], "v");
          [3 + (hs % 3), 15 - (hs % 2)].forEach((x) => put(kind === "spogliatoio" && x !== 10 && x % 3 ? x - (x % 3) : (kind === "bottega" && x % 2 === 0) || (kind === "ufficio" && [2, 3, 16, 17].includes(x)) ? x + 1 : x, 1, "W")); // (bottega: gli scaffali stanno sulle x pari, la finestra va accanto per restare raggiungibile)
          if (kind !== "bottega" && kind !== "spogliatoio") lay(7, 6, 12, 8, '"');
          const corner = (hs >> 3) % 2; // l'arredamento cambia lato da casa a casa
          const L0 = corner ? 2 : 16, L1 = corner ? 16 : 2;
          if (kind === "casa") { put(10, 1, "H"); put(L0, 3, "B"); put(L0, 4, "B"); if (r("d") < 0.7) put(L0 + (corner ? 2 : -2), 2, "D"); put(L1, 5, "T"); put(L1 + (corner ? -1 : 1), 5, "T"); if (r("l") < 0.6) { put(L1, 2, "L"); put(L1 + (corner ? -1 : 1), 2, "L"); } put(L1, 6, "b"); if (r("z") < 0.5) put(corner ? 18 : 1, 10, "z"); }
          else if (kind === "bottega") { for (let x = 2; x <= 17; x += 2) put(x, 2, r("s" + x) < 0.5 ? "D" : "L"); lay(4, 5, 15, 5, "T"); put(9, 5, floor); put(10, 5, floor); [[2, 9], [3, 9], [17, 9], [16, 10]].forEach(([x, y]) => put(x, y, "z")); }
          else if (kind === "mulino") { put(L1, 1, "H"); [[2, 3], [3, 3], [2, 4], [16, 3], [17, 3], [17, 4], [16, 9], [17, 9], [2, 9]].forEach(([x, y]) => put(x, y, "z")); put(L0 === 2 ? 5 : 14, 6, "T"); put(10, 3, "p"); }
          else if (kind === "ufficio") { [[2, 2], [3, 2], [16, 2], [17, 2]].forEach(([x, y]) => put(x, y, "D")); [[5, 4], [6, 4], [13, 4], [14, 4], [5, 8], [6, 8], [13, 8], [14, 8]].forEach(([x, y]) => put(x, y, "T")); [[5, 5], [13, 5], [5, 9], [13, 9]].forEach(([x, y]) => put(x, y, "b")); put(L1, 10, "L"); put(L1 + (corner ? -1 : 1), 10, "L"); }
          else if (kind === "spogliatoio") { for (let x = 2; x <= 17; x++) if (x !== 10 && x % 3) put(x, 2, "D"); [[4, 6], [5, 6], [6, 6], [13, 6], [14, 6], [15, 6]].forEach(([x, y]) => put(x, y, "b")); put(2, 10, "z"); put(17, 9, "z"); }
          else { put(10, 1, "H"); [[4, 4], [15, 4], [4, 9], [15, 9]].forEach(([x, y]) => { put(x, y, "T"); put(x + 1, y, "T"); put(x, y + 1, "b"); }); [[2, 2], [17, 2], [2, 3]].forEach(([x, y]) => put(x, y, "z")); }
          if (d.chest) put(18, 10, "x");
          if (d.build) d.build(L, K);
        },
        // dettagli che rendono viva una stanza: quadri e mensole sulla parete, piante negli angoli, la lampada appesa, la luce delle finestre
        decor(g, cx, cy, dd) {
          const X = dd.X, Y = dd.Y, pal = ["#c85a5a", "#5a8ac8", "#7ab86a", "#d8a83a", "#a87ac8"];
          [6 + (hs % 4), 12 + (hs % 3)].forEach((x, i) => { if (x === 10) return; const px = X(x) + 3, py = Y(0) + 6; g.fillStyle = "#6a4a2a"; g.fillRect(px - 1, py - 1, 12, 10); g.fillStyle = pal[(hs + i) % 5]; g.fillRect(px, py, 10, 8); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(px + 2, py + 4, 6, 2); g.fillStyle = "#f4efe0"; g.beginPath(); g.arc(px + 7, py + 2.5, 1.4, 0, 7); g.fill(); });
          if (kind !== "bottega") { const sx = X(corner ? 13 : 4), sy = Y(1) + 2; g.fillStyle = "#8a5a32"; g.fillRect(sx, sy + 8, 22, 2); for (let k = 0; k < 4; k++) { g.fillStyle = pal[(hs + k) % 5]; g.fillRect(sx + 2 + k * 5, sy + 3 + (k % 2), 3, 5 - (k % 2)); } }
          [[1, 2], [18, 11], [1, 11]].forEach(([x, y], i) => { if ((hs >> i) % 2 && !(x === 18 && d.chest)) { const px = X(x) + 8, py = Y(y) + 14; g.fillStyle = "#a0583a"; g.fillRect(px - 4, py - 6, 8, 6); g.fillStyle = i % 2 ? "#4f9444" : "#3e7a3a"; g.beginPath(); g.arc(px, py - 9, 5, 0, 7); g.arc(px - 3, py - 12, 3.5, 0, 7); g.arc(px + 3, py - 12, 3.5, 0, 7); g.fill(); } });
          const lx = X(10), ly = Y(4) - 6; g.strokeStyle = "#3a2a1a"; g.lineWidth = 1; g.beginPath(); g.moveTo(lx, Y(2)); g.lineTo(lx, ly); g.stroke(); g.fillStyle = "#c9a227"; g.beginPath(); g.moveTo(lx - 5, ly + 5); g.lineTo(lx, ly); g.lineTo(lx + 5, ly + 5); g.fill(); light(lx, ly + 8, 46, "255,210,140", 0.35);
          [3 + (hs % 3), 15 - (hs % 2)].forEach((x) => { const px = X(x) + 8, py = Y(2); const gr = g.createLinearGradient(px, py, px + 10, py + 50); gr.addColorStop(0, "rgba(255,240,200,.22)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(px - 6, py); g.lineTo(px + 6, py); g.lineTo(px + 16, py + 50); g.lineTo(px - 2, py + 50); g.closePath(); g.fill(); });
        },
      };
    }
    // commissioni: piccole missioni date dai personaggi (si leggono nel diario)
    const QUESTS = {};
    function quest(id, title, desc) { if (title === undefined && desc === undefined) { desc = String(id); title = desc.length > 46 ? desc.slice(0, 44).replace(/[\s,;.]+$/, "") + "…" : desc; id = "auto_" + hash(desc); } /* chiamata con la sola descrizione (errore già visto: toast «undefined») */ QUESTS[id] = { title, desc }; if (!F.get("q_" + id)) { F.set("q_" + id, 1); SFX.ding(); note(`Commissione: ${title}`); if (api && api.trToast) safe(() => api.trToast("Nuova commissione: " + title)); } }
    function questDone(id) { if (F.get("q_" + id) === 2) return false; F.set("q_" + id, 2); SFX.choice(); if (api && api.trToast && QUESTS[id]) safe(() => api.trToast("Commissione completata: " + QUESTS[id].title)); return true; }
    const questState = (id) => F.get("q_" + id, 0);
    function questsHtml() {
      const ids = Object.keys(QUESTS).filter((k) => questState(k)); if (!ids.length) return "";
      return "<br><br><b>Commissioni</b><br>" + ids.map((k) => (questState(k) === 2 ? `✓ <span style="color:var(--dim)">${esc(QUESTS[k].title)}</span>` : `• <b>${esc(QUESTS[k].title)}</b> · ${esc(T(QUESTS[k].desc))}`)).join("<br>");
    }

    // prove e indizi (per le saghe di indagine, ma non solo)
    const EVID = {};
    const hasClue = (id) => F.get("ev_" + id) === true;
    function giveClue(id, quiet) { if (!EVID[id] || hasClue(id)) return false; F.set("ev_" + id, true); if (!quiet) { SFX.ding(); if (api && api.trToast) safe(() => api.trToast("Nuova prova: " + EVID[id].t)); } note("Prova: " + EVID[id].t); return true; }
    function cluesHtml() { const ids = Object.keys(EVID).filter(hasClue); if (!Object.keys(EVID).length) return ""; return `<br><br><b>Prove</b> (${ids.length}/${Object.keys(EVID).length})<br>` + (ids.length ? ids.map((k) => `${EVID[k].icon || "🔎"} <b>${esc(EVID[k].t)}</b><br><span style="color:var(--dim)">${esc(T(EVID[k].d))}</span>`).join("<br>") : "<span style='color:var(--dim)'>Nessuna, per ora.</span>"); }
    function present(o) {
      const ids = Object.keys(EVID).filter(hasClue), ok = [].concat(o.ok || []);
      const opts = ids.map((id) => ({ label: `${EVID[id].icon || "🔎"} ${EVID[id].t}`, sub: EVID[id].short || "", fn: () => { if (ok.includes(id)) { SFX.choice(); if (o.right) o.right(id); } else { SFX.warn(); if (o.wrong) o.wrong(id); } } }));
      if (o.back) opts.push({ label: "◂ Non ancora", sub: "Torna a cercare prove", fn: o.back });
      ask(o.who || "voce", `${o.prompt || "Quale prova presenti?"}\n\nPRESENTA LA PROVA · ${ids.length} raccolte`, opts.length ? opts : [{ label: "Non hai ancora prove", fn: o.back || done }], o.bg);
    }

    // -------------------------------------------------------------- interni: entrare e uscire dalle case
    function enterDoor(fromZid, tx, ty, d) {
      d = typeof d === "string" ? { to: d } : d || {};
      const lock = d.locked ? safe(() => d.locked(K), false) : false;
      if (lock) return say([["voce", typeof lock === "string" ? lock : "La porta è chiusa."]]);
      const zr = ZONES[d.to]; if (!zr) return say([["voce", d.text || "La porta è chiusa."]]);
      F.set("ret_" + d.to, `${fromZid}|${tx}|${ty + 1}`); SFX.step();
      const at2 = d.at || zr.spec.start; go(d.to, at2[0], at2[1]);
    }
    function leaveInterior(zid) {
      const r = String(F.get("ret_" + zid, "")).split("|"), z = ZONES[r[0]];
      if (z && ZONES[zid] && ZONES[zid].spec.interior) { SFX.step(); return go(r[0], +r[1], +r[2]); }
      const sp = ZONES[zid] && ZONES[zid].spec, out = sp && sp.outside; if (out) return go(out[0], out[1], out[2]);
      done();
    }
    // viaggio rapido tra i luoghi già visitati (cfg.travel, spec.travel = [tx, ty])
    function travelMenu(back) {
      const m = mem(), seen = api.trRec().seen || {}, here = api.trZone();
      const opts = Object.keys(ZONES).filter((z) => ZONES[z].spec.travel && ZONES[z].ch <= m.ch && seen[z] && z !== here).map((z) => ({ label: ZONES[z].spec.short, sub: ZONES[z].spec.sub || "", fn: () => { const t = ZONES[z].spec.travel; go(z, t[0], t[1]); } }));
      api.trAsk("voce", opts.length ? "<b>Viaggio rapido</b><br>Dove vuoi andare?" : "<b>Viaggio rapido</b><br>Non conosci ancora altri luoghi.", [...opts, { label: "◂ Indietro", fn: back }], bgNow());
    }

    // -------------------------------------------------------------- partite
    // squadra avversaria predefinita per le partite del gioco (il gioco la vuole sempre: senza, il 3 contro 3 non parte)
    function defTeam(o) {
      const nm = o.oppTeam || "Avversari", k = (o.oppPower || 0.95) * ((DIFFS[mem().diff] || DIFFS.normale).team / 0.95);
      return (t, s) => { s = s || {}; const b = Number(s.tiro) || 12, d = Number(s.drib || s.contrasto) || b; return { name: nm, vs: o.oppVs || nm, color: o.oppColor || "#5a5a6a", atk: t(b * k), def: t(d * k), vel: t(b * k), names: Array.isArray(o.oppNames) ? o.oppNames.slice() : undefined }; };
    }
    // lo «stadio» della saga (cfg.stadium): campo, cartelloni, pubblico, meteo e regole valgono per tutte le partite a scelta,
    // in tutte le modalità: venue (Partita a turni e Action Soccer HD, con venue.fx per le regole), weather, azPitch (Calcio d'azione), cageField/cageMut (Gabbia)
    const ST = obj(cfg.stadium);
    function playMatch(o) {
      castHero(); inMatch = true;
      api.matchPick({
        alt: o.alt, oppNames: o.oppNames, squad: o.squad, azPitch: o.azPitch || ST.azPitch, cageMut: o.cageMut || ST.cageMut, cageTarget: o.cageTarget, homeKit: o.homeKit, cageField: o.cageField != null ? o.cageField : ST.cageField,
        force: o.force !== false && !!o.alt && !/,/.test(o.alt), id: o.id, chap: o.chap ? T(o.chap) : TITLE, intro: o.intro ? T(o.intro) : "", mate: o.mate, mateGeneric: true, us: o.us, min: o.min || 45, team: o.team || defTeam(o), venue: o.venue || ST.venue, weather: o.weather || ST.weather, bg: o.bg, hero: undefined,
        onDone: (r) => { inMatch = false; const m = mem(); if (r.win) m.wins++; else if (r.a < r.b) m.losses++; save(); refreshZone(); safe(() => o.done(r), null); },
      });
    }
    // la partita originale della saga: o.mode(opts) deve chiamare opts.onDone({ a, b, win })
    function ownMatch(start, o) {
      castHero(); const h = hero() || {}; CUR = { diff: mem().diff || "normale", style: o.oppStyle || "" };
      api.scene(o.bg || bgNow(), "voce", "La partita è cominciata.", [{ label: "◂ Torna a camminare", fn: done }], T(o.title || TITLE));
      inMatch = true;
      const ok = safe(() => start(Object.assign({}, o, { title: T(o.title || ""), heroLook: { name: h.name || "Campione", skin: h.skin, hair: h.hair, shirt: o.shirt || h.shirt || TH.accent }, onDone: (r) => { inMatch = false; const m = mem(); if (r.win) m.wins++; else m.losses++; save(); refreshZone(); safe(() => o.done(r), null); } })), false);
      if (ok === false) { inMatch = false; say([["voce", "La partita non si è caricata. Ricarica la pagina e riprova."]]); }
    }

    // -------------------------------------------------------------- menu
    function leave() { const back = EXIT || window.title; EXIT = null; api.trExitTo(typeof back === "function" ? back : null); }
    // GUIDA: spiega, solo per le regole che questa saga usa, come funzionano (menu → 📖 Guida)
    function guida(back) {
      const nm = (STM && STM.max && cfg.steam && cfg.steam.name) || "Pressione";
      const T0 = [
        ["🧭 Come si gioca", "Muoviti con le frecce. «Parla» funziona vicino a una persona, a un oggetto o a una porta. Il Menu mostra obiettivo, personaggi e progressi. Le scelte importanti vengono ricordate: nel Registro trovi i finali che hai già visto."],
        ...(BND ? [["♥ Rapporti", "Ogni personaggio ha un livello di fiducia a cuori. Salgono con regali dallo Zaino, aiuti e risposte gentili. A ogni livello c'è una scena e un premio: in Personaggi vedi sempre il prossimo. Poi parlagli di nuovo per vederla."]] : []),
        ...(INV ? [["🎒 Zaino", "Gli oggetti si trovano in giro, nelle case e nei capitoli. Alcuni danno bonus in partita finché li tieni, altri sono regali: aprili dallo Zaino e scegli a chi darli (devi essere vicino a quella persona)."]] : []),
        ...(CLK ? [["🕓 Orologio", "La giornata è divisa in fasce (" + CLK.slots.join(", ") + "). Alcune azioni e i viaggi passano il tempo: certe persone e luoghi cambiano da una fascia all'altra."]] : []),
        ...(RTE ? [["🗺️ Rotta", "Per spostarti tra le tappe apri la Rotta dal personaggio che ti accompagna. Ogni tratto costa risorse: guarda i numeri in alto prima di partire e scegli la strada giusta."]] : []),
        ...(CRW ? [["👥 Compagnia", "Reclutando persone formi una compagnia che entra in campo con te. Controlla chi è in squadra dal menu della saga."]] : []),
        ...(DOS ? [["🗂️ Dossier", "Raccogli prove e indizi parlando e guardando i dettagli dei luoghi: il Dossier li collega, e a volte serve per le scelte decisive."]] : []),
        ...(CAT ? [["📒 Album", "Incontri creature o figure: puoi parlare, sfidare o offrire esche. Ognuna ha un carattere e un modo giusto di essere avvicinata. L'Album mostra quante ne hai e che squadra porti."]] : []),
        ...(STM ? [["♨️ " + nm, nm + " sale col tempo e quando alimenti la caldaia, e si consuma con valvole, viaggi e partite. Se supera il massimo c'è stallo: perdi pressione e un pezzo di scafo. Sfiata prima che sia tardi."]] : []),
        ...(FLD ? [["🌊 Livello dell'acqua", "L'acqua sale col passare delle fasce del giorno e per gli eventi della storia. Quando sale, alcune zone si allagano: i passaggi bassi si chiudono, i sentieri alti restano. Il livello si vede in basso a destra. Puoi farlo scendere con le scelte giuste."]] : []),
        ...(WGT ? [["⚖️ " + (cfg.weight.name || "Peso"), "Le scelte morali non hanno una risposta giusta: accumulano " + WGT.axes.map(WGT.name).join(", ") + ". Il Peso sblocca o chiude opzioni nei dialoghi, cambia le scene e decide il finale. Il valore si vede nel Registro."]] : []),
        ...(ALB ? [["🕵️ " + ALB.name, "Il Registro è una griglia di chi era dove e quando. Entrando nelle stanze vedi chi c'è; i testimoni ti dicono altro; i sospettati dichiarano un alibi. Quando dichiarazione e avvistamento non coincidono, aprilo e segnala la contraddizione."]] : []),
        ...(TAC ? [["⚔️ Battaglie tattiche", "Le battaglie si giocano su una griglia a turni: tocca un tuo compagno, muovilo, poi attacca, usa l'abilità del suo ruolo o attendi. Chi è schierato nella Compagnia combatte con te: scegli bene i ruoli (attaccanti da lontano, difensori davanti, un regista che cura)."]] : []),
        ...(CHN ? [["⛓ Catena", "Nei passaggi a catena ogni compagno ha un ruolo. Un passaggio tra ruoli che si intendono (per esempio regista verso ala, ala verso punta) ha una finestra più larga: schiera la squadra giusta. Tre passaggi puliti e un tiro fanno una catena; senza intercetti è «perfetta»."]] : []),
        ...(RFT ? [["🦇 " + RFT.name, "Sui tetti puoi saltare (a rischio) o usare il rampino (sicuro, ma serve Agilità). Una caduta costa Vigore: a zero ti raccolgono e ti riportano al rifugio, dove riposi. Dall'alto puoi stordire una guardia, e una lampada rotta ti nasconde meglio."]] : []),
        ...(HCK ? [["💻 " + HCK.name, "Le consolle sulla mappa si usano con la statistica " + HCK.name + ": ogni comando costa punti e può deviare i droni, invertire i pavimenti elettrificati o aprire serrande. Chi forza la rete alza l'Allarme, e le sentinelle dei settori vicini aumentano."]] : []),
        ...(RAD ? [[RAD.icon + " " + RAD.name, "Apri il " + RAD.name + " dal Menu di zona per ruotare la scala in MHz. Più ti avvicini nel luogo giusto e alla frequenza esatta, più le tacche di ricezione salgono (da 0 a 5): con almeno 3 tacche puoi ascoltare trasmissioni nascoste, intercettare pattuglie o scoprire segnali QSL."]] : []),
        ...(BLB ? [[BLB.icon + " " + BLB.name, "Scegli quali numeri o esibizioni inserire nelle cornici della serata. Alcune coppie di artisti creano un'intesa dietro le quinte che aumenta gli applausi e regala aiuti speciali durante il numero in pista."]] : []),
        ...(PRS ? [[PRS.icon + " " + PRS.name, "Raccogli corrispondenze, scatti fotografici e rubriche parlando coi personaggi ed esplorando i luoghi, poi componi i tre tagli della Prima Pagina (Titolo, Foto centrale e Spalla). Ogni numero mandato in stampa orienta l'opinione pubblica, resta sfogliabile nel Registro e concede un aiuto tattico nella sfida successiva."]] : []),
        ...(RIT ? [["🎼 " + (cfg.rhythm.name || "Il Repertorio"), "I brani si suonano a tempo: tocca lo strumento quando la nota arriva sul cerchio. La base va da sola; grancassa, rullante, piatti e la melodia degli ottoni suonano solo se le prendi. Ogni brano ha una quota di precisione; le stelle (fino a tre) restano nel Repertorio, dove i brani già suonati si rigiocano."]] : []),
        ...(COLD ? [[COLD.icon + " " + COLD.name, "Nelle zone all'aperto fa freddo: il " + COLD.name + " (in alto a sinistra) scende col tempo. Risale vicino a un fuoco, a una stufa o al chiuso, nelle case. Se arriva a zero ti ritrovi al riparo, senza perdere niente, ma lontano da dove eri."]] : []),
        ...arr(safe(() => cfg.guide && cfg.guide(K), []))
      ];
      api.trAsk("voce", `<b>📖 Guida · ${esc(TITLE)}</b><br><span style="color:var(--dim)">Tocca un argomento. Qui ci sono solo le regole che usa questa saga.</span>`, T0.map((t) => ({ label: t[0], fn: () => say([["voce", t[1]]], () => guida(back)) })).concat([{ label: "◂ Indietro", fn: back }]), bgNow());
    }
    function zoneMenu() {
      const c = activeChapter(), m = mem();
      const extra = cfg.zoneMenuExtra ? arr(safe(() => cfg.zoneMenuExtra(K), [])) : [];
      api.trAsk("voce", `<b>${esc(TITLE)}</b> · ${esc(c ? "Capitolo " + c.n + " · " + c.title : "")}<br><span style="color:var(--dim)">${esc(goalNow())}<br>Monete ${bal()} · ${esc(JN())}: ${m.lore.length} pagine</span>`, [
        ...(RCL ? RCL.btn() : []),
        ...(RAD ? [{ label: `${RAD.icon} ${RAD.name} · ${RAD.freq().toFixed(1)} MHz`, sub: RAD.statusTxt(), cls: "hot", fn: () => RAD.open(zoneMenu, true) }] : []),
        ...(BLB ? [{ label: `${BLB.icon} ${BLB.name}`, sub: BLB.statusTxt(), cls: "hot", fn: () => BLB.open(zoneMenu, true) }] : []),
        ...(PRS ? [{ label: `${PRS.icon} ${PRS.name}`, sub: PRS.statusTxt(), cls: "hot", fn: () => PRS.open(zoneMenu, true) }] : []),
        ...(goalHidden() ? [{ label: "🧭 Dove vado?", sub: `L'obiettivo esatto, con la strada · ${GOAL_COST} monete (ne hai ${bal()})`, cls: "hot", fn: () => goalBuy(done) }] : []),
        { label: JN(), sub: (cfg.journal && cfg.journal.sub) || "Persone, scoperte, finali", cls: "hot", fn: () => journal(zoneMenu, true) },
        { label: "👥 Personaggi", sub: "Chi hai incontrato in questa saga", fn: () => persone(zoneMenu) },
        ...(INV ? [{ label: "🎒 Zaino", sub: invList().length ? invList().length + " oggetti: regali e bonus" : "Ancora vuoto", fn: () => zaino(zoneMenu) }] : []),
        { label: "📖 Guida", sub: "Come funzionano le regole di questa saga", fn: () => guida(zoneMenu) },
        ...(cfg.travel && !(zoneRec() && zoneRec().spec.interior) ? [{ label: "Viaggio rapido", sub: "Nei luoghi che conosci già", fn: () => travelMenu(zoneMenu) }] : []),
        ...extra,
        { label: `Esci da ${TITLE}`, sub: "Progressi e posizione restano salvati", cls: "hot", fn: leave },
      ], bgNow());
    }
    function openMain(o) {
      if (o && typeof o.onExit === "function") EXIT = o.onExit;
      reload();
      { const m0 = mem(); [BASE, NCH].forEach((k) => { const fe = m0.done && m0.done[k]; if (fe && ENDINGS[fe] && !m0.ends.includes(fe)) { m0.ends.push(fe); save(); } }); } // saga che chiudeva l'ultimo capitolo senza K.end: il finale raggiunto si recupera
      // Dossier appena aperto (2 finali): la storia passa al primo capitolo extra
      { const m0 = mem(); if (dossierOpen() && m0.done[BASE] && m0.ch === BASE && CHAPTERS[BASE + 1]) { m0.ch = BASE + 1; m0.max = Math.max(m0.max || 1, BASE + 1); if (!m0.snap || !m0.snap[BASE + 1]) takeSnap(BASE + 1); save(); } }
      const maxCh = chLimit(); // saga che chiudeva l'ultimo capitolo senza K.end: il finale raggiunto si recupera
      const c = activeChapter();
      if (c && c.avatar) { avatarOverride = Object.assign({ num: 10 }, c.avatar); }
      else { avatarOverride = null; }
      const h = hero();
      if (!h) return api.scene(BG0, "voce", `<b>${esc(TITLE)}</b><br>${esc((cfg.texts && cfg.texts.noHero) || "Prima crea il tuo Campione.")}`, [
        { label: "Crea il tuo Campione", sub: "Nome, numero e tiro speciale", cls: "hot", fn: () => { if (typeof window.heroEditor === "function") window.heroEditor(openMain); } },
        { label: "◂ Indietro", fn: leave },
      ], TITLE);
      castHero();
      const m = mem(), cur = c && m.done[c.n], nextOk = !!CHAPTERS[(c ? c.n : 0) + 1];
      const status = m.done[maxCh] ? `Storia conclusa. Finali trovati: ${m.ends.length} su ${Object.keys(ENDINGS).length}.` + (hasDossier() && isDossierEnabled() && maxCh === BASE ? " 📂 Trova 2 finali per aprire il Dossier Incompiuto." : "") : cur ? (nextOk ? "Il prossimo capitolo ti aspetta." : "Capitolo concluso · il prossimo è in arrivo.") : goalNow();
      const extra = cfg.mainExtra ? arr(safe(() => cfg.mainExtra(K), [])) : [];
      api.scene(BG0, "voce", `<b>${ICON} ${esc(TITLE)}</b><br>${esc(h.name)}${cfg.heroTitle ? " · " + esc(safe(() => cfg.heroTitle(K), "")) : ""}<br><span style="color:var(--dim)">${c ? esc("Capitolo " + c.n + " · " + c.title) : ""}<br>${esc(status)}</span>`, [
        { label: c && !m.intro["ch" + c.n] ? (c.n > 1 ? `Inizia il Capitolo ${c.n}` : "Inizia la storia") : "Continua la storia", sub: c ? `Capitolo ${c.n} · ${c.title}` : "", cls: "hot", fn: continueStory },
        { label: JN(), sub: (cfg.journal && cfg.journal.sub) || "Persone, scoperte, finali", fn: () => journal(openMain, false) },
        { label: "👥 Personaggi", sub: `Chi hai incontrato · ${mem().met.length}`, fn: () => persone(openMain) },
        ...extra,
        { label: `Difficoltà: ${DIFFS[m.diff].label}`, sub: DIFFS[m.diff].sub, fn: () => diffMenu(openMain) },
        { label: "Capitoli", sub: "Rigioca i capitoli già sbloccati", fn: chapters },
        { label: "◂ Indietro", fn: leave },
      ], TITLE);
    }
    function diffMenu(back, first) {
      const m = mem();
      api.scene(BG0, "voce", `<b>${first ? "Prima di cominciare: come vuoi giocare le partite?" : "Difficoltà delle partite"}</b><br><span style="color:var(--dim)">Vale per tutta la saga. La puoi cambiare quando vuoi dal menu della saga. La storia e i finali non cambiano.</span>`,
        Object.keys(DIFFS).map((k) => ({ label: (k === "normale" ? "Normale" : DIFFS[k].label) + (m.diff === k && !first ? " ✓" : ""), sub: DIFFS[k].sub, cls: k === "normale" ? "hot" : "", fn: () => { m.diff = k; m.diffSet = true; save(); back(); } })), TITLE);
    }
    function chapters() {
      const m = mem(), opts = [];
      const dEnabled = isDossierEnabled();
      const maxCh = dEnabled ? Math.max(BASE, ...Object.keys(CHAPTERS).map(Number)) : BASE;
      for (let n = 1; n <= maxCh; n++) {
        const c = CHAPTERS[n];
        const isDossier = n > BASE; // solo i capitoli extra: le saghe nate con 4-5 capitoli restano com'erano
        let open = false;
        if (!isDossier) {
          open = c && (n === 1 || m.done[n - 1] || m.ch >= n || (m.max || 1) >= n);
        } else {
          const canUnlock = m.ends && m.ends.length >= 2;
          open = c && canUnlock && (n === 4 || m.done[n - 1] || m.ch >= n || (m.max || 1) >= n);
        }
        if (open) {
          const badge = isDossier ? "📂 " : "";
          const subText = isDossier
            ? (m.done[n] ? "Dossier concluso · rigioca" : (c.sub || "Fascicolo segreto · Ruolo invertito"))
            : (m.done[n] ? "Concluso · rigioca" : c.sub || "");
          opts.push({
            label: `${m.done[n] ? "✓" : "▸"} ${badge}Capitolo ${n} · ${c.title}`,
            sub: subText,
            cls: m.ch === n ? "hot" : "",
            fn: () => {
              const cur = n === m.ch && !m.done[n];
              api.scene(BG0, "voce", `<b>Rigiochi il capitolo ${n}?</b><br><span style="color:var(--dim)">Riparti dai parametri e dalle scelte con cui l'avevi iniziato. I finali trovati, le monete e i cosmetici restano tuoi.${n < maxCh ? " I capitoli già raggiunti restano giocabili." : ""}${n > 1 && !(m.snap && m.snap[n]) ? " (Salvataggio precedente a questa funzione: questo capitolo si rigioca com'è, senza tornare indietro.)" : ""}</span>`,
                [...(cur ? [{ label: "▶ Continua da dove eri", cls: "hot", fn: continueStory }] : []), { label: cur ? "↻ Ricomincia il capitolo dall'inizio" : "Sì, rigioca dall'inizio", sub: "Con le scene d'apertura", cls: cur ? "" : "hot", fn: () => { rewindTo(n); m.ch = n; save(); continueStory(); } }, { label: "◂ Indietro", fn: chapters }], TITLE);
            }
          });
        } else {
          if (isDossier && (!m.ends || m.ends.length < 2)) {
            opts.push({ label: `🔒 📂 Capitolo ${n} · Dossier Incompiuto`, sub: "Trova almeno 2 finali per aprire questo fascicolo", disabled: true, fn: chapters });
          } else {
            opts.push({ label: `• Capitolo ${n} · ${c ? c.title : "???"}`, sub: c ? "Finisci il capitolo prima" : "In arrivo", disabled: true, fn: chapters });
          }
        }
      }
      opts.push({ label: "Ricomincia da capo", sub: "Cancella solo questo salvataggio", fn: resetAsk });
      opts.push({ label: "◂ Indietro", fn: openMain });
      api.scene(BG0, "voce", `<b>Capitoli</b><br>${esc((cfg.texts && cfg.texts.chapters) || "Le scelte restano: cambiano il finale.")}`, opts, TITLE + " · Capitoli");
    }
    function resetAsk() {
      api.scene(BG0, "voce", `<b>Ricominciare?</b><br>Si cancellano scelte, diario e finali di ${esc(TITLE)}. Monete e cosmetici restano tuoi.`, [
        { label: "Sì, ricomincia", cls: "hot", fn: () => { MEM = norm({}); save(); openMain(); } },
        { label: "◂ No", fn: chapters },
      ], TITLE);
    }
    // «Nella puntata precedente»: se torni dopo qualche ora, tre righe per ricordare dove eri
    function recap(then) {
      const m = mem(), c = activeChapter(); if (!c || !m.last || Date.now() - m.last < 6 * 3600e3 || !m.intro["ch" + c.n]) return then();
      const last = m.log.slice(-2), g = goalNow();
      api.play(lines([["voce", `<b>Nella puntata precedente…</b><br>${esc("Capitolo " + c.n + " · " + c.title)}.${last.length ? "<br>" + last.map((x) => "• " + esc(T(x))).join("<br>") : ""}${g ? "<br><span style='color:var(--dim)'>Adesso: " + esc(g) + "</span>" : ""}`]], BG0), then);
    }
    function continueStory() {
      const c = activeChapter(), m = mem(); if (!c) return;
      if (c.avatar) { avatarOverride = Object.assign({ num: 10 }, c.avatar); castHero(); }
      else { avatarOverride = null; castHero(); }
      if (!m.diffSet && !m.intro["ch" + c.n] && c.n === 1) return diffMenu(continueStory, true);
      if (!m.intro["ch" + c.n]) {
        if (!m.snap || !m.snap[c.n]) takeSnap(c.n); m.intro["ch" + c.n] = 1; m.last = Date.now(); save();
        return api.play(lines(safe(() => c.intro(), null) || [["voce", c.title]], c.introBg || BG0), () => { const z = ZONES[c.start]; go(c.start, z.spec.start[0], z.spec.start[1]); });
      }
      const fresh = !((m.step && m.step[c.n]) > 0), zid = m.zone && ZONES[m.zone] && ZONES[m.zone].ch <= m.ch && !(fresh && ZONES[m.zone].ch < c.n) ? m.zone : c.start; // capitolo appena iniziato (anche rigiocato): parte dal suo luogo di partenza, non dall'ultima mappa del capitolo prima
      recap(() => enterZone(zid));
    }

    // -------------------------------------------------------------- CALENDARIO A FASCE ORARIE (cfg.clock)
    // cfg.clock = { slots: ["Mattina", "Pomeriggio", "Sera", "Notte"], hud: true, tint: [null, null, "rgba(251,146,60,.10)", "rgba(15,23,60,.30)"],
    //               onSlot(K, giorno, fascia, nome) { return [["voce", "testo"]] | null } }
    // Ogni attività può consumare tempo: K.clock.advance(n). I PNG leggono l'ora: npcs(step, K) → K.clock.slot() / K.clock.is("Sera").
    // Giorno e fascia stanno nei flag della saga (clk_day, clk_slot). Se onSlot restituisce righe, vengono recitate al cambio di fascia.
    const CLK = cfg.clock ? Object.assign({ slots: ["Mattina", "Pomeriggio", "Sera", "Notte"], hud: true }, cfg.clock) : null;
    const clkDay = () => Math.max(1, F.get("clk_day", 1) | 0), clkSlot = () => clampI(F.get("clk_slot", 0) | 0, 0, CLK.slots.length - 1);
    function clkAdvance(n, then) {
      let lines = [];
      for (let i = 0; i < Math.max(1, n | 0 || 1); i++) {
        let sl = clkSlot() + 1, d = clkDay();
        if (sl >= CLK.slots.length) { sl = 0; d++; }
        F.set("clk_day", d); F.set("clk_slot", sl);
        const r = CLK.onSlot ? safe(() => CLK.onSlot(K, d, sl, CLK.slots[sl]), null) : null;
        if (Array.isArray(r) && r.length) lines = lines.concat(r);
        if (FLD && FLD.per) { const fr = FLD.tick(); if (Array.isArray(fr) && fr.length) lines = lines.concat(fr); }
      }
      refreshZone();
      if (window.toast) window.toast(`Giorno ${clkDay()} · ${CLK.slots[clkSlot()]}`, "info", "🕒");
      if (lines.length) say(lines.map((l) => (Array.isArray(l) ? l : ["voce", String(l)])), then || null);
      else if (then) then();
    }
    function clkHud(g) {
      const c = g.canvas, sl = clkSlot(), tn = arr(CLK.tint)[sl];
      if (tn) { g.fillStyle = tn; g.fillRect(0, 0, c.width, c.height); }
      if (CLK.hud === false) return;
      const t = `Giorno ${clkDay()} · ${CLK.slots[sl]}`; g.save(); g.font = "bold 9px sans-serif";
      const w = g.measureText(t).width + 12; g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(4, c.height - 17, w, 13); g.fillStyle = "#fde68a"; g.fillText(t, 10, c.height - 7); g.restore();
      if (FLD && FLD.hud) FLD.draw(g);
    }
    // -------------------------------------------------------------- ALLERTA (cfg.alert, opt-in)
    // cfg.alert = { max: 3, names: ["Calma", "Sospetto", "Allarme", "Caccia"], rangeMul: 0.25, decay: true, hud: true, onChange(K, lv, old) }
    // Livello di allerta globale (flag al_lv). Ogni volta che una guardia ti vede sale di 1; entrando in un'altra zona scende di 1 (decay:false = no).
    // A ogni livello il raggio delle guardie cresce di rangeMul (+25%); le zone possono leggere K.alert.get() in spec.npcs per aggiungere rinforzi.
    // K.alert = { get, set(n), add(d), name(), max, mul() }. Senza cfg.alert non cambia nulla.
    const ALR = cfg.alert ? Object.assign({ max: 3, names: ["Calma", "Sospetto", "Allarme", "Caccia"], rangeMul: 0.25, hud: true }, cfg.alert) : null, ALR_Z = { zid: "" };
    const alLv = () => (ALR ? clampI(F.get("al_lv", 0) | 0, 0, ALR.max) : 0), alMul = () => (ALR ? 1 + ALR.rangeMul * alLv() : 1);
    const ALERT = ALR && {
      get: alLv, max: ALR.max, mul: alMul, name: () => ALR.names[alLv()] || "",
      set(n) { const o = alLv(), v = clampI(n | 0, 0, ALR.max); if (v === o) return; F.set("al_lv", v); if (v > o) safe(() => tone(300 + v * 60, 0.25, "sawtooth", 0.04)); if (window.toast) window.toast(v > o ? `Allerta: ${ALR.names[v]}` : `Allerta calata: ${ALR.names[v]}`, v > o ? "warn" : "info", "⚠️"); if (ALR.onChange) safe(() => ALR.onChange(K, v, o)); refreshZone(); },
      add(d) { ALERT.set(alLv() + d); }
    };
    function alHud(g) {
      if (ALR.hud === false) return; const c = g.canvas, lv = alLv(), t = `⚠ ${ALR.names[lv] || ""}`, cols = ["#86efac", "#fde047", "#fb923c", "#f87171", "#f87171"];
      g.save(); g.font = "bold 9px sans-serif"; const w = g.measureText(t).width + 12; g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(c.width - w - 4, 4, w, 13); g.fillStyle = cols[Math.min(lv, 4)]; g.fillText(t, c.width - w + 2, 14); g.restore();
    }
    const CLOCK = CLK && {
      SLOTS: CLK.slots, day: clkDay, slot: clkSlot, name: () => CLK.slots[clkSlot()], is: (n) => CLK.slots[clkSlot()] === n,
      advance: clkAdvance, set: (d, sl) => { F.set("clk_day", Math.max(1, d | 0)); F.set("clk_slot", clampI(sl | 0, 0, CLK.slots.length - 1)); refreshZone(); }
    };

    // -------------------------------------------------------------- RAPPORTI (cfg.bonds)
    // Ogni personaggio ha punti di affinità (flag rel_<id>); ogni «per» punti è un livello (0..max). Le scene a soglia partono da sole
    // al primo dialogo con quel personaggio dopo aver raggiunto il livello; si vedono una volta sola (flag relsc_<id scena>).
    const BND = cfg.bonds ? Object.assign({ per: 10, max: 5, names: ["Sconosciuti", "Cordiali", "Amici", "Fidati", "Complici", "Inseparabili"], scenes: {} }, cfg.bonds) : null;
    const relPts = (id) => (BND ? clampI(F.get("rel_" + id, 0) | 0, 0, BND.per * BND.max, 0) : 0);
    const relLv = (id) => (BND ? Math.min(BND.max, Math.floor(relPts(id) / BND.per)) : 0);
    function relAdd(id, n, quiet) {
      if (!BND || !id) return 0;
      const a = relLv(id); F.set("rel_" + id, clampI(relPts(id) + (n | 0), 0, BND.per * BND.max, 0)); const b = relLv(id);
      if (!quiet && b !== a && window.toast) { const C = (api && api.CAST || {})[id]; window.toast(`${(C && C.name) || id}: ${BND.names[b] || "Livello " + b}`, b > a ? "good" : "warn", b > a ? "❤️" : "💔"); }
      return b;
    }
    const relPending = (id) => (BND ? arr(BND.scenes && BND.scenes[id]).find((sc) => relLv(id) >= sc.lv && !F.get("relsc_" + sc.id)) || null : null);
    function relScene(id, then) {
      const sc = relPending(id); if (!sc) return false;
      F.set("relsc_" + sc.id, true);
      say(sc.lines, () => { if (sc.reward) safe(() => sc.reward(K)); if (typeof then === "function") then(); else done(); });
      return true;
    }
    const REL = BND && { lv: relLv, pts: relPts, add: relAdd, scene: relScene, pending: relPending, names: BND.names, max: BND.max, per: BND.per };

    // -------------------------------------------------------------- INVENTARIO (cfg.inv)
    // Oggetti in flag inv_<id> (numero). Si trovano su tessere «loot» (spec.loot), si regalano dal menu 🎒 Zaino (alzano i Rapporti)
    // e, finché li tieni, danno bonus alla partita (item.match = { at, df, te }): tenerli o regalarli è una scelta.
    const INVC = cfg.inv ? Object.assign({ items: {} }, cfg.inv) : null;
    const itemDef = (id) => (INVC && INVC.items[id]) || null;
    const invCount = (id) => (INVC ? clampI(F.get("inv_" + id, 0) | 0, 0, 99, 0) : 0);
    const invList = () => (INVC ? Object.keys(INVC.items).filter((id) => invCount(id) > 0) : []);
    function invGive(id, n, quiet) {
      const d = itemDef(id); if (!d) return 0; F.set("inv_" + id, Math.min(99, invCount(id) + (n | 0 || 1)));
      if (!quiet && window.toast) invToastLater(d);
      return invCount(id);
    }
    // l'avviso «Zaino: …» esce quando il dialogo arriva alla battuta che nomina l'oggetto (o 🎒/Zaino), non prima: niente spoiler.
    // Se nessuna battuta lo nomina, esce quando si torna a camminare (al massimo dopo 60 s).
    const INVQ = []; let invQT = 0;
    function invToastLater(d) {
      INVQ.push({ d, t: Date.now() }); if (invQT) return;
      invQT = setInterval(() => {
        const tx = ((document.getElementById("text") || {}).innerText || "").toLowerCase(), walk = !!document.querySelector(".dpad");
        for (let i = 0; i < INVQ.length; i++) {
          const q = INVQ[i], nm = String(q.d.n || "").toLowerCase();
          if (walk || Date.now() - q.t > 60000 || (nm && tx.includes(nm)) || tx.includes("🎒") || tx.includes("zaino")) { INVQ.splice(i--, 1); safe(() => window.toast(`Zaino: ${q.d.n}`, "good", q.d.icon || "🎒")); }
        }
        if (!INVQ.length) { clearInterval(invQT); invQT = 0; }
      }, 150);
    }
    function invTake(id, n) { const c = invCount(id); if (!c) return false; F.set("inv_" + id, Math.max(0, c - (n | 0 || 1))); return true; }
    const invBonus = (kind) => invList().reduce((t, id) => t + ((itemDef(id).match && itemDef(id).match[kind]) | 0) * Math.min(1, invCount(id)), 0);
    function invGift(itemId, npcId, back) {
      const d = itemDef(itemId), C = (api && api.CAST || {})[npcId] || {}, nm = C.name || npcId;
      if (!d || !invCount(itemId)) return back();
      const pts = d.gift && d.gift[npcId] != null ? d.gift[npcId] : d.giftAny != null ? d.giftAny : 0;
      if (pts <= 0) { say([[npcId, (d.refuse && d.refuse[npcId]) || "Grazie, ma non fa per me. Tienilo."]], back); return; }
      invTake(itemId, 1); relAdd(npcId, pts);
      say([[npcId, (d.react && d.react[npcId]) || "Per me? Grazie. Lo terrò con cura."], ["voce", `${esc(nm)} riceve «${esc(d.n)}». Rapporto <b>+${pts}</b>.`]], () => { if (INVC.onGift) safe(() => INVC.onGift(K, itemId, npcId)); back(); });
    }
    function itemMenu(id, back) {
      const d = itemDef(id), zr = zoneRec(), here = zr ? zr.Z.npcs.filter((n) => !n.ghost && n.id !== "hero" && SCAST.includes(n.id) && mem().met.includes(n.id)) : [];
      const bonus = d.match ? Object.keys(d.match).filter((k2) => d.match[k2]).map((k2) => ({ at: "ATT", df: "DIF", te: "TEC" }[k2] + " +" + d.match[k2])).join(" ") : "";
      const opts = here.map((n) => ({ label: `Regala a ${((api.CAST || {})[n.id] || {}).name || n.id}`, sub: d.gift && d.gift[n.id] === 0 ? "Non lo vuole" : undefined, fn: () => invGift(id, n.id, () => zaino(back)) }));
      opts.push({ label: "◂ Torna allo zaino", fn: () => zaino(back) });
      api.trAsk("voce", `${esc(d.icon || "🎒")} <b>${esc(d.n)}</b> × ${invCount(id)}<br><span style="color:var(--dim)">${esc(d.d || "")}${bonus ? `<br>In partita finché lo tieni: ${bonus}` : ""}${here.length ? "" : "<br>Nessuno qui con cui parlarne."}</span>`, opts, bgNow());
    }
    function zaino(back) {
      const ids = invList();
      if (!ids.length) return api.trAsk("voce", "🎒 <b>Zaino</b><br><span style=\"color:var(--dim)\">Vuoto. Gli oggetti si trovano frugando mobili, scaffali e armadietti.</span>", [{ label: "◂ Indietro", fn: back }], bgNow());
      api.trAsk("voce", `🎒 <b>Zaino</b> · ${ids.length} oggetti<br><span style="color:var(--dim)">Regalali per alzare i Rapporti, oppure tienili: alcuni danno bonus in partita.</span>`,
        ids.map((id) => ({ label: `${itemDef(id).icon || "•"} ${itemDef(id).n}${invCount(id) > 1 ? " ×" + invCount(id) : ""}`, sub: itemDef(id).d, fn: () => itemMenu(id, back) })).concat([{ label: "◂ Indietro", fn: back }]), bgNow());
    }
    const INV = INVC && { give: invGive, take: invTake, has: (id) => invCount(id) > 0, count: invCount, list: invList, bonus: invBonus, gift: invGift, zaino };
    // -------------------------------------------------------------- LA COMPAGNIA (cfg.crew): reclutamento e schieramento
    // cfg.crew = { name, field: 4, members: { id: { n, icon, role, d, s: { forza: 3, ... } } } }. Chi non è reclutato resta «???».
    // K.crew.recruit(id) (true se nuovo) · has · count · total · list() · field() (schierati, max `field`) · toggle(id) · leave(id)
    // · power("forza") somma di quel valore sugli schierati · K.crew.pick(back, inZone) apre lo schieramento. Il registro si legge nel diario.
    const CRW = cfg.crew && (() => {
      const C0 = cfg.crew, M = C0.members || {}, IDS = Object.keys(M), MAXF = C0.field || 4;
      const flag = (id) => F.get("cr_" + id, 0), on = (id) => !!F.get("cf_" + id, 0), has = (id) => !!M[id] && flag(id) > 0;
      const list = () => IDS.filter(has).sort((x, y) => flag(x) - flag(y)), field = () => list().filter(on);
      const recruit = (id) => { if (!M[id] || has(id)) return false; const n = F.get("cr_n", 0) + 1; F.set("cr_n", n); F.set("cr_" + id, n); if (field().length < MAXF) F.set("cf_" + id, 1); safe(() => meet(id)); return true; };
      const leave = (id) => { if (has(id)) { F.set("cr_" + id, 0); F.set("cf_" + id, 0); } };
      const toggle = (id) => { if (!has(id)) return false; if (on(id)) { if (field().length <= 1) return false; F.set("cf_" + id, 0); return true; } if (field().length >= MAXF) return false; F.set("cf_" + id, 1); return true; };
      const power = (k) => field().reduce((a, id) => a + (((M[id] || {}).s || {})[k] || 0), 0);
      const sTxt = (m) => Object.keys(m.s || {}).map((k) => `${esc(k)} ${m.s[k]}`).join(" · ");
      const html = () => `<br><br><b>${esc(C0.name || "La Compagnia")}</b> (${list().length}/${IDS.length}) · schierati ${field().length}/${MAXF}<br>` + IDS.map((id) => { const m = M[id]; return has(id) ? `${on(id) ? "⚔️" : "•"} ${esc(m.icon || "")} <b>${esc(m.n)}</b> <span style="color:var(--dim)">${esc(m.role || "")}${sTxt(m) ? " · " + sTxt(m) : ""}<br>&nbsp;&nbsp;${esc(m.d || "")}</span>` : "<span style='color:var(--dim)'>• ???</span>"; }).join("<br>");
      function pick(back, inZone) {
        const ls = list(), head = `<b>Schiera la compagnia</b><br><span style="color:var(--dim)">Tocca per mandare in campo (${field().length}/${MAXF}) o tenere in riserva. Gli schierati seguono il Campione e giocano le battaglie.</span>`;
        const opts = ls.map((id) => ({ label: `${on(id) ? "⚔️" : "○"} ${M[id].icon || ""} ${M[id].n}`, sub: `${M[id].role || ""}${sTxt(M[id]) ? " · " + sTxt(M[id]) : ""}`.slice(0, 80), fn: () => { toggle(id); pick(back, inZone); } }));
        opts.push({ label: "◂ Indietro", fn: back });
        if (inZone) return api.trAsk("voce", head, opts, bgNow());
        api.scene(BG0, "voce", head, opts, JN());
      }
      return { has, count: () => list().length, total: IDS.length, list, field, recruit, leave, toggle, power, html, pick, members: M, max: MAXF };
    })();

    // -------------------------------------------------------------- IL PIANO (cfg.plan): assegnare i compagni ai ruoli di una missione, richiede cfg.crew
    // cfg.plan = { name: "Il Piano", roles: { rk: { n: "Specialista", icon: "🔧", d: "cosa fa", fit: { id_membro: 2 | 1 } } }, hints: true }
    // K.plan.open({ title, q, roles: [rk…], pool: [id…] }, back, inZone, cb(mappa { rk: id })) apre la schermata: tocca un ruolo, poi chi lo copre
    // (una persona per ruolo, nessuno su due ruoli); «Conferma» quando sono tutti coperti, o «Lascia scoperto» un ruolo (id "").
    // K.plan.fit(rk, id) 0..2 (con hints: ★★ / ★ accanto al nome) · get(rk) · last() ultima mappa confermata · html() nel diario. L'esito lo decide la saga.
    const PLN = cfg.plan && CRW && (() => {
      const P0 = cfg.plan, R = P0.roles || {}, fit = (rk, id) => ((R[rk] && R[rk].fit) || {})[id] | 0, stars = (n) => (P0.hints === false ? "" : n >= 2 ? " ★★" : n === 1 ? " ★" : "");
      const get = (rk) => F.get("pl_" + rk, ""), last = () => { const m = {}; Object.keys(R).forEach((rk) => { if (F.get("pl_" + rk, null) !== null) m[rk] = get(rk); }); return m; };
      const html = () => { const m = last(), ks = Object.keys(m); return ks.length ? `<br><br><b>${esc(P0.name || "Il Piano")}</b><br>` + ks.map((rk) => `${esc(R[rk].icon || "•")} ${esc(R[rk].n)}: <b>${m[rk] ? esc(CRW.members[m[rk]].n) : "scoperto"}</b>`).join("<br>") : ""; };
      function open(o, back, inZone, cb, sel) {
        const rs = (o.roles || []).filter((rk) => R[rk]), pool = (o.pool || CRW.list()).filter((id) => CRW.members[id]); sel = sel || {};
        const show = (head, opts) => (inZone ? api.trAsk("voce", head, opts, bgNow()) : api.scene(BG0, "voce", head, opts, JN()));
        const nm = (id) => (id ? `${CRW.members[id].icon || ""} ${CRW.members[id].n}` : "— scoperto —");
        const head = `<b>${esc(o.title || P0.name || "Il Piano")}</b><br><span style="color:var(--dim)">${esc(o.q || "Tocca un ruolo e scegli chi lo copre. Una persona per ruolo.")}</span>`;
        const opts = rs.map((rk) => ({ label: `${R[rk].icon || "•"} ${R[rk].n}: ${rk in sel ? nm(sel[rk]) : "?"}`, sub: String(R[rk].d || "").slice(0, 90), fn: () => {
          const busy = Object.keys(sel).filter((k) => k !== rk).map((k) => sel[k]);
          const ch = pool.filter((id) => !busy.includes(id)).map((id) => ({ label: `${nm(id)}${stars(fit(rk, id))}`, sub: String(CRW.members[id].role || "").slice(0, 80), fn: () => { sel[rk] = id; SFX.ding(); open(o, back, inZone, cb, sel); } }));
          ch.push({ label: "— Lascia scoperto", sub: "Nessuno copre questo ruolo", fn: () => { sel[rk] = ""; open(o, back, inZone, cb, sel); } });
          ch.push({ label: "◂ Torna al piano", fn: () => open(o, back, inZone, cb, sel) });
          show(`<b>${esc(R[rk].icon || "")} ${esc(R[rk].n)}</b><br><span style="color:var(--dim)">${esc(R[rk].d || "")}</span>`, ch);
        } }));
        const full = rs.every((rk) => rk in sel);
        opts.push({ label: "✅ Conferma il piano", sub: full ? "Non si torna indietro" : "Prima copri (o lascia scoperto) ogni ruolo", big: true, cls: "hot", disabled: !full, fn: () => { rs.forEach((rk) => F.set("pl_" + rk, sel[rk])); safe(() => cb(Object.assign({}, sel)), null); } });
        if (back) opts.push({ label: "◂ Più tardi", fn: back });
        show(head, opts);
      }
      return { open, fit, get, last, html, roles: R };
    })();

    // -------------------------------------------------------------- A SCORRIMENTO (cfg.scroll): livelli platform 2D in pixel art (motore js/scorri.js o uno con la stessa interfaccia)
    // cfg.scroll = { eng: "__scorri", name: "I livelli", levels: { id: { name, icon, d, theme, map: [righe], signs: [testi], boss } }, bonus(K) → 0..2 pezzi d'armatura in più }
    // K.scroll.play(id, o, cb(r)) gioca il livello con ownMatch; r = { win, quit, coins, ban, banTot, time, sponde }. Record nei flag: sc_<id>_w vinto, sc_<id>_b stendardi (maschera),
    // sc_<id>_c gettoni migliori, sc_<id>_t tempo migliore (s). won(id) · ban(id) · banTot(id) · total() [trovati, totali] · open(back) Mappa dei livelli (in una zona: rigioca i vinti) · html() nel diario
    const SCR = cfg.scroll && (() => {
      const C0 = cfg.scroll, LV = C0.levels || {}, bits = (n) => { let c = 0; n |= 0; while (n) { c += n & 1; n >>>= 1; } return c; };
      const banTot = (id) => ((LV[id] && LV[id].map) || []).join("").split("S").length - 1;
      const won = (id) => F.is("sc_" + id + "_w"), ban = (id) => bits(F.get("sc_" + id + "_b", 0));
      const total = () => Object.keys(LV).reduce((a, id) => [a[0] + ban(id), a[1] + banTot(id)], [0, 0]);
      function play(id, o, cb) {
        const L = LV[id]; if (!L) return safe(() => cb({ win: false }), null);
        const eng = window[C0.eng || "__scorri"], bonus = safe(() => (C0.bonus ? C0.bonus(K) : 0), 0) | 0, buffs = arr(safe(() => (C0.buffs ? C0.buffs(K) : []), []));
        ownMatch(eng.start, Object.assign({ title: L.name, level: Object.assign({ id, kit: C0.kit }, L), bonus, buffs }, o || {}, { done: (r) => {
          r = r || {};
          if (r.win) { F.set("sc_" + id + "_w", true); F.set("sc_" + id + "_b", (F.get("sc_" + id + "_b", 0) | (r.banMask | 0))); if ((r.coins | 0) > F.get("sc_" + id + "_c", 0)) F.set("sc_" + id + "_c", r.coins | 0); const t = r.time | 0, bt = F.get("sc_" + id + "_t", 0); if (t && (!bt || t < bt)) F.set("sc_" + id + "_t", t); }
          safe(() => cb(r), null);
        } }));
      }
      const line = (id) => { const L = LV[id], n = banTot(id), t = F.get("sc_" + id + "_t", 0); return `${L.icon || "🏰"} ${L.name}: ${won(id) ? "✓" : "—"}${n ? ` · ${C0.banIcon || "🚩"} ${ban(id)}/${n}` : ""} · 🪙 ${F.get("sc_" + id + "_c", 0)}${t ? ` · ⏱ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}` : ""}`; };
      const html = () => { const ids = Object.keys(LV).filter(won); if (!ids.length) return ""; const tt = total(); return `<br><br><b>${esc(C0.name || "I livelli")}</b> (${esc((C0.banName || "Stendardi").toLowerCase())} ${tt[0]}/${tt[1]})<br>` + ids.map((id) => esc(line(id))).join("<br>"); };
      function open(back) {
        const ids = Object.keys(LV).filter(won), tt = total();
        const opts = ids.map((id) => ({ label: line(id), sub: LV[id].d || "Rigioca per gli stendardi mancanti e per migliorare il tempo", fn: () => play(id, {}, (r) => say([["voce", r.win ? `Livello superato. Gettoni ${r.coins | 0}, ${esc((C0.banName || "Stendardi").toLowerCase())} trovati ${r.ban | 0}/${r.banTot | 0}.` : "Livello lasciato a metà. I record restano quelli di prima."]], () => open(back))) }));
        opts.unshift({ label: "🎮 " + (C0.practiceName || "Cortile d'allenamento"), sub: C0.practiceSub || "Prova subito i comandi a scorrimento: salto, calcio, sponda, molla", fn: () => practice(() => open(back)) });
        opts.push({ label: "◂ Indietro", fn: back || done });
        ask("voce", `<b>${esc(C0.name || "I livelli")}</b><br><span style="color:var(--dim)">${ids.length ? `${esc(C0.banName || "Stendardi")} trovati: ${tt[0]}/${tt[1]}. I livelli superati si rigiocano quando vuoi.` : esc(C0.hint || "Nessun livello superato, per ora. Intanto puoi allenarti nel cortile.")}</span>`, opts);
      }
      function practice(cb) { const eng = window[C0.eng || "__scorri"], buffs = arr(safe(() => (C0.buffs ? C0.buffs(K) : []), [])); ownMatch(eng.start, { title: C0.practiceName || "Cortile d'allenamento", level: C0.practice ? Object.assign({ id: "prova", kit: C0.kit }, C0.practice) : undefined, kit: C0.kit, bonus: safe(() => (C0.bonus ? C0.bonus(K) : 0), 0) | 0, buffs, done: () => safe(() => cb(), null) }); }
      return { play, practice, won, ban, banTot, total, open, html, levels: LV };
    })();

    // -------------------------------------------------------------- IL REPERTORIO (cfg.rhythm, opt-in): brani a tempo col motore js/ritmo.js (o uno con la stessa interfaccia)
    // cfg.rhythm = { eng: "__ritmo", name: "Il Repertorio", songs: { id: { n, icon, d, song: id | {…}, mode, venue, need } }, mates(K) → [{ id, n }] }
    // K.rhythm.play(id, o, cb(r)) suona il brano con ownMatch (r: win, a = precisione %, data.stars). Record nei flag: rp_<id>_w vinto, rp_<id>_s stelle migliori (0-3),
    // rp_<id>_p precisione migliore (%), rp_last precisione dell'ultima esecuzione. won(id) · stars(id) · best(id) · last() · morale() 0..2 (per la partita dopo: 2 se l'ultima
    // esecuzione è da 3 stelle, 1 se da 2) · total() [stelle, massimo] · open(back) il Repertorio (rigioca i brani già suonati, più una prova libera) · html() nel diario
    const RIT = cfg.rhythm && (() => {
      const C0 = cfg.rhythm, SG = C0.songs || {}, eng = () => window[C0.eng || "__ritmo"];
      const won = (id) => F.is("rp_" + id + "_w"), stars = (id) => F.get("rp_" + id + "_s", 0) | 0, best = (id) => F.get("rp_" + id + "_p", 0) | 0, last = () => F.get("rp_last", 0) | 0;
      const morale = () => { const p = last(); return p >= 90 ? 2 : p >= 75 ? 1 : 0; };
      const total = () => Object.keys(SG).reduce((a, id) => [a[0] + stars(id), a[1] + 3], [0, 0]);
      const mates = () => arr(safe(() => (C0.mates ? C0.mates(K) : []), []));
      function play(id, o, cb) {
        const S0 = SG[id], E0 = eng(); if (!S0 || !E0) return safe(() => cb({ win: false }), null);
        ownMatch(E0.start, Object.assign({ title: S0.n, song: S0.song || id, mode: S0.mode, venue: S0.venue, need: S0.need, mates: mates() }, o || {}, { done: (r) => {
          r = r || {}; const p = r.a | 0, st = (r.data && r.data.stars) | 0; F.set("rp_last", p);
          if (r.win) { F.set("rp_" + id + "_w", true); if (st > stars(id)) F.set("rp_" + id + "_s", st); if (p > best(id)) F.set("rp_" + id + "_p", p); }
          safe(() => cb(r), null);
        } }));
      }
      const line = (id) => { const S0 = SG[id], s = stars(id); return `${S0.icon || "🎼"} ${S0.n}: ${"★".repeat(s)}${"☆".repeat(3 - s)} · ${best(id)}%`; };
      const html = () => { const ids = Object.keys(SG).filter(won); if (!ids.length) return ""; const tt = total(); return `<br><br><b>${esc(C0.name || "Il Repertorio")}</b> (stelle ${tt[0]}/${tt[1]})<br>` + ids.map((id) => esc(line(id))).join("<br>"); };
      function open(back) {
        const ids = Object.keys(SG).filter(won), tt = total();
        const opts = ids.map((id) => ({ label: line(id), sub: SG[id].d || "Rigioca per le stelle mancanti", fn: () => play(id, {}, (r) => say([["voce", r.win ? `Brano suonato: precisione ${r.a | 0}%.` : "Brano interrotto. I record restano quelli di prima."]], () => open(back))) }));
        opts.unshift({ label: "🎼 " + (C0.practiceName || "Prova libera"), sub: C0.practiceSub || "Una scala per scaldare le mani: non conta nulla", fn: () => ownMatch(eng().start, { title: C0.practiceName || "Prova libera", song: "prova", need: 0.2, mates: mates(), done: () => open(back) }) });
        opts.push({ label: "◂ Indietro", fn: back || done });
        ask("voce", `<b>${esc(C0.name || "Il Repertorio")}</b><br><span style="color:var(--dim)">${ids.length ? `Stelle: ${tt[0]}/${tt[1]}. I brani già suonati si rigiocano quando vuoi.` : esc(C0.hint || "Nessun brano suonato, per ora.")}</span>`, opts);
      }
      return { play, open, html, won, stars, best, last, morale, total, songs: SG };
    })();

    // -------------------------------------------------------------- LE COSTRUZIONI (cfg.build): cantieri sulla mappa, si costruisce con una risorsa e resta tra i capitoli
    // cfg.build = { name, res: "legno" (una delle stats, si spende), empty: "O" (tessera del cantiere vuoto), kinds: { id: { n, icon, tile, cost, d } },
    //   sites: { id: { zone, at: [tx, ty], tag, n } }, when(K) → true quando i cantieri si vedono (di base sempre) }
    // Sulla zona il cantiere è la tessera `empty` finché è vuoto, poi la tessera del tipo costruito; toccandolo si apre la scelta (costruisci, smonta).
    // K.build.at(site) tipo o "" · place(site, kind) (false se manca la risorsa) · remove(site) (rende metà) · list(tag) [{ site, kind, tag }] · count(kind, tag)
    // · open(site, back) · on() · html() nel diario. Le costruzioni sono flag della saga (bd_<site>): restano capitolo dopo capitolo.
    const BLD = cfg.build && (() => {
      const C0 = cfg.build, KD = C0.kinds || {}, ST0 = C0.sites || {}, RES = C0.res, EMP = C0.empty || "O";
      const on = () => !C0.when || !!safe(() => C0.when(K), true);
      const at = (s) => (ST0[s] && KD[F.get("bd_" + s, "")] ? F.get("bd_" + s, "") : "");
      const have = () => (RES ? stat(RES) : 999), rn = () => (RES && STATS[RES] && STATS[RES][3]) || RES || "";
      const tileOf = (s) => { const k = at(s); return k ? KD[k].tile : on() ? EMP : null; };
      const paint = (s) => { const d = ST0[s], t = d && tileOf(s); if (t && api && api.trZone() === d.zone) setTiles(d.at[0], d.at[1], d.at[0], d.at[1], t); };
      const place = (s, k) => { if (!ST0[s] || !KD[k] || at(s)) return false; const c = KD[k].cost | 0; if (RES && c > have()) return false; if (RES && c) bond(RES, -c); F.set("bd_" + s, k); SFX.ding(); paint(s); return true; };
      const remove = (s) => { const k = at(s); if (!k) return false; F.set("bd_" + s, ""); if (RES) bond(RES, Math.floor((KD[k].cost | 0) / 2)); paint(s); return true; };
      const list = (tag) => Object.keys(ST0).filter((s) => at(s) && (tag == null || ST0[s].tag === tag)).map((s) => ({ site: s, kind: at(s), tag: ST0[s].tag }));
      const count = (k, tag) => list(tag).filter((x) => x.kind === k).length;
      const apply = (zid, Ls) => Object.keys(ST0).forEach((s) => { const d = ST0[s]; if (d.zone !== zid) return; const t = tileOf(s); if (t) Ls.put(d.at[0], d.at[1], t); });
      const acts = (zid, Z) => Object.keys(ST0).forEach((s) => { const d = ST0[s]; if (d.zone === zid) Z.act[d.at[0] + "," + d.at[1]] = "🔨 " + (C0.name || "Costruisci"); });
      function open(s, back) {
        const d = ST0[s], k = at(s), b = back || done; if (!d) return b();
        const head = `<b>🔨 ${esc(d.n || s)}</b><br><span style="color:var(--dim)">${k ? `Qui c'è: ${esc(KD[k].icon || "")} ${esc(KD[k].n)}. ${esc(KD[k].d || "")}` : "Cantiere vuoto. Cosa ci costruisci?"}${RES ? ` · ${esc(rn())}: ${have()}` : ""}</span>`;
        const opts = k ? [{ label: `🪓 Smonta ${KD[k].n}`, sub: RES ? `Ti tornano ${Math.floor((KD[k].cost | 0) / 2)} di ${rn()}` : "", fn: () => { remove(s); open(s, back); } }]
          : Object.keys(KD).map((id) => { const c = KD[id].cost | 0, ok = !RES || c <= have(); return { label: `${KD[id].icon || "•"} ${KD[id].n} · ${c}${RES ? " " + rn() : ""}`, sub: ok ? String(KD[id].d || "").slice(0, 90) : `Serve più ${rn()} (${have()}/${c})`, disabled: !ok, fn: () => { place(s, id); say([["voce", `${KD[id].icon || ""} ${KD[id].n}: fatto. ${esc(d.n || "")}`]], b); } }; });
        opts.push({ label: "◂ Lascia stare", fn: b });
        api.trAsk("voce", head, opts, bgNow());
      }
      const tap = (zid, tx, ty) => { if (!on()) return false; const s = Object.keys(ST0).find((k) => ST0[k].zone === zid && ST0[k].at[0] === tx && ST0[k].at[1] === ty); if (!s) return false; open(s); return true; };
      const html = () => { const L = list(); return L.length ? `<br><br><b>${esc(C0.name || "Le Costruzioni")}</b>${RES ? ` · ${esc(rn())} ${have()}` : ""}<br>` + L.map((x) => `${esc(KD[x.kind].icon || "•")} ${esc(KD[x.kind].n)} <span style="color:var(--dim)">· ${esc(ST0[x.site].n || x.site)}</span>`).join("<br>") : ""; };
      return { at, place, remove, list, count, open, on, html, apply, acts, tap, kinds: KD, sites: ST0 };
    })();

    // -------------------------------------------------------------- IL RICORDO (cfg.recall, opt-in): la stessa zona in due versioni, «come la racconta» e «com'è andata»
    // cfg.recall = { name: "Il Ricordo", icon: "🎞️", era: "vero" (nome dell'epoca in spec.eras della zona: la versione vera), tile: "§" (tessera solida della discrepanza, la saga la disegna),
    //   after: ":" (tessera che resta dopo averla trovata), tellLabel, trueLabel, marks: { id: { zone, at: [tx, ty], t, d } }, when(K) → di base sempre }
    // La zona base è la versione raccontata; la zona con eras[era] è quella vera. Nel menu c'è il pulsante per passare dall'una all'altra (solo nelle zone che hanno la versione vera).
    // Nella versione vera le discrepanze non ancora trovate sono la tessera `tile`: toccandole diventano una «Pagina vera» (flag rc_<id>, resta tra i capitoli).
    // K.recall: isTrue(zid) · toggle() · found(id) · count(zone?) [trovate, totali] · list() · mark(id) (la segna da codice) · open() · html() nel diario
    const RCL = cfg.recall && (() => {
      const C0 = cfg.recall, MK = C0.marks || {}, ERA = C0.era || "vero", TL = C0.tile || "§", AF = C0.after || ":";
      const on = () => !C0.when || !!safe(() => C0.when(K), true);
      const found = (id) => F.is("rc_" + id);
      const isTrue = (zid) => { const z = zid || (api && api.trZone && api.trZone()); return !!z && eraOf(z) === ERA; };
      const has = (zid) => { const z = ZONES[zid || (api && api.trZone && api.trZone())]; return !!(z && z.spec.eras && z.spec.eras[ERA]); };
      const ids = (zone) => Object.keys(MK).filter((id) => zone == null || MK[id].zone === zone);
      const count = (zone) => { const L = ids(zone); return [L.filter(found).length, L.length]; };
      const list = () => ids().filter(found);
      const apply = (zid, Ls) => { if (!on() || !isTrue(zid)) return; ids(zid).forEach((id) => { if (!found(id)) Ls.put(MK[id].at[0], MK[id].at[1], TL); }); };
      const acts = (zid, Z) => { if (ids(zid).length) Z.act[TL] = "🔎 " + (C0.look || "Guarda meglio"); };
      function mark(id) { const d = MK[id]; if (!d || found(id)) return false; F.set("rc_" + id, true); SFX.ding(); note((C0.pageName || "Pagina vera") + ": " + (d.t || id)); if (api && api.trZone() === d.zone) setTiles(d.at[0], d.at[1], d.at[0], d.at[1], AF); return true; }
      const tap = (zid, tx, ty) => {
        if (!on() || !isTrue(zid)) return false; const id = ids(zid).find((k) => MK[k].at[0] === tx && MK[k].at[1] === ty); if (!id || found(id)) return false;
        mark(id); const n = count(), d = MK[id];
        say([["voce", `<b>🎞️ ${esc(C0.pageName || "Pagina vera")}: ${esc(d.t || "")}</b><br>${d.d || ""}`], ["voce", `${esc(C0.name || "Il Ricordo")}: ${n[0]}/${n[1]}.`]], done); return true;
      };
      function toggle() {
        const z = api && api.trZone(); if (!z || !has(z)) return false;
        if (isTrue(z)) { K.setEra(z, null); note((C0.name || "Il Ricordo") + ": " + (C0.tellLabel || "come la racconta")); } else K.setEra(z, ERA);
        return true;
      }
      const html = () => { const L = list(); return L.length ? `<br><br><b>${esc(C0.name || "Il Ricordo")}</b> (${count()[0]}/${count()[1]})<br>` + L.map((id) => `🎞️ <b>${esc(MK[id].t || id)}</b> <span style="color:var(--dim)">${esc(String(MK[id].d || "").replace(/<[^>]+>/g, "").slice(0, 120))}</span>`).join("<br>") : ""; };
      const btn = () => { const z = api && api.trZone(); if (!on() || !z || !has(z)) return []; const t = isTrue(z), n = count(ZONES[z] ? z : null); return [{ label: `${C0.icon || "🎞️"} ${t ? (C0.tellLabel || "Come la racconta Leo") : (C0.trueLabel || "Com'è andata davvero")}`, sub: t ? "Torna alla versione raccontata" : `Cerca le differenze · ${n[0]}/${n[1]} in questa zona`, cls: "hot", fn: () => { done(); setTimeout(() => toggle(), 30); } }]; };
      return { found, isTrue, has, count, list, mark, toggle, apply, acts, tap, html, btn, marks: MK, era: ERA, tile: TL };
    })();

    // -------------------------------------------------------------- IL BIVIO DEI POTERI (cfg.perks): scelta di 1 potere su 3, che resta tra i capitoli
    // cfg.perks = { name, perks: { id: { n, icon, d, max (di base 3), tag } } }. I livelli sono flag della saga (pk_<id>), quindi restano e si rigiocano coi capitoli.
    // K.perks.offer({ n: 3, tag, q: "domanda" }, cb(id)) apre la scelta (cb(null) se non c'è più niente da prendere) · lv(id) · give(id) · all() { id: lv }
    // · list() [{ id, lv }] · html() nel diario. Un motore (es. js/assedio.js) li riceve come poteri di partenza: K.minigame(start, { perks: K.perks.all() }, cb).
    const PRK = cfg.perks && (() => {
      const C0 = cfg.perks, PK = C0.perks || {};
      const lv = (id) => F.get("pk_" + id, 0) | 0, mx = (id) => (PK[id] && PK[id].max) || 3;
      const give = (id) => { if (!PK[id] || lv(id) >= mx(id)) return false; F.set("pk_" + id, lv(id) + 1); SFX.ding(); return true; };
      const all = () => { const o = {}; Object.keys(PK).forEach((id) => { if (lv(id)) o[id] = lv(id); }); return o; };
      const list = () => Object.keys(all()).map((id) => ({ id, lv: lv(id) }));
      const pool = (tag) => Object.keys(PK).filter((id) => lv(id) < mx(id) && (!tag || !PK[id].tag || PK[id].tag === tag));
      function offer(o, cb) {
        o = o || {}; const p = pool(o.tag); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
        const pick = p.slice(0, o.n || 3); if (!pick.length) return cb && cb(null);
        const head = `<b>${esc(C0.name || "Il Bivio dei Poteri")}</b><br><span style="color:var(--dim)">${esc(o.q || "Scegli un potere: resta con te per tutta la saga.")}</span>`;
        api.trAsk("voce", head, pick.map((id) => ({ label: `${PK[id].icon || "✦"} ${PK[id].n} · Liv. ${lv(id) + 1}`, sub: String(PK[id].d || "").slice(0, 100), cls: "pick", fn: () => { give(id); cb && cb(id); } })), bgNow());
      }
      const html = () => { const L = list(); return L.length ? `<br><br><b>${esc(C0.name || "Il Bivio dei Poteri")}</b><br>` + L.map((x) => `${esc(PK[x.id].icon || "✦")} ${esc(PK[x.id].n)} <span style="color:var(--dim)">· Liv. ${x.lv}/${mx(x.id)}</span>`).join("<br>") : ""; };
      return { lv, give, all, list, offer, html, perks: PK };
    })();

    // -------------------------------------------------------------- IL TABELLONE (cfg.board, opt-in): una tirata di gioco dell'oca come pezzo di capitolo (motore js/tabellone.js)
    // cfg.board = { eng: "__tabellone", name: "Il Tabellone", icon: "🪿", cards: { id_oggetto: "id_carta" } (oggetti dello Zaino che diventano carte in mano),
    //   rivals: { chiave: { id, n, icon, col, ai } }, wins: "flag vittorie", caught: "flag bari beccati", quit: "testo se ti alzi dal tavolo" }
    // K.board.play({ title, from, to, rivals: ["chiave"], story: { casella: { who, t, text, opts: [{ label, sub, eff: { move, skip, give, flag, rival, rmove }, after }] } }, diff, bg }, cb(r))
    //   la mano si costruisce dallo Zaino; a fine tirata le carte usate escono dallo Zaino, quelle pescate entrano; r.flags diventano flag della saga; vittorie e bari restano.
    // K.board.wins() · caught() · html() nel diario (tirate giocate, vinte, migliore piazzamento)
    const BRD = cfg.board && (() => {
      const C0 = cfg.board, CARDS = C0.cards || {}, RV = C0.rivals || {}, WF = C0.wins || "bd_wins", CF = C0.caught || "bd_caught";
      const ITEM = {}; Object.keys(CARDS).forEach((k) => (ITEM[CARDS[k]] = k));
      const wins = () => F.get(WF, 0) | 0, caught = () => F.get(CF, 0) | 0, played = () => F.get("bd_played", 0) | 0;
      function play(o, cb) {
        const hand = []; if (INV) Object.keys(CARDS).forEach((it) => { for (let i = 0; i < INV.count(it); i++) hand.push(CARDS[it]); });
        const eng = window[C0.eng || "__tabellone"]; if (!eng || !eng.start) { say([["voce", "Il tabellone non si è caricato. Ricarica la pagina e riprova."]]); return; }
        const go = () => ownMatch(eng.start, Object.assign({ title: C0.name || "Il Tabellone", diff: 1 }, o, { hand, rivals: (o.rivals || []).map((k) => (typeof k === "string" ? RV[k] : k)).filter(Boolean),
          done: (r) => safe(() => {
            r = r || {};
            if (r.quit) return ask("voce", C0.quit || "Ti alzi dal tabellone. La tirata riprende quando vuoi.", [{ label: "🎲 Riprendi la tirata", sub: "Si ricomincia da capo", fn: go }, { label: "◂ Più tardi", fn: () => done() }]);
            if (INV) {
              (r.used || []).forEach((c) => ITEM[c] && INV.take(ITEM[c]));
              const before = {}; hand.forEach((c) => (before[c] = (before[c] || 0) + 1)); (r.used || []).forEach((c) => (before[c] = (before[c] || 0) - 1));
              const after = {}; (r.hand || []).forEach((c) => (after[c] = (after[c] || 0) + 1)); Object.keys(after).forEach((c) => { for (let i = 0; i < after[c] - (before[c] || 0); i++) if (ITEM[c]) INV.give(ITEM[c]); });
            }
            F.set("bd_played", played() + 1); if (r.caught) F.set(CF, caught() + r.caught); if (r.win) F.set(WF, wins() + 1);
            const best = F.get("bd_best", 0) | 0; if (r.rank && (!best || r.rank < best)) F.set("bd_best", r.rank);
            Object.keys(r.flags || {}).forEach((f) => { if (f !== "beccato") F.set(f, true); });
            cb && cb(r);
          }, null) }));
        go();
      }
      const html = () => (played() ? `<br><br><b>${esc((C0.icon || "🪿") + " " + (C0.name || "Il Tabellone"))}</b><br>Tirate giocate ${played()} · vinte ${wins()}${caught() ? " · bari beccati " + caught() : ""}${F.get("bd_best", 0) ? " · miglior piazzamento " + F.get("bd_best", 0) + "°" : ""}` : "");
      return { play, wins, caught, played, html };
    })();

    // -------------------------------------------------------------- IL TACCUINO (cfg.deduce, opt-in): deduzione alla «chi è chi», volti × attributi, conferma a terne
    // cfg.deduce = { name: "Il Taccuino", icon: "📓", group: 3, attrs: { a: { n: "Chi è", opts: { id: "etichetta" } } }, faces: { fid: { t: "posizione nella foto", img: "id_cast", ans: { a: "id" }, hide: true, notes: { k: "testo" } } },
    //   known: { a: ["id", ...] } (opzioni note da subito), photo(g, W, H, f, K, sel) (disegna la foto in testa al taccuino, facoltativo; restituisce [[fid, x, y, r]] per i tocchi), hintKey, onConfirm(K, [fid]) }
    // K.deduce: see(fid) (il volto entra nel taccuino) · learn(attr, id) (un'opzione diventa sceglibile) · note(fid, k) · set(fid, attr, id) → fid confermati ora
    //   ok(fid) · count() · total() · seen(fid) · val(fid, attr) · known(attr, id) · open(back, inZone) · html() (riepilogo nel diario)
    // Le risposte si confermano solo a gruppi di cfg.group (3) volti giusti in tutti gli attributi: così non si va a tentativi. Gli ultimi (meno di 3) si confermano da soli quando sono giusti.
    const DDC = cfg.deduce && (() => {
      const C0 = cfg.deduce, AT = obj(C0.attrs), FC = obj(C0.faces), GRP = Math.max(1, C0.group | 0 || 3), nm = C0.name || "Il Taccuino", ic = C0.icon || "📓";
      const KN = {}; Object.keys(obj(C0.known)).forEach((a) => arr(C0.known[a]).forEach((o) => (KN[a + ":" + o] = 1)));
      const seen = (f) => !!FC[f] && (!FC[f].hide || F.is("dd_s_" + f));
      const known = (a, o) => !!KN[a + ":" + o] || F.is("dd_o_" + a + "_" + o);
      const val = (f, a) => F.get("dd_v_" + f + "_" + a, "") || "";
      const ok = (f) => F.is("dd_k_" + f);
      const right = (f) => Object.keys(AT).every((a) => !FC[f].ans || val(f, a) === FC[f].ans[a]);
      const list = () => Object.keys(FC).filter(seen);
      const count = () => Object.keys(FC).filter(ok).length, total = () => list().length;
      function see(f, quiet) { if (!FC[f] || F.is("dd_s_" + f)) return false; F.set("dd_s_" + f, true); if (!quiet && FC[f].hide && api && api.trToast) safe(() => api.trToast(`${ic} Un volto nuovo nel ${nm}`)); return true; }
      function learn(a, o, quiet) { if (!AT[a] || !obj(AT[a].opts)[o] || known(a, o)) return false; F.set("dd_o_" + a + "_" + o, true); if (!quiet) { SFX.ding(); note(`${nm}: ${AT[a].opts[o]}`); if (api && api.trToast) safe(() => api.trToast(`${ic} ${AT[a].n}: ${AT[a].opts[o]}`)); } return true; }
      function noteF(f, k, quiet) { if (!FC[f] || !obj(FC[f].notes)[k] || F.is("dd_n_" + f + "_" + k)) return false; F.set("dd_n_" + f + "_" + k, true); if (!quiet && api && api.trToast) safe(() => api.trToast(`${ic} Appunto: ${FC[f].t}`)); return true; }
      // conferma: tra i volti non ancora confermati e giusti, a gruppi di GRP; se i non confermati sono meno di GRP basta che siano tutti giusti
      function check() {
        const open = list().filter((f) => !ok(f)), good = open.filter(right); let now = [];
        if (good.length >= GRP) now = good.slice(0, Math.floor(good.length / GRP) * GRP);
        else if (open.length && open.length < GRP && good.length === open.length && list().length === Object.keys(FC).filter((f) => !FC[f].hide || seen(f)).length) now = good;
        now.forEach((f) => F.set("dd_k_" + f, true));
        if (now.length) { SFX.ding(); note(`${nm}: ${now.length} confermati (${count()}/${total()})`); if (C0.onConfirm) safe(() => C0.onConfirm(K, now)); }
        return now;
      }
      function set(f, a, o) { if (!FC[f] || ok(f) || !AT[a]) return []; F.set("dd_v_" + f + "_" + a, o ? String(o).slice(0, 38) : ""); return check(); }
      const hints = () => (C0.hintKey ? safe(() => localStorage.getItem(C0.hintKey) === "1", false) : false);
      function css() {
        if (document.getElementById("ddCss")) return; const st = document.createElement("style"); st.id = "ddCss";
        st.textContent = `.ddOv{position:fixed;inset:0;z-index:290;background:#1b140c;color:#f5ead6;font-family:Georgia,serif;overflow:auto;touch-action:manipulation}.ddOv .wr{max-width:620px;margin:0 auto;padding:8px 8px 70px}
.ddOv h3{margin:4px 0;font:900 18px Georgia,serif;color:var(--ac)}.ddOv .sub{font-size:12px;opacity:.85;margin-bottom:6px}.ddOv canvas{width:100%;height:auto;display:block;border:3px solid #e7dcc4;border-radius:4px;box-shadow:0 4px 16px rgba(0,0,0,.5);background:#3a2c1c}
.ddOv .row{display:flex;gap:8px;align-items:flex-start;border-bottom:1px dashed rgba(245,234,214,.25);padding:7px 2px}.ddOv .row.on{background:rgba(251,191,36,.12)}.ddOv .row.ok{opacity:.92}.ddOv .row img{width:46px;height:46px;border-radius:6px;filter:sepia(.85) contrast(1.05);border:2px solid #7f1d1d;flex:none;background:#4a3a28}
.ddOv .row .tx{flex:1;min-width:0}.ddOv .row b{display:block;font-size:13px}.ddOv .row small{display:block;font-size:11px;opacity:.8;line-height:1.3}.ddOv select{width:100%;margin-top:4px;min-height:34px;font:14px Georgia,serif;background:#f5ead6;color:#1c1917;border-radius:6px;border:1px solid #7f1d1d}
.ddOv .okb{color:#86efac;font-weight:900}.ddOv .ft{position:fixed;left:0;right:0;bottom:0;background:rgba(27,20,12,.96);border-top:1px solid #7f1d1d;padding:8px;display:flex;gap:8px;justify-content:center}.ddOv .ft button{min-height:46px;min-width:140px;border-radius:10px;border:2px solid var(--ac);background:#7f1d1d;color:#fff;font:800 15px Georgia,serif}
.ddOv .bn{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);background:#7f1d1d;color:#fff;border:3px solid #fbbf24;padding:14px 22px;border-radius:12px;font:900 18px Georgia,serif;text-align:center;z-index:2;animation:ddB 2.2s forwards;pointer-events:none}@keyframes ddB{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}80%{opacity:1}100%{opacity:0}}`;
        document.head.appendChild(st);
      }
      function open(back, inZone) {
        css(); const old = document.getElementById("ddOv"); if (old) old.remove();
        const ov = document.createElement("div"); ov.id = "ddOv"; ov.className = "ddOv"; ov.style.setProperty("--ac", TH.accent || "#fbbf24"); document.body.appendChild(ov);
        let sel = null, raf = 0, hot = [];
        const img = (f) => safe(() => (api.portraitImg ? api.portraitImg(FC[f].img || f) : ""), "") || "";
        const opts = (f, a) => { const v = val(f, a), O = obj(AT[a].opts); return `<select data-f="${f}" data-a="${a}"><option value="">— ${esc(AT[a].n)} —</option>${Object.keys(O).filter((o) => known(a, o) || o === v).map((o) => `<option value="${o}"${o === v ? " selected" : ""}>${esc(O[o])}</option>`).join("")}</select>`; };
        function draw() {
          const fl = list(), hn = hints() ? fl.filter((f) => !ok(f) && right(f)).length : -1;
          ov.innerHTML = `<div class="wr"><h3>${ic} ${esc(nm)}</h3><div class="sub">Confermati <b>${count()}/${fl.length}</b> · le risposte si confermano solo a gruppi di ${GRP} giuste.${hn >= 0 ? ` · 💡 Giusti non ancora confermati: <b>${hn}</b>` : ""}</div>`
            + (C0.photo ? `<canvas width="640" height="400"></canvas>` : "")
            + fl.map((f, i) => { const fc = FC[f], O = (a) => obj(AT[a].opts)[fc.ans ? fc.ans[a] : ""] || ""; const ns = Object.keys(obj(fc.notes)).filter((k) => F.is("dd_n_" + f + "_" + k)).map((k) => `<small>✎ ${esc(fc.notes[k])}</small>`).join("");
              return `<div class="row${ok(f) ? " ok" : ""}${sel === f ? " on" : ""}" data-row="${f}"><img alt="" src="${img(f)}"><div class="tx"><b>${i + 1}. ${esc(fc.t)}</b>${ns}`
                + (ok(f) ? Object.keys(AT).map((a) => `<small class="okb">✔ ${esc(O(a))}</small>`).join("") : Object.keys(AT).map((a) => opts(f, a)).join("")) + `</div></div>`; }).join("")
            + `</div><div class="ft"><button type="button" data-x="1">◂ Chiudi il ${esc(nm.replace(/^Il /, ""))}</button></div>`;
          ov.querySelectorAll("select").forEach((s) => (s.onchange = () => { const now = set(s.dataset.f, s.dataset.a, s.value); sel = s.dataset.f; draw(); if (now.length) { const b = document.createElement("div"); b.className = "bn"; b.innerHTML = `✔ ${now.length} confermati<br><small>${count()}/${list().length}</small>`; ov.appendChild(b); setTimeout(() => b.remove(), 2300); } }));
          ov.querySelector("[data-x]").onclick = close;
          const cv = ov.querySelector("canvas"); if (cv) cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 200 / r.height; const h = hot.find(([f, hx, hy, hr]) => Math.hypot(hx - x, hy - y) < hr); if (h && seen(h[0])) { sel = h[0]; draw(); const row = ov.querySelector(`[data-row="${h[0]}"]`); if (row) row.scrollIntoView({ block: "center", behavior: "smooth" }); } };
        }
        function loop() { const cv = ov.querySelector("canvas"); if (cv && C0.photo) { const g = cv.getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); hot = safe(() => C0.photo(g, 320, 200, frNow(), K, sel), []) || []; } raf = requestAnimationFrame(loop); }
        function close() { cancelAnimationFrame(raf); ov.remove(); if (back) back(); else if (inZone) done(); }
        DDC.close = close; draw(); loop();
      }
      const html = () => (total() ? `<br><br><b>${esc(ic + " " + nm)}</b><br>Volti confermati ${count()}/${total()}` : "");
      const api2 = { see, learn, note: noteF, set, ok, count, total, seen, val, known, right, open, html, list, check, close: null, attrs: AT, faces: FC };
      return api2;
    })();

    // -------------------------------------------------------------- IL DOSSIER (cfg.cases): prove e testimonianze, confronti, verdetto
    // cfg.cases = { id_caso: { t, q, items: { id: { t, d, icon, kind: "prova"|"testimonianza" } }, links: [[a, b, "cosa non torna"]], verdicts: [{ id, label, sub }] } }
    // K.dossier: add(caso, item) · has · list(caso) · found(caso) (contraddizioni scoperte) · solid(caso) (0..1) · open(back, inZone, caso) (schermata: tocca due voci
    // per CONFRONTARLE; se una coppia dichiarata in `links` si contraddice, la scopri) · verdict(caso, back, inZone, cb(id, solidità, trovate))
    const DOS = cfg.cases && (() => {
      const C = cfg.cases, has = (c, i) => F.is(`ds_${c}_${i}`), lk = (c) => (C[c] && C[c].links) || [], lf = (c, k) => F.is(`dl_${c}_${k}`);
      const add = (c, i) => { if (!C[c] || !C[c].items[i] || has(c, i)) return false; F.set(`ds_${c}_${i}`, true); SFX.ding(); note("Dossier: " + C[c].items[i].t); return true; };
      const list = (c) => (C[c] ? Object.keys(C[c].items).filter((i) => has(c, i)) : []);
      const found = (c) => lk(c).filter((_, k) => lf(c, k)).length, solid = (c) => (lk(c).length ? found(c) / lk(c).length : 0);
      const html = () => Object.keys(C).filter((c) => list(c).length).map((c) => `<br><br><b>Dossier · ${esc(C[c].t)}</b> (${list(c).length}/${Object.keys(C[c].items).length} voci · ${found(c)}/${lk(c).length} contraddizioni)<br>` + list(c).map((i) => `${esc(C[c].items[i].icon || "🔎")} <b>${esc(C[c].items[i].t)}</b> <span style="color:var(--dim)">${esc(C[c].items[i].d || "")}</span>`).join("<br>")).join("");
      function open(c, back, inZone, sel, msg) {
        const ls = list(c); sel = sel || [];
        const head = `<b>Dossier · ${esc(C[c].t)}</b><br><span style="color:var(--dim)">${esc(C[c].q || "")} Tocca due voci per confrontarle. Contraddizioni: ${found(c)}/${lk(c).length}.</span>${msg ? "<br><br>" + msg : ""}`;
        const opts = ls.map((i) => ({ label: `${sel.includes(i) ? "◉" : "○"} ${C[c].items[i].icon || "🔎"} ${C[c].items[i].t}`, sub: String(C[c].items[i].d || "").slice(0, 80), fn: () => {
          const n = sel.includes(i) ? sel.filter((x) => x !== i) : sel.concat(i).slice(-2);
          if (n.length < 2) return open(c, back, inZone, n, "");
          const k = lk(c).findIndex((l) => (l[0] === n[0] && l[1] === n[1]) || (l[0] === n[1] && l[1] === n[0]));
          if (k >= 0 && !lf(c, k)) { F.set(`dl_${c}_${k}`, true); SFX.choice(); return open(c, back, inZone, [], `<b>Non torna!</b> ${esc(lk(c)[k][2])}`); }
          open(c, back, inZone, [], k >= 0 ? "Già notato." : "Le due voci non si contraddicono.");
        } }));
        opts.push({ label: "◂ Indietro", fn: back });
        if (inZone) return api.trAsk("voce", head, opts, bgNow());
        api.scene(BG0, "voce", head, opts, JN());
      }
      function verdict(c, back, inZone, cb) {
        const head = `<b>Verdetto · ${esc(C[c].t)}</b><br><span style="color:var(--dim)">${esc(C[c].q || "")} Hai ${list(c).length} voci e ${found(c)}/${lk(c).length} contraddizioni.</span>`;
        const opts = (C[c].verdicts || []).map((v) => ({ label: v.label, sub: v.sub, big: v.big, fn: () => cb(v.id, solid(c), found(c)) }));
        opts.push({ label: "◂ Non ancora", fn: back });
        if (inZone) return api.trAsk("voce", head, opts, bgNow());
        api.scene(BG0, "voce", head, opts, JN());
      }
      const pair = (c, a, b) => { if (!has(c, a) || !has(c, b)) return false; const k = lk(c).findIndex((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a)); if (k < 0) return false; if (!lf(c, k)) { F.set(`dl_${c}_${k}`, true); SFX.choice(); } return true; };
      return { add, has, list, pair, found, solid, open, verdict, html, cases: C };
    })();

    // -------------------------------------------------------------- LA ROTTA (cfg.route): viaggio a tappe con risorse
    // cfg.route = { start: "nodo", nodes: { id: { t, icon, zone } }, edges: [[da, a, { benza: 1, umore: 0 }, { when(K), ev(K) → [[chi, testo]…] }]],
    //   rescue: { stat: "benza", n: 2, cost: { umore: 2 }, text } }   (le risorse sono statistiche della saga: stats: { benza: [0, 9, 6, "Benzina"] })
    // K.route: here() · edges() (tappe raggiungibili da qui) · open(back, inZone) (schermata della mappa con costi) · go(nodo, cb) (paga, avanza l'orologio, recita
    // l'evento della tratta, entra nella zona del nodo) · visited(nodo) · set(nodo). Senza tappe pagabili offre il soccorso (rescue), così non ci si blocca mai.
    const RTE = cfg.route && (() => {
      const R = cfg.route, NS = R.nodes || {}, here = () => F.get("rt_at", R.start || Object.keys(NS)[0]), vis = (id) => F.is("rt_v_" + id);
      const edges = () => arr(R.edges).filter((e) => e[0] === here() && NS[e[1]] && (!(e[3] && e[3].when) || safe(() => e[3].when(K), true)));
      const cost = (e) => e[2] || {}, can = (e) => Object.keys(cost(e)).every((k) => stat(k) >= (cost(e)[k] | 0));
      const cTxt = (e) => Object.keys(cost(e)).filter((k) => cost(e)[k]).map((k) => `${(STATS[k] && STATS[k][3]) || k} -${cost(e)[k]}`).join(" · ") || "gratis";
      function go(to, cb) {
        const e = edges().find((x) => x[1] === to); if (!e || !can(e)) return false;
        Object.keys(cost(e)).forEach((k) => bond(k, -(cost(e)[k] | 0)));
        const from = here(); F.set("rt_at", to); F.set("rt_v_" + to, true);
        const enter = () => { if (cb) cb(); enterZone(NS[to].zone); };
        const ev = e[3] && e[3].ev ? safe(() => e[3].ev(K, from, to), null) : null;
        const after = () => { if (ev && ev.length) say(ev, enter); else enter(); };
        if (CLOCK) clkAdvance(1, after); else after();
        return true;
      }
      function open(back, inZone) {
        const es = edges(), okE = es.filter(can);
        const head = `<b>Rotta</b> · ${esc((NS[here()] || {}).t || "")}<br><span style="color:var(--dim)">${Object.keys(STATS).filter((k) => STATS[k][3]).map((k) => `${esc(STATS[k][3])} ${stat(k)}`).join(" · ")}</span>`;
        const opts = es.map((e) => ({ label: `${NS[e[1]].icon || "🛣️"} ${NS[e[1]].t}`, sub: can(e) ? cTxt(e) : "Non puoi: " + cTxt(e), fn: () => { if (!can(e)) return open(back, inZone); go(e[1]); } }));
        if (!okE.length && R.rescue) opts.push({ label: "🆘 " + (R.rescue.label || "Chiedi aiuto"), sub: Object.keys(R.rescue.cost || {}).map((k) => `${(STATS[k] && STATS[k][3]) || k} -${R.rescue.cost[k]}`).join(" · "), fn: () => { Object.keys(R.rescue.cost || {}).forEach((k) => bond(k, -R.rescue.cost[k])); bond(R.rescue.stat, R.rescue.n || 2); say([["voce", R.rescue.text || "Qualcuno ti dà una mano. Costa qualcosa."]], () => open(back, inZone)); } });
        opts.push({ label: "◂ Indietro", fn: back });
        if (inZone) return api.trAsk("voce", head, opts, bgNow());
        api.scene(BG0, "voce", head, opts, JN());
      }
      const html = () => `<br><br><b>Rotta</b> ${Object.keys(NS).map((id) => `${here() === id ? "📍" : vis(id) ? "✓" : "·"} ${esc(NS[id].t)}`).join(" → ")}`;
      return { here, edges, open, go, visited: vis, set: (id) => { if (NS[id]) F.set("rt_at", id); }, nodes: NS, html };
    })();

    // -------------------------------------------------------------- L'ALBUM (cfg.catch): cattura, squadra di figure, lotta a turni
    // cfg.catch = { name, max: 3, beats: { aria: "campo", campo: "ombra", ombra: "aria" }, bait: "id_oggetto_esca",
    //   temps: { timida: "parla", fiera: "sfida", vanitosa: "esca", curiosa: "gioca" },
    //   figs: { id: { n, icon, type: "campo|aria|ombra|cuore", temper, hp, atk, def, moves: [[nome, potenza, tipizzata]…, [nome, 0, 0, "heal"]], evo: [id, livello], hint, win, d } } }
    // K.catch: add(id) (true se nuova) · own · list() · team() · toggle(id) · lv(id) · approach(id, { done(preso) }) (scelta: parlare, sfidare, esca, giocare: la giusta dipende dal carattere)
    // · battle([id | [id, liv]], { title, done(r) }) (lotta 3 contro 3 col motore js/figurine-lotta.js; chi vince guadagna esperienza ed evolve) · open(back, inZone) (l'Album) · html()
    const CAT = cfg.catch && (() => {
      const C0 = cfg.catch, FG = C0.figs || {}, MAXT = C0.max || 3, TEMP = C0.temps || { timida: "parla", fiera: "sfida", vanitosa: "esca", curiosa: "gioca" };
      const HOW = { parla: ["🗣️ Parli piano", "Per le timide"], sfida: ["⚔️ La sfidi", "Lotta: se vinci, è tua"], esca: ["🍬 Offri un'esca", "Per le vanitose"], gioca: ["🎲 Giochi con lei", "Per le curiose"] };
      const EVO = Object.keys(FG).filter((k) => FG[k].evo).map((k) => FG[k].evo[0]), SP = Object.keys(FG).filter((k) => !EVO.includes(k));
      const own = (id) => !!FG[id] && F.get("ca_" + id, 0) > 0, dex = (id) => own(id) || (!!FG[id].evo && own(FG[id].evo[0])), xp = (id) => F.get("cx_" + id, 0), lv = (id) => 1 + Math.min(4, Math.floor(xp(id) / 2)), on = (id) => F.get("ct_" + id, 0) > 0;
      const list = () => Object.keys(FG).filter(own).sort((a, b) => F.get("ca_" + a, 0) - F.get("ca_" + b, 0)), team = () => list().filter(on).slice(0, MAXT);
      const add = (id) => { if (!FG[id] || own(id)) return false; const n = F.get("ca_n", 0) + 1; F.set("ca_n", n); F.set("ca_" + id, n); if (team().length < MAXT) F.set("ct_" + id, 1); SFX.ding(); note("Album: " + FG[id].n); safe(() => meet(id)); return true; };
      const toggle = (id) => { if (!own(id)) return false; if (on(id)) { if (team().length <= 1) return false; F.set("ct_" + id, 0); return true; } if (team().length >= MAXT) return false; F.set("ct_" + id, 1); return true; };
      const spec = (id, L) => { const g = FG[id], l = L || lv(id); return { id, n: g.n, icon: g.icon, type: g.type, hp: (g.hp || 22) + (l - 1) * 3, atk: g.atk || 7, def: (g.def || 4) + (l > 2 ? 1 : 0), lv: l, moves: g.moves }; };
      function grow(ids) {
        const lines = [];
        ids.forEach((id) => {
          F.set("cx_" + id, xp(id) + 1); const g = FG[id];
          if (g.evo && FG[g.evo[0]] && !own(g.evo[0]) && lv(id) >= g.evo[1]) {
            const e = g.evo[0], o = F.get("ca_" + id, 0), t = on(id); F.set("ca_" + id, 0); F.set("ct_" + id, 0); F.set("ca_" + e, o); F.set("ct_" + e, t ? 1 : 0); F.set("cx_" + e, xp(id));
            safe(() => meet(e)); SFX.ding(); lines.push(["voce", `<b>${esc(g.n)} si evolve in ${esc(FG[e].n)}!</b>`]);
          }
        });
        return lines;
      }
      function battle(foes, o) {
        o = o || {}; const tm = team(); if (!tm.length) { say([["voce", "Non hai figure in squadra: apri l'Album dal Libro di Bordo."]]); return false; }
        const fs = arr(foes).map((f) => (Array.isArray(f) ? spec(f[0], f[1]) : spec(f, 1)));
        ownMatch(window.__lotta.start, { team: tm.map((i) => spec(i)), foe: fs, beats: C0.beats, title: o.title || "Lotta di figure", done: (r) => {
          const ev = r.win ? grow(tm) : [];
          const fin = () => { if (o.done) o.done(r); else done(); };
          if (ev.length) say(ev, fin); else fin();
        } });
        return true;
      }
      function approach(id, o) {
        o = o || {}; const g = FG[id]; if (!g) return; const right = TEMP[g.temper];
        const fin = (ok) => { if (o.done) o.done(ok); else done(); };
        const catchIt = (txt) => { add(id); say([[id, txt || g.win || `${g.n} ti segue e si siede nell'Album.`]], () => fin(true)); };
        const head = `<b>${esc(g.n)}</b> ${esc(g.icon)} · ${esc(g.type)}<br><span style="color:var(--dim)">${esc(g.hint || "Ti guarda, in attesa.")}</span>`;
        const opts = Object.keys(HOW).map((k) => ({ label: HOW[k][0], sub: HOW[k][1], fn: () => {
          if (k === "sfida") return battle([id], { title: `Sfida a ${g.n}`, done: (r) => { if (r.win) catchIt(`${g.n} accetta la sconfitta e si fa catturare${right === "sfida" ? " con un sorriso" : ", un po' offesa"}.`); else say([[id, `${g.n} ti guarda con compassione e se ne va nel prato. Tornerà.`]], () => fin(false)); } });
          if (k === "esca") { if (!INV || !INV.has(C0.bait)) return say([["voce", "Non hai esche da offrire."]], () => approach(id, o)); INV.take(C0.bait); }
          if (k === right) return catchIt();
          say([[id, `${g.n} non è convinta. ${k === "esca" ? "L'esca è sparita, il carattere no." : "Magari un altro modo."}`]], () => approach(id, o));
        } }));
        opts.push({ label: "◂ Lasci stare", fn: () => fin(false) });
        api.trAsk("voce", head, opts, bgNow());
      }
      function open(back, inZone) {
        const ls = list(), head = `<b>${esc(C0.name || "Album")}</b> (${SP.filter(dex).length}/${SP.length})<br><span style="color:var(--dim)">Tocca per mandare in squadra (${team().length}/${MAXT}) o tenere nell'album. Triangolo: aria batte campo, campo batte ombra, ombra batte aria.</span>`;
        const opts = ls.map((id) => ({ label: `${on(id) ? "⭐" : "○"} ${FG[id].icon} ${FG[id].n}`, sub: `${FG[id].type} · Liv. ${lv(id)}${FG[id].evo && !own(FG[id].evo[0]) ? " · evolve al " + FG[id].evo[1] : ""}`, fn: () => { toggle(id); open(back, inZone); } }));
        opts.push({ label: "◂ Indietro", fn: back });
        if (inZone) return api.trAsk("voce", head, opts, bgNow());
        api.scene(BG0, "voce", head, opts, JN());
      }
      const html = () => `<br><br><b>${esc(C0.name || "Album")}</b> (${SP.filter(dex).length}/${SP.length})<br>` + Object.keys(FG).map((id) => own(id) ? `${on(id) ? "⭐" : "•"} ${esc(FG[id].icon)} <b>${esc(FG[id].n)}</b> · ${esc(FG[id].type)} · Liv. ${lv(id)}` : `· ???`).join("<br>");
      return { add, own, list, team, toggle, lv, spec, approach, battle, open, html, figs: FG, max: MAXT, total: SP.length, species: SP, dex, complete: () => SP.every(dex) };
    })();

    // -------------------------------------------------------------- PRESSIONE E SFIATO (cfg.steam): una caldaia da dosare
    // cfg.steam = { stat: "pressione", reset: 2, perSlot: 1, warn: 8, hit: { scafo: 1 }, text: [[chi, testo]…] }   (la pressione è una statistica della saga: stats: { pressione: [0, 10, 3] })
    // K.steam: level() · add(n, cb) (se supera il massimo la caldaia va in STALLO: torna a `reset`, perdi `hit`, recita `text`; ritorna false) · vent(n) (sfiato volontario, mai uno stallo)
    // · need(n) (true e spende n se ne hai abbastanza: valvole, passaggi ostruiti, scatti) · bar() (testo ▮▮▮▯) · html(). Con cfg.clock aumenta da sola di `perSlot` a ogni fascia, e va in stallo se tocca il massimo.
    const STM = cfg.steam && (() => {
      const S0 = cfg.steam, k = S0.stat || "pressione", mx = () => STATS[k][1], level = () => stat(k);
      const bar = () => `${"▮".repeat(level())}${"▯".repeat(Math.max(0, mx() - level()))} ${level()}/${mx()}`;
      function stall(cb) {
        bond(k, -(level() - (S0.reset == null ? 2 : S0.reset))); Object.keys(S0.hit || {}).forEach((h) => bond(h, -(S0.hit[h] | 0))); safe(() => SFX.choice());
        say(S0.text || [["voce", "La caldaia fischia, trema e sfiata tutto di colpo. Stallo termico: perdi tempo, vapore e un po' di scafo."]], cb || done);
      }
      const add = (n, cb) => { if (level() + n > mx()) { stall(cb); return false; } bond(k, n); if (cb) cb(); return true; };
      const vent = (n) => { bond(k, -(n == null ? 4 : n)); return level(); };
      const need = (n) => { if (level() < n) return false; bond(k, -n); return true; };
      return { level, add, vent, need, bar, stall, html: () => `<br><br><b>${esc(S0.name || "Pressione")}</b> ${bar()}`, max: mx, warn: S0.warn || mx() - 2, perSlot: S0.perSlot | 0 };
    })();

    // -------------------------------------------------------------- ACQUA CHE SALE (cfg.flood): un livello che cresce col tempo e allaga le zone
    // cfg.flood = { stat: "acqua", names: ["Magra", "Alta", "Piena", "Colma", "Esondata"], per: 4, hud: true, onRise(K, livello) { return [["voce", "…"]] } }   (stats: { acqua: [0, 4, 0, "Acqua"] })
    // Ogni zona può avere spec.flood = [[livello, x0, y0, x1, y1, "~"?], …]: dal livello indicato in su quelle caselle diventano acqua (solide) quando la zona viene costruita (entrandoci).
    // Il livello sale da solo di 1 ogni `per` fasce dell'orologio (richiede cfg.clock; per: 0 = solo a mano) e con K.flood.add(n); scende con K.flood.drain(n) o K.flood.set(n).
    // K.flood: get() · max() · name() · add(n) · drain(n) · set(n) · bar() · tick(). Mai caselle allagabili su start, porte, oggetti, PNG o percorso obbligato (il test reachAll va fatto ad ogni livello).
    const FLD = cfg.flood && (() => {
      const F0 = cfg.flood, k = F0.stat || "acqua", mx = () => STATS[k][1], get = () => stat(k), nm = () => (F0.names && F0.names[get()]) || String(get());
      const set = (n) => { bond(k, Math.max(0, Math.min(mx(), n | 0)) - get()); };
      const add = (n) => { set(get() + (n == null ? 1 : n)); return get(); };
      const bar = () => `${"▮".repeat(get())}${"▯".repeat(Math.max(0, mx() - get()))}`;
      function tick() {
        const c = (F.get("fl_c", 0) | 0) + 1; if (c < (F0.per | 0)) { F.set("fl_c", c); return null; }
        F.set("fl_c", 0); if (get() >= mx()) return null; add(1);
        return F0.onRise ? safe(() => F0.onRise(K, get()), null) : null;
      }
      function draw(g) {
        const c = g.canvas, t = `🌊 ${nm()}`; g.save(); g.font = "bold 9px sans-serif"; const w = Math.max(g.measureText(t).width + 12, 8 * mx() + 14), x = c.width - w - 4;
        g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(x, c.height - 29, w, 25); g.fillStyle = "#bae6fd"; g.fillText(t, x + 6, c.height - 19);
        for (let i = 0; i < mx(); i++) { g.fillStyle = i < get() ? (get() >= mx() - 1 ? "#f87171" : "#38bdf8") : "rgba(255,255,255,.2)"; g.fillRect(x + 6 + i * 8, c.height - 14, 6, 6); } g.restore();
      }
      return { get, set, add, drain: (n) => add(-(n == null ? 1 : n)), max: mx, name: nm, bar, tick, draw, per: F0.per | 0, hud: F0.hud !== false };
    })();

    // -------------------------------------------------------------- PESO (cfg.weight): le scelte morali accumulano conseguenze
    // cfg.weight = { axes: { fiducia: ["Fiducia", "🤝"], colpa: ["Colpa", "🕯️"], rabbia: ["Rabbia", "🔥"] } }   (ogni asse è anche una statistica: stats: { fiducia: [0, 9, 0] }…)
    // K.weight: add(asse, n) · get(asse) · top() (asse più alto; a parità il primo) · has(asse, n) · bar() · html()
    // · ask(chi, domanda, [{ label, sub, w: { colpa: 1 }, need: { rabbia: 3 }, fn }], sfondo): come K.ask, ma applica i pesi della scelta e blocca le opzioni che richiedono un asse non abbastanza alto
    const WGT = cfg.weight && (() => {
      const W0 = cfg.weight, AX = Object.keys(W0.axes), nmOf = (a) => W0.axes[a][0], icOf = (a) => W0.axes[a][1] || "";
      const get = (a) => stat(a), has = (a, n) => get(a) >= n;
      const add = (a, n) => { if (!W0.axes[a]) return; bond(a, n | 0); if (window.toast && (n | 0)) safe(() => window.toast(`${nmOf(a)} ${n > 0 ? "+" : ""}${n}`, n > 0 ? "info" : "good", icOf(a))); };
      const top = () => AX.reduce((b, a) => (get(a) > get(b) ? a : b), AX[0]);
      const bar = () => AX.map((a) => `${icOf(a)} ${nmOf(a)} ${"▮".repeat(get(a))}${"▯".repeat(Math.max(0, 5 - get(a)))}`).join(" · ");
      const html = () => `<br><br><b>${esc((W0.name) || "Peso")}</b><br>` + AX.map((a) => `${icOf(a)} ${esc(nmOf(a))} ${get(a)}`).join(" · ");
      const wask = (who, prompt, opts, bg, tm) => ask(who, prompt, opts.map((o) => {
        const lack = Object.keys(o.need || {}).find((a) => !has(a, o.need[a])), wt = Object.keys(o.w || {}).filter((a) => o.w[a]).map((a) => `${o.w[a] > 0 ? "+" : ""}${o.w[a]} ${nmOf(a)}`).join(", ");
        const sub = lack ? `Richiede ${nmOf(lack)} ${o.need[lack]}` : [o.sub, wt && "Peso: " + wt].filter(Boolean).join(" · ");
        return Object.assign({}, o, { sub, disabled: !!lack || !!o.disabled, fn: o.fn && (() => { Object.keys(o.w || {}).forEach((a) => add(a, o.w[a])); o.fn(); }) });
      }), bg, tm);
      return { add, get, top, has, bar, html, ask: wask, axes: AX, name: nmOf };
    })();

    // -------------------------------------------------------------- TERMINALI DI HACKING (cfg.hack = { stat, name, text })
    // Consolle sulla mappa: K.hack.run(titolo, azioni) apre il menu del terminale. Ogni azione { id, label, sub, cost, need, once, alert, run(K) } costa punti della
    // statistica `stat`; se `alert` la rete si allarma (K.hack.heat() sale, le sentinelle dei settori vicini si fanno più numerose). Gli effetti sono flag hk_<id>:
    // K.hack.on(id) li legge (guardie deviate, pavimenti invertiti, serrande aperte). K.hack.reset(id) li rimette com'erano.
    const HCK = cfg.hack && (() => {
      const H0 = cfg.hack, ST = H0.stat, nm = H0.name || "Hacking", on = (id) => F.is("hk_" + id), heat = () => F.get("hk_heat", 0) | 0;
      const spend = (n) => { if (n) bond(ST, -n); };
      const run = (title, acts, back) => ask("voce", `${title}<br><span style="color:var(--dim)">${esc(nm)}: ${stat(ST)} · Allarme: ${heat()}</span>`, acts.map((a) => {
        const isDone = a.once !== false && a.id && on(a.id), lack = (a.cost || 0) > stat(ST), gate = a.when && !a.when(K);
        return { label: (isDone ? "✓ " : "") + a.label, sub: isDone ? "Già eseguito" : lack ? `Servono ${a.cost} ${nm}` : [a.sub, a.cost ? `Costo ${a.cost}` : "", a.alert ? "Allarma la rete" : ""].filter(Boolean).join(" · "), big: a.big, cls: a.cls, disabled: isDone || lack || gate,
          fn: () => { spend(a.cost || 0); if (a.id) F.set("hk_" + a.id, true); if (a.alert) F.set("hk_heat", heat() + 1); SFX.ding(); refreshZone(); if (a.run) a.run(K); else done(); } };
      }).concat([{ label: "Scollegati", fn: back || done }]));
      return { run, on, heat, reset: (id) => { F.set("hk_" + id, false); refreshZone(); }, set: (id) => { F.set("hk_" + id, true); refreshZone(); }, name: nm, stat: ST };
    })();

    // -------------------------------------------------------------- REGISTRO DELLE PRESENZE (cfg.alibi = { name, people: { id: "Nome" }, places: { zona: "Etichetta" }, onFound(p, fascia, K) })
    // Griglia persone x fasce dell'orologio (cfg.clock). Ogni cella ha un AVVISTAMENTO (la persona è stata vista in un luogo: da te entrando in una zona, o riferito da un
    // testimone) e una DICHIARAZIONE (dove dice di essere stata). Se le due non coincidono è una contraddizione, da confrontare dal Registro. K.alibi: see(p, luogo, fascia?)
    // · claim(p, fascia, luogo) · scan(zona, [id…]) (registra chi c'è) · cell(p, fascia) · conflicts() · found() · open(back, inZone). Altra cosa dal Dossier: lì si
    // confrontano voci a coppie, qui conta CHI era DOVE e QUANDO.
    const ALB = cfg.alibi && CLK && (() => {
      const A0 = cfg.alibi, PP = A0.people || {}, PL = A0.places || {}, nS = CLK.slots.length, sl = (x) => (x == null ? clkSlot() : clampI(x | 0, 0, nS - 1, 0));
      const lab = (z) => PL[z] || z, S_ = (p, s) => F.get(`al_s_${p}_${s}`, ""), C_ = (p, s) => F.get(`al_c_${p}_${s}`, ""), Fd = (p, s) => F.is(`al_f_${p}_${s}`);
      const see = (p, z, s) => { if (!PP[p] || !z) return false; s = sl(s); if (S_(p, s) === z) return false; F.set(`al_s_${p}_${s}`, z); return true; };
      const claim = (p, s, z) => { if (!PP[p] || !z) return false; s = sl(s); F.set(`al_c_${p}_${s}`, z); return true; };
      const scan = (z, ids) => { let n = 0; arr(ids).forEach((i) => { if (see(i, z)) n++; }); return n; };
      const conflicts = () => { const out = []; Object.keys(PP).forEach((p) => { for (let s = 0; s < nS; s++) { const c = C_(p, s), v = S_(p, s); if (c && v && c !== v) out.push({ p, s, claim: c, seen: v, found: Fd(p, s) }); } }); return out; };
      const found = () => conflicts().filter((x) => x.found).length;
      function open(back, inZone, msg) {
        const cf = conflicts(), pend = cf.filter((x) => !x.found), names = Object.keys(PP);
        const cell = (p, s) => { const c = C_(p, s), v = S_(p, s), bad = c && v && c !== v; return `<td style="padding:2px 4px;border:1px solid rgba(255,255,255,.12);${bad ? "background:rgba(220,38,38,.25)" : ""}">${v ? "👁 " + esc(lab(v)) : "·"}${c ? `<br><span style="color:var(--dim)">💬 ${esc(lab(c))}</span>` : ""}</td>`; };
        const tbl = `<table style="border-collapse:collapse;font-size:10px;margin-top:6px"><tr><td></td>${CLK.slots.map((x) => `<td style="padding:2px 4px"><b>${esc(x)}</b></td>`).join("")}</tr>${names.filter((p) => { for (let s = 0; s < nS; s++) if (S_(p, s) || C_(p, s)) return true; return false; }).map((p) => `<tr><td style="padding:2px 4px"><b>${esc(PP[p])}</b></td>${CLK.slots.map((_, s) => cell(p, s)).join("")}</tr>`).join("")}</table>`;
        const head = `<b>${esc(A0.name || "Registro delle Presenze")}</b><br><span style="color:var(--dim)">👁 visto in · 💬 dichiara di essere stato in. Dove non coincidono, c'è qualcosa che non torna. Scoperte: ${found()}/${cf.length}.</span>${tbl}${msg ? "<br><br>" + msg : ""}`;
        const opts = pend.map((x) => ({ label: `⚠ ${PP[x.p]} · ${CLK.slots[x.s]}`, sub: `Dice: ${lab(x.claim)} · Visto: ${lab(x.seen)}`, big: true, cls: "hot", fn: () => { F.set(`al_f_${x.p}_${x.s}`, true); SFX.choice(); note("Registro: " + PP[x.p] + " mente"); if (A0.onFound) A0.onFound(x.p, x.s, K); open(back, inZone, `<b>Non torna!</b> ${esc(PP[x.p])} dichiarava ${esc(lab(x.claim))}, ma era in ${esc(lab(x.seen))}.`); } }));
        opts.push({ label: "◂ Indietro", fn: back });
        if (inZone) return api.trAsk("voce", head, opts, bgNow());
        api.scene(BG0, "voce", head, opts, JN());
      }
      return { see, claim, scan, cell: (p, s) => ({ seen: S_(p, sl(s)), claim: C_(p, sl(s)) }), conflicts, found, open, name: A0.name || "Registro delle Presenze" };
    })();

    // -------------------------------------------------------------- CATENA (cfg.chain = { roles: { rk: "etichetta" }, synergy: [[da, a, bonus]…], hero: "jolly", eng: "__catena" }), richiede cfg.crew
    // Passaggi a catena: ogni compagno ha un ruolo (members[id].rk). Un passaggio tra due ruoli con sinergia (es. regista→ala) ha una finestra più larga nel minigioco.
    // K.chain: team() (Campione + schierati: {id,n,icon,rk}) · syn(rkA, rkB) · bonus(rk[]) somma delle sinergie lungo la catena · perfect() catene perfette fatte ·
    // play(opts, cb) apre il minigioco (window[eng].start) con team e sinergie; cb({win, perfect, passes}). Nel diario compare il record «catene perfette».
    const CHN = cfg.chain && CRW && (() => {
      const C0 = cfg.chain, SYN = C0.synergy || [], HR = C0.hero || "jolly";
      const syn = (a, b) => (a === HR || b === HR ? 1 : (SYN.find((q) => q[0] === a && q[1] === b) || [0, 0, 0])[2]);
      const team = () => { const h = hero() || {}; return [{ id: "hero", n: h.name || "Campione", icon: "⭐", rk: HR }].concat(CRW.field().map((id) => { const m = CRW.members[id]; return { id, n: m.n, icon: m.icon || "", rk: m.rk || "" }; })); };
      const bonus = (rks) => rks.reduce((a, r, i) => a + (i ? syn(rks[i - 1], r) : 0), 0);
      const perfect = () => F.get("ch_perf", 0);
      function play(o, cb) {
        const t = team();
        ownMatch(window[C0.eng || "__catena"].start, Object.assign({ team: t, syn, roles: C0.roles || {}, hero: HR }, o, { done: (r) => { if (r && r.perfect) F.add("ch_perf", 1); safe(() => cb(r), null); } }));
      }
      return { team, syn, bonus, perfect, play, roles: C0.roles || {} };
    })();

    // -------------------------------------------------------------- TATTICA (cfg.tactics = { eng: "__tattica", hero: { role: "B", at, df, te }, bonus(K) }), richiede cfg.crew
    // Battaglie a griglia isometrica (js/tattica.js) con la Compagnia: ogni membro ha `tac: { role: "A|C|D|P|B", at, df, te }` accanto a `s`. Il Campione è il Jolly.
    // K.tactics: team() (Campione + schierati, come unità) · play(opts, cb) apre la battaglia (opts: map {name, rows, ps, es} | level, foes [{id,name,role,at,df,te,boss}], turns, title); cb({win, turns, lost, quit}).
    const TAC = cfg.tactics && CRW && (() => {
      const C0 = cfg.tactics, HS = C0.hero || {};
      const unit = (id) => { const m = CRW.members[id], t = m.tac || {}; return { id, name: m.n, role: t.role || "D", at: t.at || 60, df: t.df || 60, te: t.te || 60, saga: cfg.id, col: t.col }; };
      const team = () => { const h = hero() || {}, b = safe(() => (C0.bonus ? C0.bonus(K) : 0), 0) | 0; return [{ id: "hero", name: h.name || "Campione", role: HS.role || "B", at: (HS.at || 62) + b, df: (HS.df || 60) + b, te: (HS.te || 62) + b, saga: cfg.id, col: h.shirt }].concat(CRW.field().map(unit)); };
      function play(o, cb) { ownMatch(window[C0.eng || "__tattica"].start, Object.assign({ units: team(), turns: 0 }, o, { done: (r) => { F.add("tc_battles", 1); if (r && r.win) F.add("tc_wins", 1); safe(() => cb(r), null); } })); }
      return { team, play, wins: () => F.get("tc_wins", 0), battles: () => F.get("tc_battles", 0) };
    })();

    // -------------------------------------------------------------- TETTI (cfg.roof = { name, stat: "vigore", agi: "agilita", hurt: 15, home: [zona, x, y], text })
    // Furtività verticale: sui tetti si passa da un tetto all'altro con il RAMPINO (K.roof.hook, sicuro ma serve Agilità) o con un SALTO (K.roof.leap, a rischio).
    // Una caduta (K.roof.fall) toglie Vigore e riporta all'inizio della zona; a Vigore 0 si è raccolti e riportati a `home`. K.roof.drop(id) stordisce una guardia
    // dall'alto (flag rf_down_<id>: lo spec.npcs della zona la salta con K.roof.down(id)). K.roof.lamp(id) spegne una lampada (flag rf_lamp_<id>, per spec.luci/buio).
    const RFT = cfg.roof && (() => {
      const R0 = cfg.roof, ST = R0.stat || "vigore", AG = R0.agi || "agilita", hurt = R0.hurt || 15, vig = () => stat(ST);
      const roll = () => (typeof window.__roofRoll === "number" ? window.__roofRoll : Math.random());
      const rest = () => { const d = 100 - vig(); if (d > 0) bond(ST, d); };
      function fall(msg) {
        bond(ST, -hurt); const zid = api && api.trZone && api.trZone(), z = ZONES[zid];
        if (vig() <= 0) { rest(); bond(ST, -40); const h = R0.home || [zid, 1, 1]; return say([["voce", (R0.text && R0.text.faint) || "Cadi male. Qualcuno ti raccoglie, ti porta via e ti rimette in piedi."]], () => go(h[0], h[1], h[2])); }
        const b = (z && (z.spec.sneakStart || z.spec.start)) || [1, 1];
        say([["voce", msg || (R0.text && R0.text.fall) || "Cadi. Rotoli, ti rialzi, ricominci dall'inizio del tetto."]], () => go(zid, b[0], b[1]));
      }
      function hook(to, o) {
        o = o || {}; if (stat(AG) < (o.need || 0)) return say([["voce", `Il rampino non regge: servono ${o.need} ${(cfg.stats[AG] || [])[3] || AG} (hai ${stat(AG)}).`]], done);
        say([["voce", o.text || "Lanci il rampino. Si aggancia, tiri, e il mantello ti porta di là."]], () => go(to[0], to[1], to[2]));
      }
      function leap(to, o) {
        o = o || {}; const p = Math.max(0.15, Math.min(0.95, (o.base == null ? 0.55 : o.base) + stat(AG) / 250));
        if (roll() < p) say([["voce", o.ok || "Salti. Per un attimo sei più alto della pioggia, poi il tetto di fronte ti riceve."]], () => go(to[0], to[1], to[2])); else fall(o.fail);
      }
      const down = (id) => F.is("rf_down_" + id), drop = (id) => { F.set("rf_down_" + id, true); refreshZone(); }, lamp = (id) => F.is("rf_lamp_" + id), lampOff = (id) => { F.set("rf_lamp_" + id, true); refreshZone(); };
      return { hook, leap, fall, rest, drop, down, lamp, lampOff, vigor: vig, name: R0.name || "Tetti", stat: ST };
    })();

    // -------------------------------------------------------------- SINTONIZZATORE DI FREQUENZE (cfg.radio, opt-in)
    // cfg.radio = { min: 88.0, max: 108.0, step: 0.1, start: 99.9, name: "Sintonizzatore", icon: "📻", hud: true, presets(K) → [[freq, "etichetta"]…] }
    // Ogni zona può avere spec.signals = [{ id, freq, at: [tx, ty], radius: 10, tol: 0.9, title, lines: [[chi, testo]…], clue, dossier: [caso, voce], lore, flag, tag, when(K), onTune(K) }] (o funzione di K).
    // Più sei vicino a `at` E alla frequenza `freq`, più salgono le tacche (0..5). Con >= 3 tacche puoi sintonizzare e ascoltare il segnale.
    const RAD = cfg.radio && (() => {
      const R0 = cfg.radio, MN = R0.min == null ? 88.0 : +R0.min, MX = R0.max == null ? 108.0 : +R0.max, ST = R0.step || 0.1, S0 = R0.start == null ? 99.9 : +R0.start;
      const nm = R0.name || "Sintonizzatore", ic = R0.icon || "📻";
      const roundF = (v) => Math.round(Math.max(MN, Math.min(MX, +v || S0)) * 10) / 10;
      const freq = () => roundF(F.get("rad_f", S0));
      const tuned = (id) => F.is("rad_t_" + id);
      const sigsOf = (zid) => { const zr = ZONES[zid || (api && api.trZone && api.trZone())]; if (!zr) return []; const raw = zr.spec.signals; return arr(typeof raw === "function" ? safe(() => raw(K), []) : raw).filter((s) => s && s.id && (!s.when || safe(() => s.when(K), true))); };
      const allSigs = () => { const m = {}; Object.keys(ZONES).forEach((z) => sigsOf(z).forEach((s) => { m[s.id] = s; })); return Object.values(m); };
      function scan(zid) {
        const z = zid || (api && api.trZone && api.trZone()), list = sigsOf(z), f = freq();
        const p = api && api.trPos && api.trZone() === z ? api.trPos() : null;
        const px = p ? p[0] / TS : null, py = p ? (p[1] - 4) / TS : null;
        let best = null;
        list.forEach((s) => {
          const rad = s.radius || 11, tol = s.tol || 1.2, df = Math.abs(f - s.freq);
          const dist = s.at && px != null ? Math.hypot(px - s.at[0], py - s.at[1]) : 0;
          const sp = s.at && px != null ? Math.max(0, 1 - dist / rad) : 1;
          const fp = Math.max(0, 1 - df / tol);
          const raw = sp * fp, bars = df <= 0.15 && sp >= 0.45 ? 5 : df <= 0.35 && sp >= 0.32 ? Math.max(3, Math.round(5 * raw)) : Math.round(5 * raw);
          let dir = "";
          if (s.at && px != null && dist > 2.5) {
            const dx = s.at[0] - px, dy = s.at[1] - py;
            dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "verso est" : "verso ovest") : (dy > 0 ? "verso sud" : "verso nord");
          }
          const cand = { sig: s, bars: Math.min(5, bars), dist, df, sp, fp, dir };
          if (!best || cand.bars > best.bars || (cand.bars === best.bars && cand.sp * 0.6 + cand.fp * 0.4 > best.sp * 0.6 + best.fp * 0.4)) best = cand;
        });
        return best || { sig: null, bars: 0, dist: 99, df: 99, sp: 0, fp: 0, dir: "" };
      }
      const barTxt = (b) => "▮".repeat(b) + "▯".repeat(Math.max(0, 5 - b));
      function set(v, quiet) {
        const nv = roundF(v); F.set("rad_f", nv);
        if (!quiet) {
          const sc = scan();
          safe(() => { noise(0.07, 0.025 * (1 - sc.bars * 0.16), 900); if (sc.bars >= 2) tone(420 + sc.bars * 95, 0.08, "sine", 0.03 + sc.bars * 0.008); });
        }
        return nv;
      }
      const step = (dv) => set(freq() + dv);
      const statusTxt = () => { const sc = scan(); return sc.bars >= 3 && sc.sig ? `Segnale forte (${barTxt(sc.bars)}) · ${sc.sig.title || "Portante"}` : `Campo ${barTxt(sc.bars)}`; };
      function tune(id, back, inZone) {
        const z = api && api.trZone && api.trZone(), s = sigsOf(z).find((x) => x.id === id) || allSigs().find((x) => x.id === id);
        if (!s) return (back || done)();
        const first = !tuned(s.id);
        F.set("rad_t_" + s.id, true);
        if (s.tag) F.set("rad_tag_" + s.tag + "_" + s.id, true);
        if (s.flag) F.set(s.flag, true);
        if (s.clue) giveClue(s.clue);
        if (s.dossier && DOS) DOS.add(s.dossier[0], s.dossier[1]);
        if (s.lore) learnLore(s.lore);
        if (first) { SFX.choice(); note(`${nm} (${s.freq.toFixed(1)} MHz): ${s.title || s.id}`); }
        refreshZone();
        const after = () => { if (s.onTune) safe(() => s.onTune(K, first)); else if (back) open(back, inZone); else done(); };
        const ls = typeof s.lines === "function" ? safe(() => s.lines(K, first), []) : arr(s.lines);
        if (ls.length) {
          if (inZone) say(ls, () => { if (s.onTune) safe(() => s.onTune(K, first)); else done(); });
          else api.play(lines(ls, bgNow()), after);
        } else after();
      }
      function open(back, inZone) {
        const f = freq(), sc = scan(), zSigs = sigsOf();
        const show = (head, opts) => (inZone ? api.trAsk("voce", head, opts, bgNow()) : api.scene(BG0, "voce", head, opts, JN()));
        let hint = "Solo fruscio bianco dell'etere.";
        if (sc.sig) {
          if (sc.bars >= 3) hint = `<b>Portante agganciata!</b> «${esc(sc.sig.title || "Segnale")}» (${sc.sig.freq.toFixed(1)} MHz)${tuned(sc.sig.id) ? " · già registrata" : " · pronta all'ascolto"}.`;
          else if (sc.sp < 0.28 && sc.sig.at) hint = `Senti un'armonica lontanissima: prova a camminare <b>${sc.dir || "nella mappa"}</b>.`;
          else if (sc.df > 0.35) hint = `Sei vicino a una sorgente radio${sc.dir ? " (" + sc.dir + ")" : ""}: sposta la ghiera verso i <b>${sc.sig.freq > f ? "MHz più alti (+)" : "MHz più bassi (-)"}</b>.`;
          else hint = `Il segnale trema (${barTxt(sc.bars)}): fai ancora due passi ${sc.dir || "attorno"} o affina i decimi di MHz.`;
        } else if (!zSigs.length) hint = "Nessuna portante attiva in questa stanza.";
        const scalePos = Math.round(((f - MN) / Math.max(0.1, MX - MN)) * 18);
        const dial = "╟" + "─".repeat(scalePos) + "◈" + "─".repeat(Math.max(0, 18 - scalePos)) + "╢";
        const head = `<b>${ic} ${esc(nm)} · ${f.toFixed(1)} MHz</b> · <span style="color:#4fd1a5">${barTxt(sc.bars)}</span><br><span style="font-family:monospace;color:#fde68a">${dial}</span><br><span style="color:var(--dim)">${hint}</span>`;
        const opts = [];
        if (sc.sig && sc.bars >= 3) {
          opts.push({ label: `📡 ${tuned(sc.sig.id) ? "Riascolta" : "Ascolta"}: ${sc.sig.title || sc.sig.freq.toFixed(1) + " MHz"}`, sub: `${sc.sig.freq.toFixed(1)} MHz · segnale ${barTxt(sc.bars)}`, big: true, cls: "hot", fn: () => tune(sc.sig.id, back, inZone) });
        }
        opts.push(
          { label: "◂ -0.1 MHz", sub: `Vai a ${roundF(f - 0.1).toFixed(1)} MHz`, fn: () => { step(-0.1); open(back, inZone); } },
          { label: "▸ +0.1 MHz", sub: `Vai a ${roundF(f + 0.1).toFixed(1)} MHz`, fn: () => { step(0.1); open(back, inZone); } },
          { label: "◂◂ -0.5 MHz", sub: `Salta a ${roundF(f - 0.5).toFixed(1)} MHz`, fn: () => { step(-0.5); open(back, inZone); } },
          { label: "▸▸ +0.5 MHz", sub: `Salta a ${roundF(f + 0.5).toFixed(1)} MHz`, fn: () => { step(0.5); open(back, inZone); } }
        );
        const pres = R0.presets ? arr(safe(() => R0.presets(K), [])) : [];
        pres.forEach(([pf, pl]) => {
          if (Math.abs(pf - f) > 0.04) opts.push({ label: `🎚️ Sintonizza ${(+pf).toFixed(1)} MHz`, sub: pl || "Frequenza annotata", fn: () => { set(pf); open(back, inZone); } });
        });
        opts.push({ label: "◂ Indietro", fn: back || done });
        show(head, opts);
      }
      function draw(g, zid) {
        const c = g.canvas, sc = scan(zid), t = `${ic} ${freq().toFixed(1)} ${barTxt(sc.bars)}`;
        g.save(); g.font = "bold 9px monospace"; const w = g.measureText(t).width + 12;
        g.fillStyle = "rgba(8,14,26,.68)"; g.fillRect(4, 4, w, 13);
        g.fillStyle = sc.bars >= 3 ? "#4fd1a5" : sc.bars >= 1 ? "#fde68a" : "#94a3b8";
        g.fillText(t, 10, 13.5); g.restore();
      }
      const tagCount = (tg) => allSigs().filter((s) => s.tag === tg && tuned(s.id)).length;
      const html = () => {
        const all = allSigs(), got = all.filter((s) => tuned(s.id));
        if (!all.length) return "";
        return `<br><br><b>${ic} ${esc(nm)}</b> (${got.length}/${all.length} frequenze intercettate · ora su ${freq().toFixed(1)} MHz)<br>` +
          (got.length ? got.map((s) => `• <b>${s.freq.toFixed(1)} MHz</b> · ${esc(s.title || s.id)}`).join("<br>") : "<span style='color:var(--dim)'>Nessuna trasmissione registrata, per ora.</span>");
      };
      return { name: nm, icon: ic, freq, set, step, scan, tuned, tune, open, draw, html, statusTxt, tagCount, count: () => allSigs().filter((s) => tuned(s.id)).length, total: () => allSigs().length, hud: R0.hud !== false };
    })();

    // -------------------------------------------------------------- IL TERMOMETRO (cfg.cold, opt-in): il freddo delle zone all'aperto
    // cfg.cold = { name: "Calore", icon: "🌡️", max: 8, sec: 14, home: ["zona", tx, ty] o (K, zid) => [...], onZero(K) → [[chi, testo]] }
    // Nelle zone con spec.cold (true o un moltiplicatore: 2 = il doppio del freddo) il Calore scende di una tacca ogni `sec` secondi.
    // Vicino a una fonte di calore (spec.warm = [[tx, ty, raggio]]: falò, stufe, sorgenti) e negli interni (interior: true) risale.
    // A zero: scena onZero e si riparte da cfg.home col Calore pieno. K.cold = { get, set(n), add(d), warm(n) (= add), max, name, bar() }.
    const COLD = cfg.cold && (() => {
      const C0 = Object.assign({ name: "Calore", icon: "🌡️", max: 8, sec: 14 }, cfg.cold), mx = C0.max | 0 || 8;
      const get = () => clampI(F.get("co_v", mx), 0, mx, mx), set = (n) => { F.set("co_v", clampI(n, 0, mx, mx)); return get(); }, add = (d) => set(get() + (d == null ? 1 : d));
      let acc = 0, busy = false, near = false;
      function tick(zid, spec, px, py, dt) {
        if (busy) return null;
        const tx = px / TS, ty = py / TS, w = arr(spec.warm); near = w.some((h) => Math.hypot(tx - h[0] - 0.5, ty - h[1] - 0.5) <= (h[2] || 2));
        if (near || spec.interior) { acc -= dt; if (acc <= -1.5) { acc = 0; if (get() < mx) { add(1); if (get() === mx) note(C0.icon + " " + C0.name + " al massimo"); } } return null; }
        if (!spec.cold) { acc = 0; return null; }
        acc += dt * (typeof spec.cold === "number" ? spec.cold : 1); if (acc < C0.sec) return null; acc = 0;
        add(-1); if (get() === 2) note(C0.icon + " Hai freddo: cerca un fuoco o un riparo");
        if (get() > 0) return null;
        busy = true; const h = (typeof C0.home === "function" ? safe(() => C0.home(K, zid), null) : C0.home) || [zid, Math.floor(tx), Math.floor(ty)];
        const ls = arr(safe(() => C0.onZero && C0.onZero(K), null)); set(mx);
        setTimeout(() => safe(() => say(ls.length ? ls : [["voce", "Il freddo ti prende alle mani, poi alle ginocchia. Ti risvegli al caldo, avvolto in una coperta."]], () => { busy = false; go(h[0], h[1], h[2]); })), 0);
        return null;
      }
      function draw(g) {
        const c = g.canvas, v = get(), t = `${C0.icon} ${C0.name}`; g.save(); g.font = "bold 9px sans-serif"; const w = Math.max(g.measureText(t).width + 12, 7 * mx + 14), x = c.width - w - 4, y = 4;
        g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(x, y, w, 25); g.fillStyle = near ? "#fdba74" : "#e0f2fe"; g.fillText(t + (near ? " ▲" : ""), x + 6, y + 10);
        for (let i = 0; i < mx; i++) { g.fillStyle = i < v ? (v <= 2 ? "#60a5fa" : v <= mx / 2 ? "#fbbf24" : "#f97316") : "rgba(255,255,255,.2)"; g.fillRect(x + 6 + i * 7, y + 15, 5, 6); }
        if (v <= 2 && Math.floor(frNow() / 20) % 2) { g.fillStyle = "rgba(147,197,253,.18)"; g.fillRect(0, 0, c.width, c.height); }
        g.restore();
      }
      const bar = () => `${"▮".repeat(get())}${"▯".repeat(Math.max(0, mx - get()))}`;
      return { get, set, add, warm: (n) => add(n == null ? 2 : n), max: mx, name: C0.name, icon: C0.icon, bar, tick, draw };
    })();

    // -------------------------------------------------------------- IL CARTELLONE / LA SCALETTA (cfg.billboard, opt-in)
    // cfg.billboard = { name: "Il Cartellone", icon: "🎪", slots: 3, acts: { id: { n, icon, who, d, applause, buff, buffTxt } },
    //   synergies: [{ id, pair: [a, b], n, applause, buff, buffTxt, lines: [[chi, testo]…] }] }
    const BLB = cfg.billboard && (() => {
      const C0 = cfg.billboard, AC = C0.acts || {}, NS = Math.max(1, C0.slots | 0 || 3);
      const SY = Array.isArray(C0.synergies) ? C0.synergies : Object.keys(C0.synergies || {}).map((id) => Object.assign({ id }, C0.synergies[id]));
      const nm = C0.name || "Il Cartellone", ic = C0.icon || "🎪";
      const unlocked = (id) => !!AC[id] && F.is("bb_u_" + id);
      const unlock = (id, quiet) => { if (!AC[id] || unlocked(id)) return false; F.set("bb_u_" + id, true); if (!quiet) { SFX.ding(); note(`${nm}: ${AC[id].n}`); if (api && api.trToast) safe(() => api.trToast(`${ic} Nuovo numero: ${AC[id].n}`)); } return true; };
      const list = () => Object.keys(AC).filter(unlocked);
      const slotCount = () => NS;
      const lineup = () => Array.from({ length: NS }, (_, i) => { const v = F.get("bb_s_" + i, ""); return unlocked(v) ? v : ""; });
      const activeActs = () => lineup().filter(Boolean);
      const activeSynergies = () => { const a = activeActs(); return SY.filter((s) => Array.isArray(s.pair) && s.pair.every((x) => a.includes(x))); };
      const hasSynergy = (sid) => activeSynergies().some((s) => s.id === sid);
      const seenSynergy = (sid) => F.is("bb_sy_" + sid);
      const seenSynergyCount = () => SY.filter((s) => seenSynergy(s.id)).length;
      const applause = () => activeActs().reduce((t, id) => t + (AC[id].applause | 0), 0) + activeSynergies().reduce((t, s) => t + (s.applause | 0), 0);
      const activeBuffs = () => [...new Set(activeActs().map((id) => AC[id].buff).concat(activeSynergies().map((s) => s.buff)).filter(Boolean))];
      const hasBuff = (b) => activeBuffs().includes(b);
      function assign(slotIdx, id) {
        const idx = clampI(slotIdx | 0, 0, NS - 1); if (id && !unlocked(id)) return null;
        for (let i = 0; i < NS; i++) if (i !== idx && F.get("bb_s_" + i, "") === id) F.set("bb_s_" + i, "");
        F.set("bb_s_" + idx, id || "");
        const fresh = activeSynergies().find((s) => !seenSynergy(s.id));
        if (fresh) { F.set("bb_sy_" + fresh.id, true); note(`Intesa scoperta: ${fresh.n}`); }
        return fresh || null;
      }
      const clearSlot = (slotIdx) => { F.set("bb_s_" + clampI(slotIdx | 0, 0, NS - 1), ""); };
      const clear = (slotIdx) => { if (slotIdx == null) { for (let i = 0; i < NS; i++) F.set("bb_s_" + i, ""); } else clearSlot(slotIdx); };
      const statusTxt = () => `${activeActs().length}/${NS} numeri · Applausi +${applause()}`;
      const html = () => {
        const ul = list(); if (!ul.length) return "";
        const lu = lineup(), sy = activeSynergies();
        return `<br><br><b>${esc(ic + " " + nm)}</b> (${activeActs().length}/${NS} in scaletta · Applausi +${applause()})<br>` +
          lu.map((id, i) => `${i + 1}. ${id ? `<b>${esc((AC[id].icon || "•") + " " + AC[id].n)}</b>` : "<span style='color:var(--dim)'>— cornice vuota —</span>"}`).join("<br>") +
          (sy.length ? `<br><span style="color:var(--dim)">Intese attive: ${sy.map((s) => esc(s.n)).join(" · ")}</span>` : "");
      };
      function open(back, inZone, o) {
        o = o || {}; const b = back || done, show = (h, op) => (inZone ? api.trAsk("voce", h, op, bgNow()) : api.scene(BG0, "voce", h, op, JN()));
        const lu = lineup(), sy = activeSynergies(), ul = list();
        const head = `<b>${esc(ic + " " + nm)}</b> · Applausi previsti: <b>+${applause()}</b><br><span style="color:var(--dim)">${esc(o.prompt || "Scegli l'ordine dei numeri nelle cornici della serata. Coppie affiatate sbloccano intese e aiuti in pista.")}${sy.length ? "<br>✨ Intese attive: <b>" + sy.map((s) => esc(s.n + (s.buffTxt ? " (" + s.buffTxt + ")" : ""))).join(" · ") + "</b>" : ""}</span>`;
        const opts = lu.map((cur, idx) => ({
          label: `Cornice ${idx + 1}: ${cur ? (AC[cur].icon || "•") + " " + AC[cur].n : "— vuota —"}`,
          sub: cur ? `${AC[cur].d || ""}${AC[cur].buffTxt ? " · " + AC[cur].buffTxt : ""} (+${AC[cur].applause | 0} applausi)` : (ul.length ? "Tocca per inserire un numero" : "Nessun numero ancora sbloccato"),
          disabled: !ul.length,
          fn: () => {
            const pickOpts = ul.map((id) => ({
              label: `${AC[id].icon || "•"} ${AC[id].n}${lu.includes(id) ? " (già in scaletta)" : ""}`,
              sub: `${AC[id].d || ""}${AC[id].buffTxt ? " · " + AC[id].buffTxt : ""} (+${AC[id].applause | 0})`,
              fn: () => {
                const fresh = assign(idx, id); SFX.ding();
                if (fresh && Array.isArray(fresh.lines) && fresh.lines.length) return say(fresh.lines, () => open(back, inZone, o));
                open(back, inZone, o);
              }
            }));
            if (cur) pickOpts.push({ label: "— Svuota questa cornice", fn: () => { clearSlot(idx); open(back, inZone, o); } });
            pickOpts.push({ label: "◂ Torna al cartellone", fn: () => open(back, inZone, o) });
            show(`<b>Cornice ${idx + 1} · Scegli il numero</b>`, pickOpts);
          }
        }));
        if (typeof o.onConfirm === "function") {
          const min = o.min || 1, ok = activeActs().length >= min;
          opts.push({ label: o.confirmLabel || "✨ Conferma la scaletta e apri il sipario", sub: ok ? `Applausi +${applause()} · ${sy.length} intese` : `Inserisci almeno ${min} numero`, cls: "hot", big: !!o.big, disabled: !ok, fn: () => o.onConfirm({ acts: activeActs(), applause: applause(), buffs: activeBuffs(), synergies: sy.map((s) => s.id) }) });
        }
        opts.push({ label: "◂ Indietro", fn: b });
        show(head, opts);
      }
      return { name: nm, icon: ic, acts: AC, synergies: SY, unlock, unlocked, list, slotCount, lineup, activeActs, assign, clear, clearSlot, applause, activeBuffs, hasBuff, activeSynergies, hasSynergy, seenSynergy, seenSynergyCount, statusTxt, open, html };
    })();

    // -------------------------------------------------------------- IL BANCONE D'IMPAGINAZIONE / PRIMA PAGINA (cfg.press, opt-in)
    // cfg.press = { name: "Il Bancone di Piombo", icon: "📰", masthead: "L'ECO DEL PALLONE",
    //   slots: [["lead", "Titolo d'apertura", "🖋️"], ["photo", "Foto di centro", "📸"], ["col", "Spalla sportiva", "⚽"]],
    //   editions: { 1: "Numero 1 · Edizione del Giovedì", … },
    //   items: { id: { slot: "lead"|"photo"|"col", n, icon, headline, d, w: { verita: 1, tiratura: 0 }, buff, buffTxt, copies, who, bond } } }
    const PRS = cfg.press && (() => {
      const C0 = cfg.press, IT = C0.items || {}, ED = C0.editions || {};
      const SL = Array.isArray(C0.slots) && C0.slots.length ? C0.slots : [["lead", "Titolo d'apertura", "🖋️"], ["photo", "Foto di centro", "📸"], ["col", "Spalla sportiva", "⚽"]];
      const nm = C0.name || "Prima Pagina", ic = C0.icon || "📰", mh = C0.masthead || TITLE;
      const unlocked = (id) => !!IT[id] && F.is("pr_u_" + id);
      const unlock = (id, quiet) => {
        if (!IT[id] || unlocked(id)) return false;
        F.set("pr_u_" + id, true);
        if (!quiet) { SFX.ding(); note(`${nm}: ${IT[id].n}`); if (api && api.trToast) safe(() => api.trToast(`${ic} Pezzo pronto: ${IT[id].n}`)); }
        return true;
      };
      const list = (slot) => Object.keys(IT).filter((id) => unlocked(id) && (!slot || IT[id].slot === slot));
      const draft = () => {
        const o = {};
        SL.forEach(([k]) => { const v = F.get("pr_s_" + k, ""); o[k] = unlocked(v) && IT[v].slot === k ? v : ""; });
        return o;
      };
      function assign(slot, id) {
        if (!SL.some(([k]) => k === slot)) return false;
        if (id && (!unlocked(id) || IT[id].slot !== slot)) return false;
        F.set("pr_s_" + slot, id || ""); return true;
      }
      const clear = (slot) => { if (slot) F.set("pr_s_" + slot, ""); else SL.forEach(([k]) => F.set("pr_s_" + k, "")); };
      const filledCount = () => { const d = draft(); return SL.filter(([k]) => !!d[k]).length; };
      const ready = () => filledCount() >= SL.length;
      function edition(n) {
        if (!F.is("pr_ed_" + n)) return null;
        const raw = String(F.get("pr_ed_" + n + "_s", "")).split("|");
        const slots = {}; SL.forEach(([k], i) => { if (raw[i] && IT[raw[i]]) slots[k] = raw[i]; });
        const leadIt = slots[SL[0][0]] && IT[slots[SL[0][0]]];
        const buffs = Object.values(slots).map((id) => IT[id] && IT[id].buff).filter(Boolean);
        return { n: +n, title: ED[n] || ("Numero " + n), slots, headline: (leadIt && (leadIt.headline || leadIt.n)) || mh, buffs };
      }
      const edNums = () => {
        const ks = Object.keys(ED).map(Number).filter((x) => x > 0);
        for (let i = 1; i <= 8; i++) if (!ks.includes(i) && F.is("pr_ed_" + i)) ks.push(i);
        return ks.sort((a, b) => a - b);
      };
      const published = () => edNums().map(edition).filter(Boolean);
      const publishedCount = () => published().length;
      const latestEdition = () => { const p = published(); return p.length ? p[p.length - 1] : null; };
      const latestHeadline = () => {
        const le = latestEdition(); if (le && le.headline) return le.headline;
        const d = draft(), l0 = d[SL[0][0]] && IT[d[SL[0][0]]];
        return (l0 && (l0.headline || l0.n)) || C0.defaultHeadline || mh;
      };
      const activeBuffs = () => {
        const d = draft(), le = latestEdition(), ids = Object.values(d).concat(le ? Object.values(le.slots) : []);
        return [...new Set(ids.map((id) => IT[id] && IT[id].buff).filter(Boolean))];
      };
      const hasBuff = (b) => activeBuffs().includes(b);
      function wTxt(it) {
        if (!it || !it.w) return "";
        return Object.entries(it.w).filter(([, v]) => v).map(([k, v]) => `${WGT && WGT.icon ? WGT.icon(k) + " " + WGT.name(k) : k} ${v > 0 ? "+" + v : v}`).join(" · ");
      }
      function publish(edNum) {
        const n = edNum || (publishedCount() + 1), d = draft();
        SL.forEach(([k]) => { if (!d[k]) { const av = list(k); if (av.length) { d[k] = av[0]; F.set("pr_s_" + k, av[0]); } } });
        F.set("pr_ed_" + n, true);
        F.set("pr_ed_" + n + "_s", SL.map(([k]) => d[k] || "").join("|"));
        if (!F.is("pr_w_" + n)) {
          F.set("pr_w_" + n, true);
          let cp = 0;
          SL.forEach(([k]) => {
            const it = d[k] && IT[d[k]]; if (!it) return;
            cp += it.copies | 0;
            if (it.w) Object.entries(it.w).forEach(([ax, val]) => { if (!val) return; if (WGT) WGT.add(ax, val); else if (STATS[ax]) bond(ax, val); });
            if (it.who && it.bond && REL) REL.add(it.who, it.bond, true);
          });
          if (cp && C0.copiesStat && STATS[C0.copiesStat]) bond(C0.copiesStat, cp);
        }
        SFX.ding();
        const ed = edition(n);
        note(`In edicola: «${ed ? ed.headline : mh}»`);
        return ed;
      }
      const statusTxt = () => (publishedCount() ? `${publishedCount()} ediz. · «${latestHeadline().slice(0, 26)}»` : `${filledCount()}/${SL.length} tagli in bozza`);
      const html = () => {
        if (!list().length && !publishedCount()) return "";
        const d = draft(), pubs = published();
        let out = `<br><br><b>${esc(ic + " " + nm)}</b> · ${esc(mh)}<br>`;
        out += SL.map(([k, lbl, sic]) => {
          const id = d[k], it = id && IT[id];
          return `• ${esc(sic + " " + lbl)}: ${it ? `<b>${esc((it.icon || "") + " " + it.n)}</b>${it.buffTxt ? ` <span style="color:var(--dim)">(${esc(it.buffTxt)})</span>` : ""}` : "<span style='color:var(--dim)'>— da comporre —</span>"}`;
        }).join("<br>");
        if (pubs.length) {
          out += `<br><span style="color:var(--dim)">Archivio edizioni stampate (${pubs.length}):</span>` +
            pubs.map((e) => `<br>🗞️ <b>${esc(e.title)}</b> — «${esc(e.headline)}»`).join("");
        }
        return out;
      };
      function open(back, inZone, o) {
        o = o || {}; const b = back || done, show = (h, op) => (inZone ? api.trAsk("voce", h, op, bgNow()) : api.scene(BG0, "voce", h, op, JN()));
        const d = draft(), pubs = published(), edN = o.edition || null;
        const head = `<b>${esc(ic + " " + nm)}</b> · ${esc(edN && ED[edN] ? ED[edN] : mh)}<br><span style="color:var(--dim)">${esc(o.prompt || "Componi i tre tagli sul bancone di piombo: Titolo, Foto centrale e Spalla sportiva.")}${pubs.length ? "<br>🗞️ Ultimo strillo in edicola: <b>«" + esc(latestHeadline()) + "»</b>" : ""}</span>`;
        const opts = SL.map(([k, lbl, sic]) => {
          const cur = d[k], it = cur && IT[cur], ul = list(k);
          return {
            label: `${sic} ${lbl}: ${it ? (it.icon || "•") + " " + it.n : "— vuoto —"}`,
            sub: it ? [it.headline ? "«" + it.headline + "»" : it.d, wTxt(it), it.buffTxt].filter(Boolean).join(" · ") : (ul.length ? `Tocca per scegliere (${ul.length} disponibili)` : "Raccogli prima notizie o scatti in giro"),
            disabled: !ul.length,
            fn: () => {
              const pickOpts = ul.map((id) => {
                const x = IT[id];
                return {
                  label: `${x.icon || sic} ${x.n}${cur === id ? " ✓" : ""}`,
                  sub: [x.headline ? "«" + x.headline + "»" : "", x.d || "", wTxt(x), x.buffTxt || ""].filter(Boolean).join(" · "),
                  fn: () => { assign(k, id); SFX.ding(); open(back, inZone, o); }
                };
              });
              if (cur) pickOpts.push({ label: "— Togli dal bancone", fn: () => { assign(k, ""); open(back, inZone, o); } });
              pickOpts.push({ label: "◂ Torna al bancone", fn: () => open(back, inZone, o) });
              show(`<b>${esc(sic + " " + lbl)}</b><br><span style="color:var(--dim)">Scegli quale pezzo serrare nel telaio di piombo.</span>`, pickOpts);
            }
          };
        });
        if (edN || typeof o.onPublish === "function") {
          const min = o.min || SL.length, ok = filledCount() >= min;
          opts.push({
            label: o.confirmLabel || "🖨️ Visto, si stampi! · Avvia la rotativa",
            sub: ok ? `Manda in stampa ${ED[edN] || "l'edizione"}` : `Completa tutti i ${min} tagli sul bancone prima di stampare`,
            cls: "hot", big: o.big !== false, disabled: !ok,
            fn: () => { const ed = publish(edN || (publishedCount() + 1)); if (typeof o.onPublish === "function") return o.onPublish(ed); b(); }
          });
        }
        if (pubs.length) {
          opts.push({
            label: `🗞️ Sfoglia l'archivio (${pubs.length} ${pubs.length === 1 ? "uscita" : "uscite"})`,
            sub: "Rileggi le prime pagine già mandate in edicola",
            fn: () => {
              const txt = pubs.map((e) => {
                const parts = SL.map(([k, lbl]) => { const id = e.slots[k]; return id && IT[id] ? `${lbl}: ${IT[id].n}` : ""; }).filter(Boolean).join(" · ");
                return `<b>${esc(e.title)}</b><br>«<b>${esc(e.headline)}</b>»<br><span style="color:var(--dim)">${esc(parts)}</span>`;
              }).join("<br><br>");
              show(`<b>🗞️ Archivio · ${esc(mh)}</b><br><br>${txt}`, [{ label: "◂ Torna al bancone", fn: () => open(back, inZone, o) }]);
            }
          });
        }
        opts.push({ label: "◂ Indietro", fn: b });
        show(head, opts);
      }
      return { name: nm, icon: ic, masthead: mh, slots: SL, items: IT, editions: ED, unlock, unlocked, list, draft, assign, clear, filledCount, ready, publish, edition, published, publishedCount, latestEdition, latestHeadline, activeBuffs, hasBuff, statusTxt, open, html };
    })();

    // -------------------------------------------------------------- kit per i capitoli
    const K = {
      get api() { return api; }, ID, TITLE, TS, T, esc, hash, rnd, pick, safe, F, mem, save, stepOf, setStep, note, once, reward, coinsGive, bal, hero, castHero, stat, bond,
      tubeRide, tubeBusy: () => !!TUBE.pts, PASS, say, ask, done, timedFire: () => TIMED && TIMED.fire(), go, enterZone, eraOf, gravity: () => GRV.mode, GRV, filter, setEra: (zid, era) => { F.set("era_" + zid, era || ""); if (api && api.trZone() === zid) { const pos = api.trPos && api.trPos(), tr = api.trRec(); if (pos) tr.pos[zid] = pos; FX.enter = frNow(); FX.title = era && ZONES[zid].spec.eras[era] ? ZONES[zid].spec.eras[era].label || ZONES[zid].spec.short : ZONES[zid].spec.short; api.trGo(zid); refreshZone(); } }, otherSaga: (key) => safe(() => JSON.parse(localStorage.getItem(key) || "null"), null), quest, questDone, questState, evidence: (id, d) => { EVID[id] = d; }, giveClue, hasClue, present, loreList: () => Object.keys(LORE).map((k) => [k, LORE[k]]), enterDoor, leaveInterior, travelMenu, timeNow, playMatch, ownMatch, finishChapter, setTiles, SFX, tone, noise, glow, frNow, refreshZone, bgNow, journal, leave, lines, learnLore, ENDINGS, ZX, light, later, shadow, at, undAt, isFloor, floorPaint, ground, TH,
      P: (x, y, w, h, c) => { ctx(); P(x, y, w, h, c); }, get g() { return ctx(); },
      zone: (zid) => ZONES[zid] || null, inZone: (zid) => !!(api && api.trZone() === zid),
      scene: (ls, then, bg) => { safe(() => arr(ls).forEach((l) => Array.isArray(l) && meet(l[0]))); return api.play(lines(ls, bg || BG0), then); },
      lore: (id, d) => { LORE[id] = d; },
      cast: (id, c, bio) => { if (!SCAST.includes(id)) SCAST.push(id); if (api.CAST && !api.CAST[id]) api.CAST[id] = Object.assign({ tag: "", eye: "#2a2a2a", skin: "#e0b48a" }, c); if (bio && api.BIO && !api.BIO[id]) api.BIO[id] = bio; },
      cos: (id, d) => { COS[id] = d; if (api && api.COSM && !api.COSM[id]) api.COSM[id] = d; },
      clock: CLOCK, alert: ALERT, rel: REL, inv: INV, crew: CRW, plan: PLN, billboard: BLB, press: PRS, scroll: SCR, tactics: TAC, dossier: DOS, route: RTE, catch: CAT, steam: STM, flood: FLD, weight: WGT, hack: HCK, alibi: ALB, roof: RFT, chain: CHN, radio: RAD, cold: COLD, rhythm: RIT, build: BLD, recall: RCL, perks: PRK, board: BRD, deduce: DDC,
      // un minigioco proprio della saga (start = window.__xxx.start): o passa al motore, cb(r) a fine partita
      minigame: (start, o, cb) => ownMatch(start, Object.assign({}, o, { done: (r) => safe(() => cb(r || {}), null) })),
      end: (id) => { const m = mem(); if (ENDINGS[id] && !m.ends.includes(id)) { m.ends.push(id); save(); } },
      ending: (id, d) => { ENDINGS[id] = d; },
      setHeroOverride: (ov) => { avatarOverride = ov ? Object.assign({ num: 10 }, ov) : null; castHero(); },
      getHeroOverride: () => avatarOverride,
      continueStory: () => continueStory(), hasChapter: (n) => !!CHAPTERS[n], setInMatch: (v) => { inMatch = !!v; }, openMain: () => openMain(),
    };
    function addChapter(fn) {
      if (!api) { PENDING.push(fn); return; }
      const def = typeof fn === "function" ? fn(K) : fn;
      if (!def || !def.n || CHAPTERS[def.n]) return;
      CHAPTERS[def.n] = def;
      if (def.n > NCH) NCH = def.n;
      Object.keys(def.zones || {}).forEach((zid) => registerZone(def.n, zid, def.zones[zid]));
      Object.keys(def.patch || {}).forEach((zid) => { const p = def.patch[zid]; if (p.act && ZONES[zid]) Object.assign(ZONES[zid].Z.act, p.act); });
    }
    function start() {
      Object.keys(COS).forEach((id) => { if (api.COSM && !api.COSM[id]) api.COSM[id] = COS[id]; });
      const desc = Object.getOwnPropertyDescriptor(window, "trTalkHook");
      const chained = !(desc && desc.set);
      const prev = chained ? window.trTalkHook : null;
      const mineC = (id) => { const zr = zoneRec(); if (!zr || !zr.Z.npcs.some((n) => n.id === id)) return null; return chainFor(zr).find((c) => c.talk && c.talk[id]) || null; };
      const cameoOf = (id) => { const zr = zoneRec(); if (!zr || !zr.Z.npcs.some((n) => n.id === id && n.cameo)) return null; return arr(cfg.cameos).find((c) => c.id === id && c.zone === api.trZone()) || null; };
      // CAMEO: titolo della saga d'origine (campo from, oppure la chiave letta da otherSaga nel when), per il riquadro «✨ Ospite da …»
      const cameoFrom = (c) => { const k = c.from || ((String(c.when).match(/otherSaga\(\s*["']ali-di-rondine\.([\w-]+)/) || [])[1]); if (!k) return ""; const S = safe(() => window.__salone.SAGAS, []) || [], m = S.find((x) => x.key === "ali-di-rondine." + k || x.id === k); return m ? String(m.t).split(" · ")[0] : ""; };
      const prevCameo = window.trCameoHook;
      window.trCameoHook = (id) => !!cameoOf(id) || (typeof prevCameo === "function" && !!prevCameo(id));
      window.trTalkHook = function (id) {
        const cm = cameoOf(id); if (cm) { castHero(); F.set("cameo_" + id, true); safe(() => { const t = cameoFrom(cm); if (window.toast) window.toast(t ? "Ospite da " + t : "Ospite da un'altra saga", "info", "✨"); }); safe(() => (cm.talk ? cm.talk(K) : say(cm.lines)), null); return true; }
        const c = mineC(id);
        if (c) { // un capitolo può restituire K.PASS: allora risponde il capitolo precedente che conosce quel personaggio
          castHero(); meet(id);
          if (BND && BND.talk) { const tk = `relt_${id}_${(activeChapter() || {}).n || 0}_${(activeChapter() ? stepOf(activeChapter().n) : 0)}`; if (!F.get(tk)) { F.set(tk, true); relAdd(id, BND.talk); } } // guadagno automatico: bonds.talk punti ad ogni nuovo passo di storia
          const run = () => { const zr = zoneRec(), list = zr ? chainFor(zr).filter((cc) => cc.talk && cc.talk[id]) : []; for (const cc of list) { const r = safe(() => cc.talk[id](K), null); if (r !== PASS) return; } done(); };
          if (BND && relScene(id, run)) return true; // scena a soglia del rapporto, poi il dialogo normale
          run(); return true;
        }
        return chained && typeof prev === "function" ? prev(id) : false;
      };
      const prevNews = window.trNewsHook;
      window.trNewsHook = function (id) { if (cameoOf(id)) return !F.is("cameo_" + id); const c = zoneRec() && mineC(id); if (c) return c.news ? !!safe(() => c.news(id, stepOf(c.n)), false) : false; return typeof prevNews === "function" ? prevNews(id) : null; };
      PENDING.splice(0).forEach(addChapter);
      safe(() => { Object.keys(obj(cfg.music)).forEach((id) => api.musicTheme && api.musicTheme(id, cfg.music[id])); const pre = (String(BG0).match(/^[a-z]+_/) || [])[0]; if (pre && cfg.musicMain && api.musicBg) api.musicBg(pre, cfg.musicMain); Object.keys(obj(cfg.musicBg)).forEach((k) => api.musicBg && api.musicBg(k, cfg.musicBg[k])); });
      chip();
      if (cfg.onReady) safe(() => cfg.onReady(K));
    }
    function chip() {
      const cid = "scExit_" + ID; if (document.getElementById(cid)) return;
      if (!document.getElementById("scExitCss")) { const st = document.createElement("style"); st.id = "scExitCss"; st.textContent = ".scExit{position:fixed;left:8px;bottom:8px;z-index:60;display:none;min-height:36px;padding:6px 12px;border-radius:6px;border:2px solid;font:700 13px/1.1 Georgia,serif;box-shadow:0 2px 8px #0008}.scExit.on{display:block}body.scMM #stats{margin-bottom:54px}"; document.head.appendChild(st); }
      const b = document.createElement("button"); b.id = cid; b.className = "scExit"; b.type = "button"; b.textContent = "✕ Esci"; b.setAttribute("aria-label", "Esci da " + TITLE);
      b.style.background = TH.chipBg; b.style.borderColor = TH.chipBorder; b.style.color = TH.ink;
      b.onclick = () => { if (inMatch) { const hb = document.getElementById("homeBtn"); if (hb) hb.click(); return; } if (zoneRec()) leave(); };
      document.body.appendChild(b);
      const oc = document.getElementById("ovlCh");
      if (oc) oc.addEventListener("click", (e) => { if (inMatch && e.target && e.target.closest && e.target.closest("button.danger")) { inMatch = false; setTimeout(() => safe(() => api.trExitTo(function () {})), 0); } });
      setInterval(() => {
        const hud = document.getElementById("matchHud"), live = !!(hud && !hud.hidden), zr = zoneRec(), own = !!document.querySelector(".scPitch");
        const on = !own && !!((zr && document.body.classList.contains("borgo")) || (inMatch && live));
        b.classList.toggle("on", on); const mm = !!(inMatch && live); if (mm || b._mm) document.body.classList.toggle("scMM", mm); b._mm = mm; b.textContent = inMatch && live ? "✕ Esci dalla partita" : "✕ Esci";
      }, 400);
    }
    function init() {
      const a = window.__borgoApi;
      if (!a || !a.TRZ || !a.trGo || !a.play || !a.scene || !a.match || !a.matchPick) { if (++tries < 200) setTimeout(init, 150); return; }
      api = a; start();
    }
    const pub = {
      version: 1, KEY, addChapter, open: openMain, SFX, _has: (n) => !!CHAPTERS[n],
      dossier() { const ex = Object.keys(CHAPTERS).filter((k) => +k > BASE).length; return ex ? { base: BASE, extra: ex, on: isDossierEnabled(), open: dossierOpen() } : null; }, // Salone: badge «📂 Dossier» e capitoli 5+2
      menuEntry(back) {
        const h = hero(), c = activeChapter(), m = mem();
        return { label: `${ICON} ${TITLE}`, cls: "hot", fn: () => openMain({ onExit: back }), sub: h ? `${h.name} · ${c ? "Capitolo " + c.n + (m.done[c.n] ? " concluso" : " in corso") : "saga"}${cfg.menuSub ? " · " + cfg.menuSub : ""}` : "Crea prima il tuo campione" };
      },
      endings() { const m = mem(); return Object.keys(ENDINGS).map((k) => ({ id: k, title: ENDINGS[k][0], desc: ENDINGS[k][1], hint: ENDINGS[k][2] || "", found: m.ends.includes(k) })); },
      info() { const m = mem(); return { ch: m.ch, step: Object.assign({}, m.step), done: Object.assign({}, m.done), ends: m.ends.slice(), flags: Object.assign({}, m.flags), lore: m.lore.slice(), st: Object.assign({}, m.st), wins: m.wins }; },
      _dbg: /[?&]debug\b/.test(location.search || "") ? { mem, ZONES, CHAPTERS, ZX, go, F, LORE, K } : undefined,
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
    registerGuest(cfg, mem);
    return { api: pub, K };
  }

  // ==================================================================== KIT DI PARTITA
  // Campo verticale (si attacca verso l'alto), telecamera che segue il pallone, 2 + portiere per parte.
  // Ganci (tutti facoltativi), ricevono S (lo stato):
  //   setup(S) · tick(S) ogni fotogramma · ballForce(S, b) per spingere il pallone (vento, pendenze) · speed(S, p, v) per cambiare la velocità
  //   bg(g, S, cy) sfondo dietro al campo · field(g, S) sul prato · under(g, S) sotto i giocatori · over(g, S) sopra · hud(g, S) in alto
  //   post(g, S, W, VH) filtri su tutto (bianco e nero, pixel…) · person(g, S, p, look) per disegnare i giocatori a modo proprio
  //   onGoal(S, team) · intro (html) · halftime (testo) · rules { half, extra, keeperSave, steal }
  function pitch(o) {
    if (document.querySelector(".scPitch")) return false;
    o = Object.assign({ half: 40 }, o || {});
    const W = 240, VH = 360, WH = o.long || 600, XL = 30, XR = 210, GY0 = 40, GY1 = WH - 40, GW = o.goalW || 56, CX = 120;
    const DF = DIFFS[o.diff || CUR.diff] || DIFFS.normale, STYLE0 = o.oppStyle || CUR.style || "equilibrata";
    const H = o.hooks || {}, TH = Object.assign({ accent: "#e8c46a", bg: "#14161c", panel: "#2a2c34", border: "#8a8070", ink: "#e8e2d4", font: "Georgia, serif", tira: "#a8322a", passa: "#2c5f8a" }, o.theme || {});
    const snd = {
      kick: () => tone(220, 0.08, "square", 0.07, 0, 120), goal: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.2, "triangle", 0.08, i * 0.08)),
      save: () => tone(180, 0.15, "sawtooth", 0.06, 0, 90), whistle: () => { tone(1800, 0.12, "sine", 0.05); tone(1800, 0.3, "sine", 0.05, 0.16); },
    };
    const S = { o, W, VH, WH, XL, XR, GY0, GY1, GW, CX, a: 0, b: 0, half: 0, t: 0, dur: (o.half || 40) * 60, run: false, over: false, fx: [], flash: null, recap: [], shots: 0, pass: 0, cam: WH - VH, shake: 0,
      hero: { x: CX, y: WH - 180, team: 0, me: true }, mate: { x: CX - 40, y: WH - 220, team: 0 }, gk0: { x: CX, y: GY1 - 8, team: 0, gk: true },
      opp: [{ x: CX, y: 180, team: 1 }, { x: CX + 40, y: 150, team: 1 }], gk1: { x: CX, y: GY0 + 8, team: 1, gk: true },
      ball: { x: CX, y: WH / 2, vx: 0, vy: 0, z: 0, vz: 0, own: null, cd: 0 }, ptr: null, keys: {}, data: {}, snd, pop, tone, noise };
    const all = () => [S.hero, S.mate, S.gk0, ...S.opp, S.gk1];
    S.all = all;
    function pop(txt, x, y, col) { S.fx.push({ txt, x, y, t: 55, col: col || TH.accent }); }
    function kickoff(toTeam) {
      const my = WH / 2; S.hero.x = CX; S.hero.y = my + 30; S.mate.x = CX - 40; S.mate.y = my + 60; S.opp[0].x = CX; S.opp[0].y = my - 30; S.opp[1].x = CX + 40; S.opp[1].y = my - 60; S.gk0.x = CX; S.gk1.x = CX;
      const b = S.ball; b.x = CX; b.y = toTeam === 0 ? my + 18 : my - 18; b.vx = b.vy = b.z = b.vz = 0; b.own = toTeam === 0 ? S.hero : S.opp[0]; b.cd = 0; b.last = null;
      if (H.kickoff) safe(() => H.kickoff(S, toTeam));
    }
    S.kickoff = kickoff;
    const stunned = (p) => (p.stun | 0) > 0;
    // il carattere degli avversari, che si adatta al punteggio: chi vince nel finale si chiude, chi perde attacca
    function styleNow() {
      const st = typeof STYLE0 === "function" ? safe(() => STYLE0(S), "equilibrata") : STYLE0, late = S.half === 1 && S.t > S.dur * 0.5, lead = S.b - S.a;
      if (late && lead >= 1 && st !== "contropiede") return "difensiva"; if (late && lead <= -1) return "pressing"; return STYLES[st] ? st : "equilibrata";
    }
    S.styleNow = () => styleNow();
    function speedOf(p) {
      let v = p === S.hero ? 1.65 : p === S.mate ? 1.4 : p.gk ? 1.25 : 1.25 * (o.hard ? 1.1 : 1);
      if (p === S.ball.own) v *= 0.9; if (stunned(p)) v *= 0.15;
      if (p.team === 1) { v *= DF.opp; if ((p.boost | 0) > 0) { v *= 1.2; p.boost--; } }
      return H.speed ? safe(() => H.speed(S, p, v), v) : v;
    }
    const blocked = (x, y) => !!(H.blocked && safe(() => H.blocked(S, x, y), false));
    function step(p, nx, ny) { if (!blocked(nx, p.y)) p.x = nx; if (!blocked(p.x, ny)) p.y = ny; }
    function moveTo(p, tx, ty, sp) { const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (d < 1) return; const v = Math.min(sp, d); step(p, p.x + dx / d * v, p.y + dy / d * v); p.dir = Math.atan2(dy, dx); }
    function kick(p, vx, vy, lob) { const b = S.ball; b.own = null; b.vx = vx; b.vy = vy; b.vz = lob ? 3.2 : 0.8; b.z = 0.1; b.cd = 12; b.last = p; snd.kick(); }
    function shoot(p, power, aimX) {
      const gy = p.team === 0 ? GY0 : GY1, dist = Math.abs(p.y - gy), spread = 6 + dist * 0.08;
      const tx = (aimX == null ? CX : aimX) + (Math.random() - 0.5) * spread * 2, ang = Math.atan2(gy - p.y, tx - p.x);
      kick(p, Math.cos(ang) * power, Math.sin(ang) * power, dist > 200); S.ball.shot = p.team;
      if (p.team === 0) { S.shots++; pop("TIRO!", p.x, p.y - 14, "#ffb347"); }
    }
    function passTo(p, q) {
      const lead = 16, tx = q.x, ty = q.y + (q.team === 0 ? -lead : lead), ang = Math.atan2(ty - p.y, tx - p.x), d = Math.hypot(tx - p.x, ty - p.y), sp = Math.min(5.6, 2.8 + d / 45);
      kick(p, Math.cos(ang) * sp, Math.sin(ang) * sp, d > 120); S.ball.shot = -1; S.ball.passTo = q; if (p.team === 0) S.pass++;
    }
    S.shoot = shoot; S.passTo = passTo; S.moveTo = moveTo; S.speedOf = speedOf;
    // COMANDI: un tocco = come sempre. TIRA tenuto premuto carica il tiro: levetta di lato = tiro a effetto, levetta indietro = pallonetto.
    // PASSA tenuto premuto: con la palla = dai e vai (il compagno te la ridà); senza palla = guidi il compagno con la levetta.
    const joy = () => { if (S.ptr) { const jx = S.ptr.x - S.ptr.ax, jy = S.ptr.y - S.ptr.ay; return [Math.abs(jx) > 8 ? Math.sign(jx) : 0, Math.abs(jy) > 8 ? Math.sign(jy) : 0]; } return [(S.keys.ArrowRight ? 1 : 0) - (S.keys.ArrowLeft ? 1 : 0), (S.keys.ArrowDown ? 1 : 0) - (S.keys.ArrowUp ? 1 : 0)]; };
    function act(kind) { press(kind); release(kind); } // compatibilità: un tocco secco
    function press(kind) {
      if (!S.run) return;
      if (H.act && safe(() => H.act(S, kind), false)) return;
      const b = S.ball, h = S.hero;
      if (kind === "tira") {
        if (b.own === h) S.chg = { t: 0 };
        else if (b.own === S.mate) shoot(S.mate, 6.8, CX);
        else if ((h.slide | 0) <= 0 && !stunned(h) && Math.hypot(b.x - h.x, b.y - h.y) < 60) { h.slide = 16; h.dir = Math.atan2(b.y - h.y, b.x - h.x); pop("CONTRASTO!", h.x, h.y - 12, "#ff8a3d"); S.tone(160, 0.12, "sawtooth", 0.05); } // scivolata sul pallone
        else { h.dash = 18; pop("SCATTO!", h.x, h.y - 12, "#7ac8ff"); }
      }
      else if (kind === "passa") { if (b.own === S.mate) { passTo(S.mate, h); return; } S.ph = { t: 0, ball: b.own === h }; }
    }
    function release(kind) {
      const b = S.ball, h = S.hero;
      if (kind === "tira" && S.chg) {
        const t = S.chg.t; S.chg = null; if (!S.run || b.own !== h) return;
        const [jx, jy] = joy(), power = t < 8 ? 7.4 : 6.2 + Math.min(1, t / 40) * 3.4;
        if (t >= 8 && jy > 0) { shoot(h, 5.4, CX); b.vz = 4.4; b.z = 0.5; pop("PALLONETTO!", h.x, h.y - 24, "#ffd23f"); }
        else if (t >= 8 && jx) { shoot(h, power, CX - jx * 18); b.curve = jx * 0.11; pop("A EFFETTO!", h.x, h.y - 24, "#ffd23f"); }
        else { shoot(h, power, CX + (h.x - CX) * 0.2 + (S.ptr ? (S.ptr.x - S.ptr.ax) * 0.8 : 0)); if (t >= 30) { S.shake = 6; pop("BOLIDE!", h.x, h.y - 24, "#ff8a3d"); } }
      }
      if (kind === "passa" && S.ph) {
        const ph = S.ph; S.ph = null; if (!S.run) return;
        if (ph.ball && !ph.done && b.own === h) passTo(h, S.mate);
        else if (!ph.ball && !ph.ctrl) { S.mate.call = 50; pop("QUI!", S.mate.x, S.mate.y - 12, "#7ac8ff"); }
      }
    }
    function holdTick() {
      const b = S.ball, h = S.hero;
      if (h.slide > 0) { // la scivolata: veloce verso il pallone; se lo tocchi lo rubi, se no resti a terra un momento
        h.slide--; const sp = speedOf(h) * 2.3; step(h, h.x + Math.cos(h.dir) * sp, h.y + Math.sin(h.dir) * sp);
        if (Math.hypot(b.x - h.x, b.y - h.y) < 11 && b.own !== h) {
          const owner = b.own, pr = !owner ? 1 : owner.gk ? 0.15 : Math.max(0.35, Math.min(0.92, 0.75 / DF.steal));
          if (Math.random() < pr) { if (owner) { owner.stun = 30; } b.own = h; b.cd = 14; b.passTo = null; b.curve = 0; h.slide = 0; pop("PRESA!", h.x, h.y - 14, "#4fd1a5"); S.data.tackles = (S.data.tackles | 0) + 1; }
          else { h.slide = 0; h.stun = 20; pop("SALTATO!", h.x, h.y - 14, TH.ink); }
        } else if (h.slide === 0) { h.stun = 18; pop("A VUOTO", h.x, h.y - 14, TH.ink); }
      }
      if (S.chg) { S.chg.t++; if (b.own !== h) S.chg = null; else if (S.chg.t >= 50) release("tira"); }
      if (S.ph) {
        S.ph.t++;
        if (S.ph.ball && !S.ph.done && S.ph.t >= 20 && b.own === h) { S.ph.done = true; passTo(h, S.mate); h.dash = 34; S.oneTwo = 100; pop("DAI E VAI!", h.x, h.y - 14, "#7ac8ff"); }
        if (!S.ph.ball && !S.ph.ctrl && S.ph.t >= 12) { S.ph.ctrl = true; pop("GUIDI IL COMPAGNO", S.mate.x, S.mate.y - 14, "#7ac8ff"); }
      }
      if (S.oneTwo > 0) { S.oneTwo--; if (b.own === S.mate && b.cd <= 0) { passTo(S.mate, h); S.oneTwo = 0; pop("…E TORNA!", S.mate.x, S.mate.y - 14, "#7ac8ff"); } }
    }
    S.press = press; S.release = release;
    function control() {
      const h = S.ph && S.ph.ctrl ? S.mate : S.hero; let dx = 0, dy = 0; if ((h.slide | 0) > 0) return;
      if (S.keys.ArrowLeft) dx -= 1; if (S.keys.ArrowRight) dx += 1; if (S.keys.ArrowUp) dy -= 1; if (S.keys.ArrowDown) dy += 1;
      const sp = speedOf(h) * ((h.dash | 0) > 0 ? 1.7 : 1); if (h.dash > 0) h.dash--;
      if (dx || dy) { const d = Math.hypot(dx, dy); step(h, h.x + dx / d * sp, h.y + dy / d * sp); h.dir = Math.atan2(dy, dx); }
      else if (S.ptr) { const jx = S.ptr.x - S.ptr.ax, jy = S.ptr.y - S.ptr.ay, jl = Math.hypot(jx, jy); if (jl > 3) { const f = Math.min(1, jl / 16) * sp; step(h, h.x + jx / jl * f, h.y + jy / jl * f); h.dir = Math.atan2(jy, jx); } }
    }
    function ai() {
      if (H.ai && safe(() => H.ai(S), false)) return;
      const b = S.ball, h = S.hero, m = S.mate, [o1, o2] = S.opp;
      if (S.ph && S.ph.ctrl) { /* il compagno lo guidi tu */ }
      else if (b.own === m) { const near = S.opp.some((q) => Math.hypot(q.x - m.x, q.y - m.y) < 28); if (m.y < GY0 + 130 && Math.random() < 0.05) shoot(m, 6.8, CX - 16 + Math.random() * 32); else if (near && Math.random() < 0.07) passTo(m, h); else moveTo(m, CX + Math.sin(S.t / 40) * 50, GY0 + 90, speedOf(m)); }
      else if (b.own === h) moveTo(m, h.x < CX ? CX + 50 : CX - 50, Math.max(GY0 + 60, h.y - 80), speedOf(m));
      else if ((m.call | 0) > 0 || (b.own && b.own.team === 1 && Math.hypot(b.x - m.x, b.y - m.y) < 90) || (!b.own && Math.hypot(b.x - m.x, b.y - m.y) < Math.hypot(b.x - h.x, b.y - h.y))) { moveTo(m, b.x, b.y, speedOf(m)); if (m.call) m.call--; }
      else moveTo(m, h.x < CX ? CX + 50 : CX - 50, Math.min(GY1 - 60, Math.max(GY0 + 80, b.y - 30)), speedOf(m) * 0.8);
      const chaser = Math.hypot(o1.x - b.x, o1.y - b.y) < Math.hypot(o2.x - b.x, o2.y - b.y) ? o1 : o2, sty = styleNow();
      S.opp.forEach((q) => {
        if (b.own === q) {
          const blockers = [h, m].filter((r) => Math.abs(r.x - q.x) < 24 && r.y > q.y && r.y - q.y < 44), near = sty === "difensiva" ? 90 : 120;
          if (q.y > GY1 - near && Math.random() < 0.055 * DF.shot) shoot(q, 6, CX - 16 + Math.random() * 32);
          else if (blockers.length && Math.random() < (sty === "difensiva" ? 0.07 : 0.04)) passTo(q, q === o1 ? o2 : o1);
          else moveTo(q, q.x + (blockers.length ? (q.x < CX ? 20 : -20) : (CX - q.x) * 0.1), GY1, speedOf(q));
        } else if (q === chaser) moveTo(q, b.x, b.y, speedOf(q));
        else if (sty === "pressing" && !(b.own && b.own.team === 1)) moveTo(q, b.x + (q.x < b.x ? -14 : 14), b.y - 10, speedOf(q) * 0.92); // il secondo va a raddoppiare
        else if (sty === "difensiva" && !(b.own && b.own.team === 1)) moveTo(q, Math.max(CX - 40, Math.min(CX + 40, b.x)), GY0 + 70, speedOf(q) * 0.9); // resta davanti alla porta
        else if (sty === "contropiede" && !(b.own && b.own.team === 1)) moveTo(q, CX + (b.x < CX ? 50 : -50), Math.min(GY1 - 110, Math.max((GY0 + GY1) / 2, b.y + 140)), speedOf(q) * 0.8); // aspetta alto, pronto a ripartire
        else moveTo(q, b.own && b.own.team === 1 ? CX + (b.x < CX ? 45 : -45) : (b.x + CX) / 2, b.own && b.own.team === 1 ? Math.min(GY1 - 60, b.y + 50) : Math.max(GY0 + 60, b.y - 60), speedOf(q) * 0.85);
      });
      const gkMove = (gk) => moveTo(gk, Math.max(CX - GW / 2 + 6, Math.min(CX + GW / 2 - 6, b.x)), gk.y, speedOf(gk)); gkMove(S.gk0); gkMove(S.gk1);
    }
    function keeperSave(gk, b) { if (b.z > 14) return false; const sp = Math.hypot(b.vx, b.vy), pr = H.keeper ? safe(() => H.keeper(S, gk, b), null) : null; if (Math.abs(gk.x - b.x) < 12 && Math.random() < (pr != null ? pr : sp > 6.5 ? 0.42 : 0.72) + (gk.team === 0 ? DF.gk0 : DF.gk1)) { b.own = gk; gk.hold = 0; b.cd = 10; b.z = 0; snd.save(); pop("PARATA!", gk.x, gk.y + (gk.team === 1 ? 16 : -10), "#7ac8ff"); return true; } return false; }
    function goal(team) {
      if (team === 0) { S.a++; S.flash = { txt: "GOL!", sub: "", t: 70 }; snd.goal(); S.recap.push(`gol nel ${S.half + 1}° tempo`); }
      else { S.b++; S.flash = { txt: "GOL LORO", sub: "", t: 60 }; snd.save(); }
      if (H.onGoal) safe(() => H.onGoal(S, team));
      kickoff(team === 0 ? 1 : 0); hud();
    }
    function physics() {
      const b = S.ball;
      if (b.cd > 0) b.cd--;
      if (b.own) {
        const p = b.own, a = p.dir == null ? (p.team === 0 ? -Math.PI / 2 : Math.PI / 2) : p.dir;
        b.x = p.x + Math.cos(a) * 7; b.y = p.y + 3 + Math.sin(a) * 7; b.vx = b.vy = 0; b.z = 0;
        if (stunned(p)) { b.own = null; b.vx = (Math.random() - 0.5) * 2; b.vy = (Math.random() - 0.5) * 2; b.cd = 8; return; }
        all().forEach((q) => { if (q.team !== p.team && !q.gk && !stunned(q) && (q.tk | 0) <= 0 && Math.hypot(q.x - b.x, q.y - b.y) < 9) { const pr = q.team === 0 ? 0.55 : 0.22 * (o.hard ? 1.35 : 1) * DF.steal * (styleNow() === "pressing" ? 1.35 : 1); if (Math.random() < pr) { b.own = q; b.cd = 16; pop("RUBATA!", q.x, q.y - 12, TH.ink); if (q.team === 1 && styleNow() === "contropiede") S.opp.forEach((r) => (r.boost = 90)); } q.tk = 24; } });
        all().forEach((q) => { if (q.tk > 0) q.tk--; });
        if (p.gk) { const to = p.team === 0 ? (Math.random() < 0.5 ? S.hero : S.mate) : S.opp[(Math.random() * 2) | 0]; if (++p.hold > 30) { p.hold = 0; passTo(p, to); } }
        return;
      }
      if (b.curve) { b.vx += b.curve; b.curve *= 0.95; if (Math.abs(b.curve) < 0.004) b.curve = 0; } // il tiro a effetto curva
      if (H.ballForce) safe(() => H.ballForce(S, b));
      b.x += b.vx; b.y += b.vy; const fr = b.z > 0.5 ? 0.992 : 0.979; b.vx *= fr; b.vy *= fr;
      if (b.z > 0 || b.vz > 0) { b.z += b.vz; b.vz -= o.gravity || 0.16; if (b.z <= 0) { b.z = 0; b.vz = Math.abs(b.vz) > 1 ? -b.vz * 0.35 : 0; } }
      if (b.x < XL + 2) { b.x = XL + 2; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > XR - 2) { b.x = XR - 2; b.vx = -Math.abs(b.vx) * 0.6; }
      const inGoal = Math.abs(b.x - CX) < GW / 2 && b.z < 18;
      if (b.y < GY0) { if (inGoal) { if (keeperSave(S.gk1, b)) return; return goal(0); } b.y = GY0; b.vy = Math.abs(b.vy) * 0.7; }
      if (b.y > GY1) { if (inGoal) { if (keeperSave(S.gk0, b)) return; return goal(1); } b.y = GY1; b.vy = -Math.abs(b.vy) * 0.7; }
      if (b.cd <= 0 && b.z < 9) {
        let best = null, bd = 9e9;
        all().forEach((q) => { if (stunned(q)) return; const d = Math.hypot(q.x - b.x, q.y - b.y), sp = Math.hypot(b.vx, b.vy), r = q.gk ? 11 : (sp > 4.5 && q !== b.passTo ? 6 : 9); if (d < r && d < bd) { best = q; bd = d; } });
        if (best) { b.own = best; b.passTo = null; b.curve = 0; best.hold = 0; b.z = 0; if (best.gk && b.shot != null && b.shot !== best.team && Math.hypot(b.vx, b.vy) > 3) { snd.save(); pop("PARATA!", best.x, best.y - 12, "#7ac8ff"); } }
      }
    }
    function person(g, p, look, own) {
      if (H.person && safe(() => H.person(g, S, p, look, own), false)) return;
      const st = stunned(p);
      g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(p.x, p.y + 7, 7, 3, 0, 0, 7); g.fill();
      g.fillStyle = look.shirt; g.strokeStyle = "#1a1a1a"; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y + 1, 6, 0, 7); g.fill(); g.stroke();
      g.fillStyle = look.skin || "#e0b48a"; g.beginPath(); g.arc(p.x, p.y - 6, 4.5, 0, 7); g.fill(); g.stroke();
      if (look.hair) { g.fillStyle = look.hair; g.beginPath(); g.arc(p.x, p.y - 7.5, 4.5, Math.PI, 0); g.fill(); }
      if (own) { g.strokeStyle = TH.accent; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y + 1, 9, 0, 7); g.stroke(); }
      if (st) { g.fillStyle = "#ffd36b"; g.font = "8px serif"; g.fillText("✦", p.x - 3 + Math.sin(S.t / 3) * 3, p.y - 14); }
      if (look.label) { g.font = "bold 7px sans-serif"; g.textAlign = "center"; g.fillStyle = "#f2ead8"; g.fillText(look.label, p.x, p.y + 16); g.textAlign = "left"; }
    }
    function draw() {
      const g = S.g, b = S.ball;
      const target = Math.max(0, Math.min(WH - VH, b.y - VH * 0.5)); S.cam += (target - S.cam) * 0.12; const cy = S.cam, sh = S.shake > 0 ? (Math.random() - 0.5) * S.shake * 0.5 : 0; if (S.shake > 0) S.shake--;
      g.fillStyle = TH.bg; g.fillRect(0, 0, W, VH);
      if (H.bg) safe(() => H.bg(g, S, cy));
      g.save(); g.translate(sh, -cy);
      if (H.field) safe(() => H.field(g, S));
      else { for (let y = 0; y < WH; y += 30) { g.fillStyle = (y / 30) % 2 ? "#4f8a3e" : "#57943f"; g.fillRect(XL, y, XR - XL, 30); } }
      g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1.5; g.strokeRect(XL, GY0, XR - XL, GY1 - GY0); g.beginPath(); g.moveTo(XL, (GY0 + GY1) / 2); g.lineTo(XR, (GY0 + GY1) / 2); g.stroke(); g.beginPath(); g.arc(CX, (GY0 + GY1) / 2, 22, 0, 7); g.stroke();
      g.strokeRect(CX - 44, GY0, 88, 36); g.strokeRect(CX - 44, GY1 - 36, 88, 36);
      g.fillStyle = "#f2efe6"; g.fillRect(CX - GW / 2, GY0 - 10, GW, 10); g.fillRect(CX - GW / 2, GY1, GW, 10); g.strokeStyle = "#2a2a2a"; g.lineWidth = 1.5; g.strokeRect(CX - GW / 2, GY0 - 10, GW, 10); g.strokeRect(CX - GW / 2, GY1, GW, 10);
      if (H.under) safe(() => H.under(g, S));
      const O = o, hc = O.hero || {}, mc = O.mate || {}, kit = (O.opp && O.opp.kit) || "#2a2a33", names = (O.opp && O.opp.names) || ["", ""], skins = (O.opp && O.opp.skins) || ["#d9b38c", "#c68642"], hairs = (O.opp && O.opp.hairs) || ["#1a1a1a", "#3a2a1a"];
      const list = [[S.gk0, { shirt: O.gk0 || "#e8c46a", skin: hc.skin, hair: "#2b1d14" }], [S.mate, { shirt: mc.shirt || TH.passa, skin: mc.skin, hair: mc.hair, label: (mc.name || "").split(" ")[0] }], [S.hero, { shirt: hc.shirt || TH.tira, skin: hc.skin, hair: hc.hair, label: hc.name || "Tu" }], [S.opp[0], { shirt: kit, skin: skins[0], hair: hairs[0], label: names[0] }], [S.opp[1], { shirt: kit, skin: skins[1], hair: hairs[1], label: names[1] }], [S.gk1, { shirt: O.gk1 || "#5a5a62", skin: "#e0b48a", hair: "#1a1a1a" }]];
      list.sort((p, q) => p[0].y - q[0].y).forEach(([p, look]) => person(g, p, look, b.own === p));
      // il pallone, con l'ombra a terra quando vola
      if (b.z > 0.5) { g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(b.x, b.y + 2, 3.5, 1.6, 0, 0, 7); g.fill(); }
      const by = b.y - b.z, br = 3.5 + Math.min(2.5, b.z / 12);
      g.fillStyle = "#fff"; g.strokeStyle = "#111"; g.lineWidth = 1.2; g.beginPath(); g.arc(b.x, by, br, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#111"; g.beginPath(); g.arc(b.x, by, br * 0.34, 0, 7); g.fill();
      if (S.chg) { const k = Math.min(1, S.chg.t / 40), hx = S.hero.x, hy = S.hero.y + 12; g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(hx - 13, hy, 26, 4); g.fillStyle = k < 0.5 ? "#ffd23f" : k < 0.9 ? "#ff8a3d" : "#ff4d5a"; g.fillRect(hx - 12, hy + 1, 24 * k, 2); }
      if (S.ph && S.ph.ctrl) { const mx = S.mate.x, my = S.mate.y - 20 + Math.sin(S.t / 6) * 1.5; g.fillStyle = "#7ac8ff"; g.strokeStyle = "#111"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx - 5, my - 6); g.lineTo(mx + 5, my - 6); g.lineTo(mx, my); g.closePath(); g.fill(); g.stroke(); }
      if (H.over) safe(() => H.over(g, S));
      if (S.run) { const hx = S.hero.x, hy = S.hero.y - 20 + Math.sin(S.t / 6) * 1.5; g.fillStyle = "#ffd23f"; g.strokeStyle = "#111"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx - 6, hy - 7); g.lineTo(hx + 6, hy - 7); g.lineTo(hx, hy); g.closePath(); g.fill(); g.stroke(); }
      S.fx = S.fx.filter((f) => f.t > 0); S.fx.forEach((f) => { f.t--; f.y -= 0.4; g.font = `900 11px ${TH.font}`; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#111"; g.strokeText(f.txt, f.x, f.y); g.fillStyle = f.col; g.fillText(f.txt, f.x, f.y); g.textAlign = "left"; });
      g.restore();
      const hy0 = S.hero.y - cy; if (hy0 < 6 || hy0 > VH - 6) { const yy = hy0 < 6 ? 22 : VH - 8; g.fillStyle = "#ffd23f"; g.beginPath(); if (hy0 < 6) { g.moveTo(S.hero.x - 6, yy); g.lineTo(S.hero.x + 6, yy); g.lineTo(S.hero.x, yy - 8); } else { g.moveTo(S.hero.x - 6, yy); g.lineTo(S.hero.x + 6, yy); g.lineTo(S.hero.x, yy + 6); } g.closePath(); g.fill(); }
      if (H.post) safe(() => H.post(g, S, W, VH));
      if (S.ptr && S.run) { const jx = S.ptr.x - S.ptr.ax, jy = S.ptr.y - S.ptr.ay, jl = Math.hypot(jx, jy), k = jl > 24 ? 24 / jl : 1; g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.arc(S.ptr.ax, S.ptr.ay, 26, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(S.ptr.ax, S.ptr.ay, 26, 0, 7); g.stroke(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(S.ptr.ax + jx * k, S.ptr.ay + jy * k, 10, 0, 7); g.fill(); }
      if (S.flash && S.flash.t > 0) { S.flash.t--; g.fillStyle = "rgba(10,12,18,.75)"; g.fillRect(0, VH / 2 - 24, W, 44); g.fillStyle = TH.accent; g.font = `900 22px ${TH.font}`; g.textAlign = "center"; g.fillText(S.flash.txt, W / 2, VH / 2 + 2); if (S.flash.sub) { g.font = "bold 10px sans-serif"; g.fillStyle = TH.ink; g.fillText(S.flash.sub, W / 2, VH / 2 + 15); } g.textAlign = "left"; }
      g.fillStyle = "rgba(10,12,18,.8)"; g.fillRect(0, 0, W, 15); g.fillStyle = TH.accent; g.font = "bold 9px sans-serif"; g.fillText(`${S.extra ? "suppl." : S.half === 0 ? "1° tempo" : "2° tempo"} · ${Math.max(0, Math.ceil((S.dur - S.t) / 60))}s`, 5, 11);
      g.font = "bold 7px sans-serif"; g.fillStyle = "rgba(232,226,212,.75)"; g.fillText(`${DF.label.toUpperCase()} · avversari: ${STYLES[styleNow()]}`, 5, 24);
      if (H.hud) safe(() => H.hud(g, S));
    }
    function hud() { if (!S.el) return; S.el.querySelector(".n0").textContent = o.us || "Noi"; S.el.querySelector(".sc").textContent = `${S.a} – ${S.b}`; S.el.querySelector(".n1").textContent = (o.opp && o.opp.name) || "Avversari"; }
    function card(title, html, btn, fn) { const ov = document.createElement("div"); ov.className = "ov"; ov.innerHTML = `<div class="card"><h3>${esc(title)}</h3>${html}</div>`; const bt = document.createElement("button"); bt.type = "button"; bt.className = "tira"; bt.textContent = btn; bt.style.background = TH.tira; bt.style.borderColor = TH.border; bt.onclick = () => { ov.remove(); fn(); }; ov.appendChild(bt); S.el.appendChild(ov); return ov; }
    function endHalf() {
      S.run = false; snd.whistle();
      if (S.half === 0) { S.half = 1; return card(`Fine del primo tempo · ${S.a} – ${S.b}`, `<p>${esc(o.halftime || "Si cambia aria. Secondo tempo.")}</p>`, "Secondo tempo ▸", () => { S.t = 0; kickoff(1); S.run = true; snd.whistle(); if (H.second) safe(() => H.second(S)); }); }
      if (S.a === S.b && !S.extra && o.extra !== false) { S.extra = true; S.t = 0; S.dur = 20 * 60; S.flash = { txt: "SUPPLEMENTARI!", sub: "chi segna vince", t: 80 }; kickoff(0); S.run = true; return; }
      finish();
    }
    function finish(quit) {
      if (S.over) return; S.over = true; S.run = false;
      const res = { a: quit ? 0 : S.a, b: quit ? Math.max(1, S.b) : S.b, win: !quit && S.a > S.b, quit: !!quit, data: S.data };
      const extra = H.result ? safe(() => H.result(S, res), "") : "";
      card(quit ? "Partita abbandonata" : res.win ? (o.winTitle || "VITTORIA!") : S.a === S.b ? "Pareggio" : "Sconfitta", `<p style="font-size:22px;font-weight:900">${S.a} – ${S.b}</p><p>Tiri ${S.shots} · Passaggi ${S.pass} · Contrasti vinti ${S.data.tackles | 0}${extra ? " · " + extra : ""}</p>`, "Continua ▸", () => close(res));
    }
    function close(res) { CUR = { diff: "normale", style: "" }; cancelAnimationFrame(S.raf); window.removeEventListener("keydown", S.kd, true); window.removeEventListener("keyup", S.ku, true); S.el.remove(); PITCH = null; try { o.onDone(res); } catch (e) { console.error(e); } }
    // i pulsanti cambiano nome a seconda di chi ha la palla: TIRA/PASSA con la palla, CONTRASTO/CHIAMA senza
    let LBL = "";
    function labels() {
      const b = S.ball, mine = b.own === S.hero || b.own === S.mate, near = Math.hypot(b.x - S.hero.x, b.y - S.hero.y) < 60, k = (mine ? "m" : near ? "n" : "f") + (b.own === S.hero ? "h" : "");
      if (k === LBL || !S.el) return; LBL = k;
      S.el.querySelector(".tira").textContent = mine ? o.tiraLabel || "TIRA" : near ? "CONTRASTO" : "SCATTO";
      S.el.querySelector(".passa").textContent = mine ? o.passaLabel || "PASSA" : "CHIAMA";
    }
    function loop() {
      if (S.over && !S.el.isConnected) return;
      if (S.run) {
        S.t++; holdTick(); control(); ai(); if (H.tick) safe(() => H.tick(S)); physics();
        [S.hero, S.mate, ...S.opp].forEach((p) => { p.x = Math.max(XL + 4, Math.min(XR - 4, p.x)); p.y = Math.max(GY0 + 4, Math.min(GY1 - 4, p.y)); if (p.stun > 0) p.stun--; });
        if (S.t >= S.dur || (S.extra && S.a !== S.b)) endHalf();
      }
      draw(); labels(); S.raf = requestAnimationFrame(loop);
    }
    // interfaccia
    if (!document.getElementById("scPitchCss")) {
      const st = document.createElement("style"); st.id = "scPitchCss";
      st.textContent = `.scPitch{position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:8px 8px 10px;gap:6px;font-family:system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
.scPitch .hud{width:min(100%,420px);display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;border:2px solid;border-radius:6px;padding:4px 10px;font-weight:800;font-size:13px}
.scPitch .hud .n1{text-align:right}.scPitch .hud .n0,.scPitch .hud .n1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.scPitch .hud .sc{font-size:22px;letter-spacing:2px}
.scPitch canvas{width:min(100%,420px,calc((100vh - 170px) * 0.6667));aspect-ratio:2/3;border:2px solid;border-radius:4px;touch-action:none}
.scPitch .pad{width:min(100%,420px);display:grid;grid-template-columns:1fr 1fr 70px;gap:8px}
.scPitch button{font:800 16px system-ui,sans-serif;border:2px solid;border-radius:8px;padding:12px 6px;cursor:pointer;color:#fff}.scPitch .esci{font-size:12px}
.scPitch .ov{position:absolute;inset:0;background:rgba(10,12,18,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;overflow:auto}
.scPitch .card{border:2px solid;border-radius:8px;padding:12px;max-width:400px;width:100%}.scPitch .card h3{margin:0 0 6px;font-size:20px}.scPitch .card p{margin:4px 0;font-size:14px;line-height:1.35}`;
      document.head.appendChild(st);
    }
    const el = document.createElement("div"); el.className = "scPitch"; el.style.background = TH.bg; el.style.color = TH.ink;
    el.innerHTML = `<div class="hud"><span class="n0"></span><span class="sc"></span><span class="n1"></span></div><canvas width="${W * 2}" height="${VH * 2}"></canvas><div class="pad"><button type="button" class="tira">${esc(o.tiraLabel || "TIRA")}</button><button type="button" class="passa">${esc(o.passaLabel || "PASSA")}</button><button type="button" class="esci">Esci</button></div>`;
    document.body.appendChild(el); S.el = el;
    const hb = el.querySelector(".hud"); hb.style.background = TH.panel; hb.style.borderColor = TH.border; el.querySelector(".sc").style.cssText = `color:${TH.accent};font-family:${TH.font}`;
    el.querySelectorAll("button").forEach((b) => { b.style.borderColor = TH.border; }); el.querySelector(".tira").style.background = TH.tira; el.querySelector(".passa").style.background = TH.passa; el.querySelector(".esci").style.background = TH.panel;
    const cv = el.querySelector("canvas"); cv.style.borderColor = TH.border; S.g = cv.getContext("2d"); S.g.scale(2, 2);
    const css2 = () => { el.querySelectorAll(".card").forEach((c) => { c.style.background = TH.panel; c.style.borderColor = TH.border; const h3 = c.querySelector("h3"); if (h3) { h3.style.color = TH.accent; h3.style.fontFamily = TH.font; } }); };
    new MutationObserver(css2).observe(el, { childList: true });
    const toLocal = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * VH }; };
    cv.addEventListener("pointerdown", (e) => { e.preventDefault(); const q = toLocal(e); S.ptr = { ax: q.x, ay: q.y, x: q.x, y: q.y }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener("pointermove", (e) => { if (S.ptr) { const q = toLocal(e); S.ptr.x = q.x; S.ptr.y = q.y; } });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => cv.addEventListener(ev, () => { S.ptr = null; }));
    [["tira", ".tira"], ["passa", ".passa"]].forEach(([k, sel]) => { const bt = el.querySelector(sel); bt.addEventListener("pointerdown", (e) => { e.preventDefault(); try { bt.setPointerCapture(e.pointerId); } catch (er) {} press(k); }); ["pointerup", "pointercancel"].forEach((ev) => bt.addEventListener(ev, () => release(k))); });
    el.querySelector(".esci").onclick = () => { if (!S.over) finish(true); };
    S.kd = (e) => { if (/^Arrow/.test(e.key)) { S.keys[e.key] = true; e.preventDefault(); e.stopPropagation(); } else if (e.key === " " || e.key === "z") { if (!e.repeat) press("tira"); e.preventDefault(); e.stopPropagation(); } else if (e.key === "x") { if (!e.repeat) press("passa"); e.preventDefault(); e.stopPropagation(); } };
    S.ku = (e) => { if (/^Arrow/.test(e.key)) { S.keys[e.key] = false; e.stopPropagation(); } else if (e.key === " " || e.key === "z") { release("tira"); e.stopPropagation(); } else if (e.key === "x") { release("passa"); e.stopPropagation(); } };
    window.addEventListener("keydown", S.kd, true); window.addEventListener("keyup", S.ku, true);
    S.act = act; S.finish = finish; S.goal = goal; S.card = card;
    if (H.setup) safe(() => H.setup(S));
    kickoff(0); hud();
    card(o.title || "Partita", `${o.intro || ""}<p style="opacity:.85;font-size:12.5px">Difficoltà: <b>${DF.label}</b> · avversari: <b>${STYLES[STYLES[STYLE0] ? STYLE0 : "equilibrata"]}</b></p><p><b>Levetta</b>: appoggia il dito dove vuoi sul campo e trascinalo; il Campione ha la freccia gialla. <b>${esc(o.tiraLabel || "TIRA")}</b>: un tocco tira, <b>tienilo premuto</b> per caricare (levetta di lato = a effetto, levetta indietro = pallonetto); senza palla diventa <b>CONTRASTO</b> (scivolata: se prendi il pallone è tuo, se sbagli resti a terra un momento) o <b>SCATTO</b> se la palla è lontana. <b>${esc(o.passaLabel || "PASSA")}</b>: un tocco passa; tenuto premuto con la palla è il <b>dai e vai</b>, senza palla <b>guidi il compagno</b> con la levetta. Si attacca verso l'alto.</p>`, "Fischio d'inizio ▸", () => { S.run = true; snd.whistle(); });
    css2(); PITCH = S; loop(); return true;
  }
  let PITCH = null;

  // ospiti al Borgo: cfg.guest = { id, lines } → il personaggio passa a trovarti nel Borgo Marino quando la saga ha almeno un finale
  function registerGuest(cfg, mem) { if (!cfg.guest) return; const go = (n) => { if (window.__borgoGuests) window.__borgoGuests.add({ id: cfg.guest.id, saga: cfg.title, lines: cfg.guest.lines, when: () => safe(() => mem().ends.length > 0, false) }); else if (n < 60) setTimeout(() => go(n + 1), 250); }; go(0); }
  window.__sagaCore = { version: 1, create, pitch, filter, get pitchState() { return PITCH; }, get cur() { return Object.assign({}, CUR, { opts: DIFFS[CUR.diff] || DIFFS.normale }); }, endMatch: () => { CUR = { diff: "normale", style: "" }; }, setCur: (diff, style) => { CUR = { diff: DIFFS[diff] ? diff : "normale", style: STYLES[style] ? style : "" }; }, DIFFS, STYLES, util: { safe, esc, hash, rnd, pick, tone, noise, frNow } };
})();
