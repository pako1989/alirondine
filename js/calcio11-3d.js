// js/calcio11-3d.js - «Calcio a 11 3D · Coppa della Rondine»: calcio tridimensionale a 11 giocatori in Three.js.
// Telecamera televisiva laterale stile FIFA/PES, 22 atleti in campo a 60 FPS, moduli tattici (4-3-3, 4-4-2, 3-5-2),
// controlli completi (passaggio rasoterra, filtrante, tiro a caricamento con effetto, contrasto e pressing)
// e modalità Torneo a 8 squadre a eliminazione diretta.
(function () {
  "use strict";
  if (window.__calcio11_3d) return;

  const KEY = "ali-di-rondine.calcio11-3d";
  const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // Smorzamento a tempo: stessa resa a 30, 60 o 144 fps
  const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
  // Effetti d'impatto (come in Gabbia 3D): t = scossa (0..1), stop = fermo immagine in secondi, n = scintille, fov = zoom in gradi
  const FX_NAMES = ["Spenti", "Ridotti", "Pieni"];
  const FX_TIERS = {
    small: { t: 0.16, stop: 0, n: 6, fov: 0 },
    medium: { t: 0.4, stop: 0.05, n: 12, fov: 1.5 },
    large: { t: 0.8, stop: 0.12, n: 26, fov: 5 }
  };
  const STEP = 1 / 60, FOV = 48;
  const hypot = Math.hypot || ((x, y) => Math.sqrt(x * x + y * y));

  // Dimensioni regolamentari in unità virtuali Three.js (scala 1 unità = ~1 metro)
  const FW = 105; // Lunghezza campo
  const FD = 68;  // Larghezza campo
  const HX = FW / 2; // 52.5
  const HZ = FD / 2; // 34.0
  const GW = 7.32; // Larghezza porta
  const GH = 2.44; // Altezza porta
  const GD = 2.4;  // Profondità porta
  const PEN_D = 16.5; // Profondità area di rigore
  const PEN_W = 40.3; // Larghezza area di rigore
  const BALL_R = 0.23;

  // Stadi e Atmosfere 3D
  const STADIUMS = {
    riviera: {
      id: "riviera",
      name: "Stadio della Rondine",
      icon: "⚓",
      sub: "Tramonto dorato sul Golfo · brezza di tramontana",
      sky: 0x172554,
      fog: 0x1e3a8a,
      fogD: 0.007,
      sun: 0xffedd5,
      hemiSky: 0x93c5fd,
      hemiGnd: 0x1e293b,
      lightColor: 0xffedd5,
      grass1: "#15803d",
      grass2: "#166534",
      lineColor: "#f8fafc",
      adCol: "#0284c7"
    },
    notte: {
      id: "notte",
      name: "Arena dei Riflettori",
      icon: "🏟️",
      sub: "Notte da finale · quattro torri faro illuminate",
      sky: 0x090d16,
      fog: 0x0f172a,
      fogD: 0.008,
      sun: 0xf8fafc,
      hemiSky: 0x64748b,
      hemiGnd: 0x020617,
      lightColor: 0xffffff,
      grass1: "#14532d",
      grass2: "#0f3d21",
      lineColor: "#ffffff",
      adCol: "#ffd23f"
    },
    collina: {
      id: "collina",
      name: "San Biagio Park",
      icon: "🍃",
      sub: "Pomeriggio di primavera · verde smeraldo",
      sky: 0x38bdf8,
      fog: 0x7dd3fc,
      fogD: 0.006,
      sun: 0xfffbeb,
      hemiSky: 0xe0f2fe,
      hemiGnd: 0x14532d,
      lightColor: 0xfffae0,
      grass1: "#16a34a",
      grass2: "#15803d",
      lineColor: "#f8fafc",
      adCol: "#e11d48"
    }
  };

  // Moduli Tattici a 11
  const FORMATIONS = {
    "4-3-3": {
      name: "4-3-3 Classico",
      sub: "Ali larghe, terzini di spinta e tridente",
      slots: [
        { role: "P", name: "Portiere", x: -0.92, z: 0.0 },
        { role: "TD", name: "Terzino D.", x: -0.68, z: 0.65 },
        { role: "DC", name: "Centrale D.", x: -0.72, z: 0.22 },
        { role: "DC", name: "Centrale S.", x: -0.72, z: -0.22 },
        { role: "TS", name: "Terzino S.", x: -0.68, z: -0.65 },
        { role: "MED", name: "Mediano", x: -0.44, z: 0.0 },
        { role: "CC", name: "Mezzala D.", x: -0.26, z: 0.36 },
        { role: "CC", name: "Mezzala S.", x: -0.26, z: -0.36 },
        { role: "AD", name: "Ala Destra", x: 0.08, z: 0.68 },
        { role: "ATT", name: "Centravanti", x: 0.16, z: 0.0 },
        { role: "AS", name: "Ala Sinistra", x: 0.08, z: -0.68 }
      ]
    },
    "4-4-2": {
      name: "4-4-2 Lineare",
      sub: "Equilibrio tra le linee e raddoppi continui",
      slots: [
        { role: "P", name: "Portiere", x: -0.92, z: 0.0 },
        { role: "TD", name: "Terzino D.", x: -0.68, z: 0.65 },
        { role: "DC", name: "Centrale D.", x: -0.72, z: 0.22 },
        { role: "DC", name: "Centrale S.", x: -0.72, z: -0.22 },
        { role: "TS", name: "Terzino S.", x: -0.68, z: -0.65 },
        { role: "ED", name: "Esterno D.", x: -0.24, z: 0.68 },
        { role: "CC", name: "Centrale D.", x: -0.32, z: 0.18 },
        { role: "CC", name: "Centrale S.", x: -0.32, z: -0.18 },
        { role: "ES", name: "Esterno S.", x: -0.24, z: -0.68 },
        { role: "ATT", name: "Punta D.", x: 0.14, z: 0.24 },
        { role: "ATT", name: "Punta S.", x: 0.14, z: -0.24 }
      ]
    },
    "3-5-2": {
      name: "3-5-2 Dinamico",
      sub: "Densità in mezzo, corsie a tutta fascia",
      slots: [
        { role: "P", name: "Portiere", x: -0.92, z: 0.0 },
        { role: "DC", name: "Braccetto D.", x: -0.70, z: 0.38 },
        { role: "LIB", name: "Centrale", x: -0.74, z: 0.0 },
        { role: "DC", name: "Braccetto S.", x: -0.70, z: -0.38 },
        { role: "ED", name: "Quinto Destro", x: -0.30, z: 0.74 },
        { role: "MED", name: "Regista", x: -0.42, z: 0.0 },
        { role: "CC", name: "Mezzala D.", x: -0.22, z: 0.28 },
        { role: "CC", name: "Mezzala S.", x: -0.22, z: -0.28 },
        { role: "ES", name: "Quinto Sinistro", x: -0.30, z: -0.74 },
        { role: "ATT", name: "Punta Rapida", x: 0.15, z: 0.22 },
        { role: "ATT", name: "Centravanti", x: 0.15, z: -0.22 }
      ]
    }
  };

  // Squadre a 11
  const TEAMS = [
    {
      id: "rondine",
      name: "Rondine FC",
      icon: "🕊️",
      sub: "I ragazzi del molo e di Borgo Marino",
      shirt: 0x881337,
      trim: 0xfacc15,
      shorts: 0x1e293b,
      boots: 0x000000,
      gkShirt: 0x059669,
      ovr: 78,
      formation: "4-3-3",
      players: [
        { id: "nico", name: "Nico Ferri", num: 1, role: "P", ovr: 82, skin: 0xf0c8a0, hair: 0x332211 },
        { id: "dario", name: "Dario", num: 2, role: "TD", ovr: 77, skin: 0xd9a679, hair: 0x221100 },
        { id: "bastiano", name: "Bastiano", num: 5, role: "DC", ovr: 79, skin: 0xe0ac7e, hair: 0x111111 },
        { id: "ardo", name: "Ardo", num: 6, role: "DC", ovr: 78, skin: 0xd9a679, hair: 0x221100 },
        { id: "spartaco", name: "Spartaco", num: 3, role: "TS", ovr: 76, skin: 0xc68642, hair: 0x111111 },
        { id: "aurelio", name: "Aurelio", num: 4, role: "MED", ovr: 79, skin: 0xe0ac7e, hair: 0x553311 },
        { id: "tommy", name: "Tommy", num: 8, role: "CC", ovr: 81, skin: 0xf0c8a0, hair: 0x885522 },
        { id: "nina", name: "Nina", num: 10, role: "CC", ovr: 80, skin: 0xf0d8c0, hair: 0x221100 },
        { id: "kurogane", name: "Kurogane", num: 7, role: "AD", ovr: 83, skin: 0xf0c8a0, hair: 0x111122 },
        { id: "leo", name: "Leo Moretti", num: 9, role: "ATT", ovr: 86, skin: 0xe0ac7e, hair: 0x2b1d14 },
        { id: "cesare", name: "Cesare", num: 11, role: "AS", ovr: 82, skin: 0xd9a679, hair: 0x332211 }
      ]
    },
    {
      id: "gabbiani",
      name: "I Gabbiani del Porto",
      icon: "⚓",
      sub: "L'orgoglio ruvido dei pescatori della costa",
      shirt: 0x0284c7,
      trim: 0xe0f2fe,
      shorts: 0x0f172a,
      boots: 0x1e293b,
      gkShirt: 0xd97706,
      ovr: 74,
      formation: "4-4-2",
      players: [
        { id: "sandro", name: "Sandro", num: 1, role: "P", ovr: 76, skin: 0xe0ac7e, hair: 0x221100 },
        { id: "nereo", name: "Nereo", num: 2, role: "TD", ovr: 73, skin: 0xd9a679, hair: 0x332211 },
        { id: "moli", name: "Moli", num: 5, role: "DC", ovr: 75, skin: 0xe0ac7e, hair: 0x442211 },
        { id: "rete", name: "Rete", num: 6, role: "DC", ovr: 74, skin: 0xc68642, hair: 0x111111 },
        { id: "giasone", name: "Giasone", num: 3, role: "TS", ovr: 72, skin: 0xd9a679, hair: 0x221100 },
        { id: "scotti", name: "Scotti", num: 7, role: "ED", ovr: 75, skin: 0xf0c8a0, hair: 0x332211 },
        { id: "fra", name: "Fra", num: 4, role: "CC", ovr: 74, skin: 0xe0ac7e, hair: 0x111111 },
        { id: "biagio", name: "Biagio", num: 8, role: "CC", ovr: 75, skin: 0xf0c8a0, hair: 0x221100 },
        { id: "brace", name: "Brace", num: 11, role: "ES", ovr: 76, skin: 0xc68642, hair: 0x111111 },
        { id: "gil", name: "Gil", num: 9, role: "ATT", ovr: 78, skin: 0xd9a679, hair: 0x221100 },
        { id: "tito", name: "Tito", num: 10, role: "ATT", ovr: 76, skin: 0xe0ac7e, hair: 0x332211 }
      ]
    },
    {
      id: "faro",
      name: "Accademia del Faro",
      icon: "🗼",
      sub: "Tecnica raffinata, passaggi laser e disciplina",
      shirt: 0x1e3a8a,
      trim: 0xfbbf24,
      shorts: 0xf8fafc,
      boots: 0x0f172a,
      gkShirt: 0x15803d,
      ovr: 81,
      formation: "3-5-2",
      players: [
        { id: "garnier", name: "Antoine Garnier", num: 1, role: "P", ovr: 85, skin: 0xf0d8c0, hair: 0x111122 },
        { id: "orione", name: "Orione", num: 2, role: "DC", ovr: 80, skin: 0xd9a679, hair: 0x221100 },
        { id: "wagner", name: "Wagner", num: 5, role: "LIB", ovr: 82, skin: 0xf0c8a0, hair: 0x885522 },
        { id: "ishikawa", name: "Ishikawa", num: 3, role: "DC", ovr: 81, skin: 0xf0c8a0, hair: 0x111111 },
        { id: "marino", name: "Marino", num: 7, role: "ED", ovr: 79, skin: 0xe0ac7e, hair: 0x221100 },
        { id: "ysolde", name: "Ysolde", num: 4, role: "MED", ovr: 82, skin: 0xf0d8c0, hair: 0xb45309 },
        { id: "brunilde", name: "Brunilde", num: 8, role: "CC", ovr: 80, skin: 0xf0c8a0, hair: 0xd97706 },
        { id: "vega", name: "Vega", num: 10, role: "CC", ovr: 84, skin: 0xe0ac7e, hair: 0x7c3aed },
        { id: "alba", name: "Alba", num: 11, role: "ES", ovr: 79, skin: 0xf0d8c0, hair: 0xc2410c },
        { id: "ettore", name: "Ettore", num: 9, role: "ATT", ovr: 83, skin: 0xe0ac7e, hair: 0x111122 },
        { id: "barone", name: "Il Barone", num: 19, role: "ATT", ovr: 82, skin: 0xf0d8c0, hair: 0x334155 }
      ]
    },
    {
      id: "ciabatta",
      name: "Real Ciabatta",
      icon: "🥖",
      sub: "Grinta ruspante, pressing asfissiante e contropiede",
      shirt: 0xeab308,
      trim: 0x15803d,
      shorts: 0x15803d,
      boots: 0x000000,
      gkShirt: 0x3b82f6,
      ovr: 72,
      formation: "4-4-2",
      players: [
        { id: "berto", name: "Berto", num: 1, role: "P", ovr: 74, skin: 0xd9a679, hair: 0x221100 },
        { id: "bepi", name: "Bepi Sasso", num: 2, role: "TD", ovr: 71, skin: 0xe0ac7e, hair: 0x111111 },
        { id: "toni", name: "Toni Vigna", num: 5, role: "DC", ovr: 73, skin: 0xd9a679, hair: 0x332211 },
        { id: "gigio", name: "Gigio Ruota", num: 6, role: "DC", ovr: 72, skin: 0xc68642, hair: 0x221100 },
        { id: "nane", name: "Nane", num: 3, role: "TS", ovr: 70, skin: 0xe0ac7e, hair: 0x442211 },
        { id: "dodo", name: "Dodo Lampo", num: 7, role: "ED", ovr: 73, skin: 0xf0c8a0, hair: 0x221100 },
        { id: "marta", name: "Marta Fiore", num: 4, role: "CC", ovr: 74, skin: 0xf0d8c0, hair: 0x884411 },
        { id: "ciccio", name: "Ciccio Botte", num: 8, role: "CC", ovr: 71, skin: 0xd9a679, hair: 0x111111 },
        { id: "ines", name: "Ines Granaio", num: 11, role: "ES", ovr: 74, skin: 0xf0c8a0, hair: 0x552200 },
        { id: "rino", name: "Rino Corriera", num: 9, role: "ATT", ovr: 75, skin: 0xe0ac7e, hair: 0x221100 },
        { id: "pio", name: "Pio", num: 10, role: "ATT", ovr: 73, skin: 0xd9a679, hair: 0x332211 }
      ]
    }
  ];

  // Rilevamento Software GL per disattivare ombre pesanti se in ambiente emulato
  const IS_SW_GL = (() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) return true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || "");
      const lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch (e) {
      return true;
    }
  })();

  const CAM_MODES = [
    { id: "broadcast", label: "TV", title: "TV Broadcast (Laterale FIFA)" },
    { id: "tactical", label: "Tattica", title: "Tattica Panoramica (Grandangolo)" },
    { id: "endtoend", label: "Dietro", title: "Dietro il Giocatore (Profondità)" },
    { id: "action", label: "Action", title: "Action Dinamica (Ravvicinata)" }
  ];

  function loadRec() {
    const r = safe(() => JSON.parse(localStorage.getItem(KEY) || "null"), null) || {};
    return {
      stadium: STADIUMS[r.stadium] ? r.stadium : "riviera",
      cam: CAM_MODES.some((m) => m.id === r.cam) ? r.cam : "broadcast",
      team: r.team || "rondine",
      formation: FORMATIONS[r.formation] ? r.formation : "4-3-3",
      played: r.played | 0,
      wins: r.wins | 0,
      goals: r.goals | 0,
      cups: r.cups | 0,
      fx: r.fx === 0 || r.fx === 1 || r.fx === 2 ? r.fx : (safe(() => matchMedia("(prefers-reduced-motion: reduce)").matches, false) ? 1 : 2), // Effetti d'impatto: 0 spenti, 1 ridotti, 2 pieni
      duration: r.duration === 180 ? 180 : r.duration === 300 ? 300 : 90,
      cupRun: r.cupRun && typeof r.cupRun.round === "number" ? r.cupRun : null
    };
  }
  function setFx(v) {
    const r = loadRec();
    r.fx = clamp(v | 0, 0, 2);
    saveRec(r);
    if (M && M.fx) M.fx.lvl = r.fx;
    safe(() => window.showFeatureCutIn && window.showFeatureCutIn("EFFETTI D'IMPATTO", "Calcio a 11 3D: " + FX_NAMES[r.fx], "💥"), 0);
    return r.fx;
  }
  function saveRec(r) { safe(() => localStorage.setItem(KEY, JSON.stringify(r)), 0); }

  function sfx(kind) {
    safe(() => {
      if (window.sfx) {
        if (kind === "kick" || kind === "pass") window.sfx("kick");
        else if (kind === "goal") window.sfx("goal");
        else if (kind === "whistle") window.sfx("jingle");
        else if (kind === "tackle") window.sfx("ding");
      }
    }, 0);
  }

  // Coppa a eliminazione diretta: si vince e si passa, pareggio = si rigioca, sconfitta = si riparte
  const CUP = [{ id: "gabbiani", label: "Quarti di finale" }, { id: "ciabatta", label: "Semifinale" }, { id: "faro", label: "Finale" }];
  const cupRound = (r) => clamp(r.cupRun ? r.cupRun.round | 0 : 0, 0, CUP.length - 1);
  function startCup() {
    const r = loadRec();
    startMatch({ teamA: r.team, teamB: CUP[cupRound(r)].id, formationA: r.formation, stadiumId: "notte", duration: r.duration, cam: r.cam, isCup: true });
  }

  let OV = null, BACK = null, M = null;

  function css() {
    if (document.getElementById("c11Style")) return;
    const st = document.createElement("style");
    st.id = "c11Style";
    st.textContent = `.c11Ov{position:fixed;inset:0;z-index:335;background:#090d18;color:#f8fafc;font-family:"M PLUS Rounded 1c",system-ui,sans-serif;overflow-y:auto;overflow-x:hidden}
.c11Ov *{box-sizing:border-box}
.c11Wrap{max-width:680px;margin:0 auto;padding:12px 14px 34px}
.c11Bar{display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:0;background:#090d18;padding:8px 0;z-index:10;border-bottom:1px solid #1e293b}
.c11Bar h2{margin:0;font:900 clamp(16px,4.2vw,22px)/1.2 system-ui;color:#ffd23f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c11Bar .x{width:38px;height:38px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-size:16px;cursor:pointer;flex-shrink:0}
.c11Sum{font-size:13px;line-height:1.45;color:#cbd5e1;margin:8px 0}
.c11Sec{margin:14px 0 8px;font:800 13px system-ui;color:#7dd3fc;text-transform:uppercase;letter-spacing:.5px;display:flex;justify-content:space-between;align-items:center}
.c11Stage{position:relative;width:100%;aspect-ratio:16/10;max-height:62vh;background:#020617;border:2px solid #334155;border-radius:14px;overflow:hidden;touch-action:none}
.c11Stage canvas{display:block;width:100%!important;height:100%!important}
.c11CamBtn{position:absolute;top:8px;right:8px;background:rgba(15,23,42,0.85);border:1.5px solid #38bdf8;border-radius:8px;color:#f8fafc;font:800 11.5px system-ui;padding:5px 9px;cursor:pointer;z-index:15;display:flex;align-items:center;gap:4px;touch-action:manipulation;box-shadow:0 2px 8px rgba(0,0,0,0.45);backdrop-filter:blur(4px);transition:all .15s}
.c11CamBtn:active{transform:scale(0.95);background:#0369a1}
.c11CamBtn b{color:#ffd23f}
.c11Hud{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;background:#0f172a;border:1px solid #334155;border-radius:12px;padding:8px 12px;margin:6px 0}
.c11ScoreSide{font:800 13px/1.15 system-ui;display:flex;align-items:center;gap:6px;min-width:0}
.c11ScoreSide b{min-width:0;overflow-wrap:anywhere}
.c11ScoreSide.opp{justify-content:flex-end;text-align:right;color:#fda4af}
.c11ScoreSide.me{color:#7dd3fc}
.c11ScoreMid{text-align:center;padding:0 8px}
.c11ScoreMid b{font:900 22px/1 system-ui;color:#ffd23f;letter-spacing:1px}
.c11ScoreMid span{display:block;font:800 11px system-ui;color:#cbd5e1;margin-top:2px}
.c11Pad{display:grid;grid-template-columns:116px 1fr;gap:12px;align-items:center;margin-top:10px;touch-action:none;user-select:none;-webkit-user-select:none}
.c11Stick{position:relative;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 50% 38%,#1e293b,#0f172a 75%);border:2px solid #38bdf8;touch-action:none;margin:0 auto;box-shadow:inset 0 0 14px rgba(0,0,0,.6)}
.c11StickKnob{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#67e8f9,#0891b2 75%);border:2px solid #cffafe;box-shadow:0 3px 10px rgba(0,0,0,.6);pointer-events:none}
.c11Btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.c11Btn{min-height:50px;border-radius:10px;border:1.5px solid #38bdf8;background:#1e293b;color:#f8fafc;font:800 12.5px system-ui;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation}
.c11Btn small{font-size:9px;color:#94a3b8;font-weight:700;margin-top:2px}
.c11Btn.pass{border-color:#38bdf8;background:#0c4a6e;color:#e0f2fe}
.c11Btn.filt{border-color:#4ade80;background:#14532d;color:#dcfce7}
.c11Btn.shoot{border-color:#ffd23f;background:#78350f;color:#fef08a}
.c11Btn.tack{border-color:#f87171;background:#7f1d1d;color:#fee2e2}
.c11Btn.switch{border-color:#c084fc;background:#581c87;color:#f3e8ff}
.c11Btn.sprint{border-color:#fb923c;background:#7c2d12;color:#ffedd5}
.c11Banner{position:absolute;left:10px;right:86px;top:8px;background:rgba(15,23,42,0.95);border:2px solid #ffd23f;border-radius:10px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none;z-index:12;transition:opacity .25s,transform .25s}
.c11Banner[hidden]{display:none!important}
.c11Banner b{font:900 14px system-ui;color:#ffd23f}
.c11Banner span{font:700 11px system-ui;color:#e2e8f0}
.c11Radar{position:absolute;left:50%;transform:translateX(-50%);bottom:6px;width:120px;height:42px;background:rgba(2,6,23,0.78);border:1px solid #475569;border-radius:6px;pointer-events:none}
@media (orientation:landscape) and (max-height:520px){
.c11Wrap{max-width:none;padding:0 8px}
.c11Bar{padding:3px 0}
.c11Stage{position:fixed;left:0;right:0;top:44px;bottom:0;max-height:none;aspect-ratio:auto;border:0;border-radius:0;z-index:1}
.c11Hud{position:fixed;top:46px;left:50%;transform:translateX(-50%);width:min(70%,560px);z-index:3;margin:0;padding:3px 10px;background:rgba(15,23,42,.78)}
.c11Banner{top:52px;right:10px}
.c11Pad{position:fixed;left:0;right:0;bottom:6px;z-index:4;display:flex;justify-content:space-between;align-items:flex-end;padding:0 16px;margin:0;pointer-events:none}
.c11Stick,.c11Btns{pointer-events:auto;opacity:.88}
.c11Stick{margin:0}
.c11Btns{grid-template-columns:repeat(3,82px)}
.c11Btn{min-height:44px}
.c11KeyHint{display:none}
.c11Radar{bottom:4px}
}
.c11Grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}
.c11Card{background:#151f36;border:1.5px solid #334155;border-radius:12px;padding:10px;cursor:pointer;touch-action:manipulation;transition:border-color .15s}
.c11Card.on{border-color:#ffd23f;background:#1e2946}
.c11Card b{display:block;font:800 13px system-ui;color:#ffd23f}
.c11Card span{display:block;font-size:11px;color:#cbd5e1;margin-top:2px}
.c11BigBtn{width:100%;min-height:56px;border-radius:12px;border:2px solid #ffd23f;background:linear-gradient(135deg,#78350f,#1e293b);color:#fef08a;font:900 16px system-ui;cursor:pointer;padding:8px 12px;margin:10px 0;display:flex;justify-content:space-between;align-items:center;touch-action:manipulation}
.c11BigBtn small{display:block;font:400 11px system-ui;color:#cbd5e1;margin-top:2px}
.c11KeyHint{text-align:center;font-size:11px;color:#94a3b8;margin-top:8px}`;
    document.head.appendChild(st);
  }

  function shell(title, hideBack) {
    css();
    if (OV) { OV.remove(); OV = null; }
    OV = document.createElement("div");
    OV.className = "c11Ov";
    OV.innerHTML = `<div class="c11Wrap"><div class="c11Bar"><h2>${title}</h2><button type="button" class="x" aria-label="Chiudi">✕</button></div><div class="c11Body"></div></div>`;
    OV.querySelector(".x").onclick = () => {
      closeMatch();
      close();
    };
    document.body.appendChild(OV);
    return OV.querySelector(".c11Body");
  }

  function close() {
    closeMatch();
    if (OV) { OV.remove(); OV = null; }
    if (typeof BACK === "function") BACK();
  }

  function closeMatch() {
    if (M) {
      if (M.animId) cancelAnimationFrame(M.animId);
      if (M.keyCleanup) M.keyCleanup();
      if (M.renderer) {
        safe(() => M.renderer.dispose());
        safe(() => {
          const gl = M.renderer.getContext();
          const lose = gl && gl.getExtension("WEBGL_lose_context");
          if (lose) lose.loseContext();
        });
      }
      M = null;
    }
  }

  // Costruzione Campo Regolamentare 3D
  function buildPitchTexture(THREE, stad) {
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 664;
    const c = cv.getContext("2d");
    const W = cv.width, H = cv.height;

    // Erba a strisce verticali
    const stripes = 15;
    const sw = W / stripes;
    for (let i = 0; i < stripes; i++) {
      c.fillStyle = i % 2 === 0 ? stad.grass1 : stad.grass2;
      c.fillRect(i * sw, 0, sw + 1, H);
    }

    // Linee di gioco regolamentari
    c.strokeStyle = stad.lineColor;
    c.lineWidth = 6;
    const m = 30; // Margine esterno
    const pw = W - m * 2;
    const ph = H - m * 2;

    // Perimetro
    c.strokeRect(m, m, pw, ph);

    // Linea di metà campo e cerchio di centrocampo
    c.beginPath(); c.moveTo(W / 2, m); c.lineTo(W / 2, H - m); c.stroke();
    c.beginPath(); c.arc(W / 2, H / 2, 88, 0, Math.PI * 2); c.stroke();
    c.fillStyle = stad.lineColor;
    c.beginPath(); c.arc(W / 2, H / 2, 7, 0, Math.PI * 2); c.fill();

    // Aree di Rigore (sinistra e destra)
    const penW = 150, penH = 340;
    c.strokeRect(m, H / 2 - penH / 2, penW, penH);
    c.strokeRect(W - m - penW, H / 2 - penH / 2, penW, penH);

    // Aree Piccole (sinistra e destra)
    const smW = 54, smH = 160;
    c.strokeRect(m, H / 2 - smH / 2, smW, smH);
    c.strokeRect(W - m - smW, H / 2 - smH / 2, smW, smH);

    // Dischetti del rigore
    const spotDist = 105;
    c.beginPath(); c.arc(m + spotDist, H / 2, 5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(W - m - spotDist, H / 2, 5, 0, Math.PI * 2); c.fill();

    // Lunette dell'area di rigore
    c.beginPath(); c.arc(m + spotDist, H / 2, 88, -0.65, 0.65); c.stroke();
    c.beginPath(); c.arc(W - m - spotDist, H / 2, 88, Math.PI - 0.65, Math.PI + 0.65); c.stroke();

    // Bandierine d'angolo (archi)
    c.beginPath(); c.arc(m, m, 22, 0, Math.PI / 2); c.stroke();
    c.beginPath(); c.arc(W - m, m, 22, Math.PI / 2, Math.PI); c.stroke();
    c.beginPath(); c.arc(W - m, H - m, 22, Math.PI, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(m, H - m, 22, Math.PI * 1.5, Math.PI * 2); c.stroke();

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // Texture Rete 3D per le Porte
  function buildNetTexture(THREE) {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const c = cv.getContext("2d");
    c.clearRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 3;
    for (let x = 0; x <= 128; x += 16) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke();
    }
    for (let y = 0; y <= 128; y += 16) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 4);
    tex.needsUpdate = true;
    return tex;
  }

  // Costruzione Porta 3D Regolamentare
  function buildGoal3D(THREE, isRightSide, netTex) {
    const goal = new THREE.Group();
    const matPost = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.6 });
    const postR = 0.09;

    // Palo sinistro e destro
    const postGeo = new THREE.CylinderGeometry(postR, postR, GH, 12);
    const post1 = new THREE.Mesh(postGeo, matPost);
    post1.position.set(0, GH / 2, -GW / 2);
    const post2 = new THREE.Mesh(postGeo, matPost);
    post2.position.set(0, GH / 2, GW / 2);
    goal.add(post1, post2);

    // Traversa
    const crossGeo = new THREE.CylinderGeometry(postR, postR, GW + postR * 2, 12);
    const cross = new THREE.Mesh(crossGeo, matPost);
    cross.rotation.x = Math.PI / 2;
    cross.position.set(0, GH, 0);
    goal.add(cross);

    // Sostegno posteriore
    const backSign = isRightSide ? 1 : -1;
    const matBack = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });
    const supGeo = new THREE.CylinderGeometry(0.04, 0.04, GD, 8);
    const s1 = new THREE.Mesh(supGeo, matBack);
    s1.rotation.y = Math.PI / 2;
    s1.position.set(backSign * (GD / 2), GH, -GW / 2);
    const s2 = new THREE.Mesh(supGeo, matBack);
    s2.rotation.y = Math.PI / 2;
    s2.position.set(backSign * (GD / 2), GH, GW / 2);
    goal.add(s1, s2);

    // Rete 3D (Cassa posteriore)
    const netMat = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const netGeo = new THREE.BoxGeometry(GD, GH, GW);
    const netMesh = new THREE.Mesh(netGeo, netMat);
    netMesh.position.set(backSign * (GD / 2), GH / 2, 0);
    goal.add(netMesh);

    return goal;
  }

  // Costruzione Atleta 3D procedurale ottimizzato per 60 FPS
  function buildAthleteMesh(THREE, cfg) {
    const grp = new THREE.Group();

    const matSkin = new THREE.MeshStandardMaterial({ color: cfg.skin || 0xe0ac7e, roughness: 0.65 });
    const matHair = new THREE.MeshStandardMaterial({ color: cfg.hair || 0x221100, roughness: 0.8 });
    const matShirt = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.55, metalness: 0.1 });
    const matShorts = new THREE.MeshStandardMaterial({ color: cfg.shorts, roughness: 0.7 });
    const matBoots = new THREE.MeshStandardMaterial({ color: cfg.boots, roughness: 0.3 });

    // Ombra circolare a terra
    const shGeo = new THREE.CircleGeometry(0.55, 14);
    const shMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 });
    const shadow = new THREE.Mesh(shGeo, shMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    grp.add(shadow);

    // Anello di selezione cursore
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.68, 20), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    ring.visible = false;
    grp.add(ring);

    // Cursore diamante 3D sopra la testa del giocatore attivo
    const cursorMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xf59e0b, emissiveIntensity: 0.7 });
    const cursor = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), cursorMat);
    cursor.scale.set(0.9, 1.3, 0.9);
    cursor.position.y = 2.45;
    cursor.visible = false;
    grp.add(cursor);

    const body = new THREE.Group();
    grp.add(body);

    // Gambe articolate (per animazione di corsa ciclica)
    function makeLeg(xOffset) {
      const legPiv = new THREE.Group();
      legPiv.position.set(xOffset, 0.68, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.32, 8), matSkin);
      thigh.position.y = -0.16;
      legPiv.add(thigh);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.32, 8), matShirt);
      shin.position.y = -0.42;
      legPiv.add(shin);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.22), matBoots);
      boot.position.set(0, -0.62, 0.04);
      legPiv.add(boot);

      body.add(legPiv);
      return legPiv;
    }

    const legL = makeLeg(-0.16);
    const legR = makeLeg(0.16);

    // Pantaloncini
    const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.3, 10), matShorts);
    shorts.position.y = 0.78;
    body.add(shorts);

    // Busto atletico con maglia della squadra
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.54, 10), matShirt);
    torso.position.y = 1.16;
    body.add(torso);

    // Braccia
    function makeArm(xOffset) {
      const armPiv = new THREE.Group();
      armPiv.position.set(xOffset, 1.36, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.2, 8), matShirt);
      sleeve.position.y = -0.1;
      armPiv.add(sleeve);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.32, 8), matSkin);
      arm.position.y = -0.32;
      armPiv.add(arm);
      body.add(armPiv);
      return armPiv;
    }

    const armL = makeArm(-0.34);
    const armR = makeArm(0.34);

    // Collo e Testa
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 8), matSkin);
    neck.position.y = 1.48;
    body.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), matSkin);
    head.position.y = 1.68;
    body.add(head);

    // Capelli
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), matHair);
    hair.position.set(0, 1.74, -0.04);
    hair.scale.set(1.02, 0.95, 1.05);
    body.add(hair);

    return {
      root: grp,
      body,
      legL,
      legR,
      armL,
      armR,
      ring,
      cursor,
      step: 0
    };
  }

  // Costruzione Spalti & Cartelloni Perimetrali
  function buildStadiumProps(THREE, scene, stad) {
    const props = new THREE.Group();

    // Cartelloni pubblicitari attorno al campo
    const adMat = new THREE.MeshStandardMaterial({ color: stad.adCol, roughness: 0.4 });
    const adGeoL = new THREE.BoxGeometry(FW + 10, 1.0, 0.4);
    const ad1 = new THREE.Mesh(adGeoL, adMat);
    ad1.position.set(0, 0.5, HZ + 2.5);
    const ad2 = new THREE.Mesh(adGeoL, adMat);
    ad2.position.set(0, 0.5, -HZ - 2.5);
    props.add(ad1, ad2);

    const adGeoW = new THREE.BoxGeometry(0.4, 1.0, FD + 4);
    const ad3 = new THREE.Mesh(adGeoW, adMat);
    ad3.position.set(HX + 4.5, 0.5, 0);
    const ad4 = new THREE.Mesh(adGeoW, adMat);
    ad4.position.set(-HX - 4.5, 0.5, 0);
    props.add(ad3, ad4);

    // Spalti laterali a gradoni
    const standMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    for (let g = 0; g < 4; g++) {
      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(FW + 14, 1.2, 3.5), standMat);
      stepMesh.position.set(0, 0.6 + g * 1.2, HZ + 5.5 + g * 3.5);
      props.add(stepMesh);
    }

    // 4 Torri Faro perimetrali
    const towerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const corners = [
      [HX + 8, HZ + 8],
      [HX + 8, -HZ - 8],
      [-HX - 8, HZ + 8],
      [-HX - 8, -HZ - 8]
    ];
    corners.forEach(([tx, tz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 26, 8), towerMat);
      pole.position.set(tx, 13, tz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 1.2), headMat);
      head.position.set(tx, 26, tz);
      head.lookAt(0, 0, 0);
      props.add(pole, head);
    });

    scene.add(props);
  }

  // --- AVVIO E GESTIONE MATCH CALCIO A 11 3D ---
  function startMatch(opts) {
    const THREE = window.THREE;
    if (!THREE) {
      alert("Three.js non disponibile.");
      return;
    }

    closeMatch(); // rivincita: libera scheda grafica, tastiera e tocchi della partita precedente
    const rec = loadRec();
    const stad = STADIUMS[opts.stadiumId || rec.stadium] || STADIUMS.riviera;
    const teamAData = TEAMS.find((t) => t.id === (opts.teamA || rec.team)) || TEAMS[0];
    const teamBData = TEAMS.find((t) => t.id === (opts.teamB || "gabbiani")) || TEAMS[1];
    const formA = FORMATIONS[opts.formationA || rec.formation] || FORMATIONS["4-3-3"];
    const formB = FORMATIONS[opts.formationB || teamBData.formation] || FORMATIONS["4-4-2"];
    const matchDur = opts.duration || rec.duration || 90;
    let curCamIdx = CAM_MODES.findIndex((m) => m.id === (opts.cam || rec.cam));
    if (curCamIdx < 0) curCamIdx = 0;

    const title = opts.isCup ? `🏆 ${CUP[cupRound(rec)].label} · ${esc(teamAData.name)} vs ${esc(teamBData.name)}` : `⚽ Amichevole 3D · ${esc(teamAData.name)} vs ${esc(teamBData.name)}`;
    const body = shell(title, true);

    body.innerHTML = `
      <div class="c11Hud">
        <div class="c11ScoreSide me">${teamAData.icon} <b>${esc(teamAData.name)}</b></div>
        <div class="c11ScoreMid">
          <b id="c11Score">0 – 0</b>
          <span id="c11Clock">0:00</span>
        </div>
        <div class="c11ScoreSide opp"><b>${esc(teamBData.name)}</b> ${teamBData.icon}</div>
      </div>
      <div class="c11Stage" id="c11Stage">
        <canvas id="c11Canvas"></canvas>
        <button type="button" class="c11CamBtn" id="c11CamBtn" aria-label="Cambia visuale telecamera">
          <span>📹</span> <b id="c11CamLabel">${CAM_MODES[curCamIdx].label}</b>
        </button>
        <div class="c11Banner" id="c11Banner" hidden>
          <b id="c11BanTitle">GOL!</b>
          <span id="c11BanSub">Leo Moretti</span>
        </div>
        <div class="c11Radar" id="c11Radar">
          <canvas id="c11RadarCv" width="120" height="42"></canvas>
        </div>
      </div>
      <div class="c11Pad">
        <div class="c11Stick" id="c11Stick" aria-label="Joystick analogico">
          <div class="c11StickKnob" id="c11Knob"></div>
        </div>
        <div class="c11Btns">
          <button type="button" class="c11Btn pass" data-b="pass">🎯 Passa<small>Rasoterra</small></button>
          <button type="button" class="c11Btn filt" data-b="filt">⚡ Filtra<small>Profondità</small></button>
          <button type="button" class="c11Btn shoot" data-b="shoot">⚽ Tira<small>Carica forza</small></button>
          <button type="button" class="c11Btn tack" data-b="tack">🛡️ Contrasto<small>Scivolata</small></button>
          <button type="button" class="c11Btn switch" data-b="switch">👥 Cursore<small>Cambio</small></button>
          <button type="button" class="c11Btn sprint" data-b="sprint">💨 Scatto<small>Sprint</small></button>
        </div>
      </div>
      <div class="c11KeyHint">Tastiera: WASD/Frecce = Movimento · J/Z = Passa · I/X = Filtrante · K/C = Tira · L/F = Contrasto/Scivolata · V = Telecamera · Spazio = Scatto · Q = Cursore</div>
    `;

    const canvas = body.querySelector("#c11Canvas");
    const radarCv = body.querySelector("#c11RadarCv");
    const radarCtx = radarCv.getContext("2d");

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !IS_SW_GL,
        powerPreference: "high-performance"
      });
    } catch (e) {
      body.innerHTML = `<div style="padding:24px;text-align:center">Impossibile avviare WebGL su questo dispositivo.</div>`;
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(IS_SW_GL ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !IS_SW_GL;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stad.sky);
    scene.fog = new THREE.FogExp2(stad.fog, stad.fogD);

    const camera = new THREE.PerspectiveCamera(FOV, 16 / 10, 0.5, 250);

    // Illuminazione
    const hemi = new THREE.HemisphereLight(stad.hemiSky, stad.hemiGnd, 0.75);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(stad.lightColor, 1.35);
    dirLight.position.set(20, 40, 30);
    if (!IS_SW_GL) {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.set(1024, 1024);
      dirLight.shadow.camera.near = 10;
      dirLight.shadow.camera.far = 120;
      dirLight.shadow.camera.left = -60;
      dirLight.shadow.camera.right = 60;
      dirLight.shadow.camera.top = 40;
      dirLight.shadow.camera.bottom = -40;
    }
    scene.add(dirLight);

    // Manto erboso del campo
    const pitchTex = buildPitchTexture(THREE, stad);
    const pitchMat = new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.82 });
    const pitchMesh = new THREE.Mesh(new THREE.PlaneGeometry(FW + 8, FD + 8), pitchMat);
    pitchMesh.rotation.x = -Math.PI / 2;
    pitchMesh.receiveShadow = !IS_SW_GL;
    scene.add(pitchMesh);

    // Spalti e torri faro
    buildStadiumProps(THREE, scene, stad);

    // Porte 3D
    const netTex = buildNetTexture(THREE);
    const goalLeft = buildGoal3D(THREE, false, netTex);
    goalLeft.position.set(-HX, 0, 0);
    const goalRight = buildGoal3D(THREE, true, netTex);
    goalRight.position.set(HX, 0, 0);
    scene.add(goalLeft, goalRight);

    // Pallone 3D
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 14, 12), ballMat);
    ballMesh.castShadow = !IS_SW_GL;
    scene.add(ballMesh);

    // Ombra del pallone
    const ballShadow = new THREE.Mesh(
      new THREE.CircleGeometry(BALL_R * 1.3, 12),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 })
    );
    ballShadow.rotation.x = -Math.PI / 2;
    ballShadow.position.y = 0.02;
    scene.add(ballShadow);

    // Scintille degli impatti
    const sparkGeo = new THREE.OctahedronGeometry(0.13, 0), sparks = [];
    let sparkCur = 0;
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
      m.visible = false; m.userData.__noOutline = true;
      scene.add(m);
      sparks.push({ m, vx: 0, vy: 0, vz: 0, life: 0 });
    }

    // Creazione 22 Atleti
    const teamA = [];
    const teamB = [];

    for (let i = 0; i < 11; i++) {
      const plDataA = teamAData.players[i] || { name: `A${i + 1}`, num: i + 1, role: "CC", skin: 0xe0ac7e, hair: 0x221100 };
      const isGkA = i === 0;
      const meshA = buildAthleteMesh(THREE, {
        skin: plDataA.skin,
        hair: plDataA.hair,
        shirt: isGkA ? teamAData.gkShirt : teamAData.shirt,
        shorts: teamAData.shorts,
        boots: teamAData.boots
      });
      scene.add(meshA.root);
      teamA.push({
        idx: i,
        team: "A",
        data: plDataA,
        mesh: meshA,
        x: formA.slots[i].x * (HX * 0.9),
        z: formA.slots[i].z * (HZ * 0.85),
        vx: 0,
        vz: 0,
        baseX: formA.slots[i].x * (HX * 0.9),
        baseZ: formA.slots[i].z * (HZ * 0.85),
        rot: 0,
        spd: 0.16 + (plDataA.ovr || 75) * 0.0008,
        stamina: 100,
        hasBall: false,
        tackleCooldown: 0,
        tackleTime: 0,
        pressTicks: 0
      });

      const plDataB = teamBData.players[i] || { name: `B${i + 1}`, num: i + 1, role: "CC", skin: 0xd9a679, hair: 0x111111 };
      const isGkB = i === 0;
      const meshB = buildAthleteMesh(THREE, {
        skin: plDataB.skin,
        hair: plDataB.hair,
        shirt: isGkB ? teamBData.gkShirt : teamBData.shirt,
        shorts: teamBData.shorts,
        boots: teamBData.boots
      });
      scene.add(meshB.root);
      // Team B specchiato verso sinistra
      teamB.push({
        idx: i,
        team: "B",
        data: plDataB,
        mesh: meshB,
        x: -formB.slots[i].x * (HX * 0.9),
        z: -formB.slots[i].z * (HZ * 0.85),
        vx: 0,
        vz: 0,
        baseX: -formB.slots[i].x * (HX * 0.9),
        baseZ: -formB.slots[i].z * (HZ * 0.85),
        rot: Math.PI,
        spd: 0.15 + (plDataB.ovr || 75) * 0.0008,
        stamina: 100,
        hasBall: false,
        tackleCooldown: 0,
        tackleTime: 0,
        pressTicks: 0
      });
    }

    let activeAIdx = 9; // Leo Moretti (Centravanti) o giocatore più vicino
    let scoreA = 0, scoreB = 0;
    let matchTime = matchDur;
    let ball = { x: 0, y: BALL_R, z: 0, vx: 0, vy: 0, vz: 0, holder: null, lastKick: "A" };
    let inputStick = { x: 0, z: 0 };
    let isSprinting = false;
    let isChargingShoot = false;
    let shootCharge = 0;
    let bannerTimer = 0;

    let simT = 0, acc = 0; // orologio della simulazione e tempo da smaltire a passi fissi
    let goalT = 0, goalSide = ""; // dopo il gol: palla in rete ed esultanza, poi calcio d'inizio
    const fx = { lvl: rec.fx, trauma: 0, t: 0, stop: 0, fov: 0 };
    const camPos = new THREE.Vector3(0, 12.5, 26), camLook = new THREE.Vector3(0, 1.2, 0), vPos = new THREE.Vector3(), vLook = new THREE.Vector3();

    // Unica porta per gli impatti: le scosse si sommano, i fermi immagine no (vince il più lungo)
    function impact(tier, x, y, z, col, mul) {
      const T = FX_TIERS[tier], k = mul === undefined ? 1 : mul, n = Math.round(T.n * (fx.lvl ? 1 : 0.6));
      for (let i = 0; i < n; i++) {
        const s = sparks[sparkCur], a = (i / n) * Math.PI * 2, v = 3.6 + (i % 3) * 1.6;
        sparkCur = (sparkCur + 1) % sparks.length;
        s.m.position.set(x, y, z); s.m.material.color.setHex(col); s.m.scale.setScalar(1); s.m.visible = true;
        s.vx = Math.cos(a) * v; s.vy = 2.6 + (i % 4) * 1.3; s.vz = Math.sin(a) * v; s.life = 0.48;
      }
      if (!fx.lvl) return;
      fx.trauma = Math.min(1, fx.trauma + T.t * k);
      if (fx.lvl < 2) return;
      fx.stop = Math.max(fx.stop, T.stop);
      fx.fov = Math.max(fx.fov, T.fov * k);
    }

    // Oggetto stato globale del match
    M = {
      fx,
      running: true,
      animId: 0,
      renderer,
      keyCleanup: null
    };

    // Kickoff iniziale
    function resetPositions(servingTeam) {
      ball.x = 0; ball.y = BALL_R; ball.z = 0;
      ball.vx = 0; ball.vy = 0; ball.vz = 0;
      ball.holder = null;
      ball.lastKick = servingTeam;

      teamA.forEach((p, idx) => {
        p.x = p.baseX; p.z = p.baseZ;
        p.vx = 0; p.vz = 0; p.hasBall = false;
      });
      teamB.forEach((p, idx) => {
        p.x = p.baseX; p.z = p.baseZ;
        p.vx = 0; p.vz = 0; p.hasBall = false;
      });

      if (servingTeam === "A") {
        teamA[9].x = -1.2; teamA[9].z = 0;
        ball.holder = teamA[9];
        activeAIdx = 9;
      } else {
        teamB[9].x = 1.2; teamB[9].z = 0;
        ball.holder = teamB[9];
      }
    }

    resetPositions("A");

    // Banner notifiche in-game (Gol, Parata, Fischio)
    function showBanner(title, sub, durMs) {
      const bEl = body.querySelector("#c11Banner");
      if (!bEl) return;
      bEl.querySelector("#c11BanTitle").textContent = title;
      bEl.querySelector("#c11BanSub").textContent = sub;
      bEl.hidden = false;
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => { if (bEl) bEl.hidden = true; }, durMs || 2500);
    }

    showBanner("FISCHIO D'INIZIO!", `${teamAData.name} vs ${teamBData.name}`, 2200);
    sfx("whistle");

    const other = (t) => (t === "A" ? "B" : "A"), side = (t) => (t === "A" ? teamA : teamB);
    const shots = { A: 0, B: 0 }, poss = { A: 0, B: 0 };
    let shooter = null; // chi ha calciato per ultimo: suo il gol

    // Palla calciata: chi l'ha toccata non la riprende subito (un passaggio all'indietro gli tornava tra i piedi)
    function kicked(p, team) { ball.holder = null; ball.kicker = p; ball.kickT = 0.25; ball.shotT = 0; ball.lastKick = team; ball.lastKickId = (ball.lastKickId || 0) + 1; }

    // Passaggio della CPU (e rinvio dei portieri): il compagno più libero, meglio se più avanti
    function aiPass(p) {
      const mates = side(p.team), foes = side(other(p.team)), dir = p.team === "A" ? 1 : -1;
      let best = null, top = -999;
      mates.forEach((q) => {
        if (q === p || q.idx === 0) return;
        const d = hypot(q.x - p.x, q.z - p.z);
        if (d < 5 || d > 34) return;
        let free = 9;
        foes.forEach((o) => {
          const k = clamp(((o.x - p.x) * (q.x - p.x) + (o.z - p.z) * (q.z - p.z)) / (d * d), 0.35, 1); // libero lui e libera la linea di passaggio
          free = Math.min(free, hypot(o.x - p.x - (q.x - p.x) * k, o.z - p.z - (q.z - p.z) * k));
        });
        const v = (q.x - p.x) * dir * 0.3 + free * 1.3 - d * 0.1 + Math.random() * 3;
        if (v > top) { top = v; best = q; }
      });
      if (!best) best = mates[5];
      const dx = best.x - p.x, dz = best.z - p.z, d = hypot(dx, dz) || 1, gk = p.idx === 0, spd = gk ? clamp(d * 0.036, 0.6, 1.25) : clamp(d * 0.055, 1.1, 1.75);
      kicked(p, p.team);
      if (gk) ball.y = 1.6; // rinvio con le mani, sopra chi gli sta davanti
      ball.vx = dx / d * spd; ball.vz = dz / d * spd; ball.vy = gk ? 0.2 : 0.08;
      if (p.team === "A") activeAIdx = best.idx;
      sfx("pass");
      return true;
    }

    // Rimessa, angolo, rinvio: la palla va alla squadra giusta, avversari a distanza
    function restart(p, x, z, title) {
      const team = p.team;
      p.x = clamp(x, -HX + 0.6, HX - 0.6); p.z = clamp(z, -HZ + 0.6, HZ - 0.6); p.vx = 0; p.vz = 0;
      p.rot = p.idx === 0 ? (team === "A" ? 0 : Math.PI) : Math.atan2(-p.z, -p.x);
      ball.holder = p; ball.lastKick = team; ball.kickT = 0; ball.noStealT = 1.4; ball.vx = ball.vy = ball.vz = 0;
      ball.x = p.x + Math.cos(p.rot) * 0.72; ball.z = p.z + Math.sin(p.rot) * 0.72; ball.y = BALL_R;
      side(other(team)).forEach((o) => {
        const d = hypot(o.x - p.x, o.z - p.z);
        if (o.idx !== 0 && d < 6) { const a = d > 0.1 ? Math.atan2(o.z - p.z, o.x - p.x) : p.rot; o.x = clamp(p.x + Math.cos(a) * 6, -HX + 1, HX - 1); o.z = clamp(p.z + Math.sin(a) * 6, -HZ + 1, HZ - 1); }
        o.pressTicks = 0;
      });
      if (team === "A") activeAIdx = p.idx;
      showBanner(title, (team === "A" ? teamAData : teamBData).name, 1200);
    }
    const nearest = (team, x, z) => side(team).reduce((m, p) => (p.idx !== 0 && (!m || hypot(p.x - x, p.z - z) < hypot(m.x - x, m.z - z)) ? p : m), null);

    // Azioni di Gioco
    function doPass() {
      const user = teamA[activeAIdx];
      if (ball.holder !== user) return;
      // Cerca il compagno libero più vicino alla direzione puntata
      let bestP = null, maxScore = -999;
      const dirX = inputStick.x !== 0 ? inputStick.x : 1;
      const dirZ = inputStick.z;
      teamA.forEach((p) => {
        if (p === user || p.idx === 0) return; // Non passare al portiere
        const dx = p.x - user.x;
        const dz = p.z - user.z;
        const dist = hypot(dx, dz);
        if (dist > 35 || dist < 2) return;
        const dot = (dx * dirX + dz * dirZ) / (dist || 1);
        let lane = 3; // linea di passaggio chiusa da un avversario: meglio un altro compagno
        teamB.forEach((o) => { if (o.stunT > 0) return; const k = clamp(((o.x - user.x) * dx + (o.z - user.z) * dz) / (dist * dist), 0, 1); lane = Math.min(lane, hypot(o.x - user.x - dx * k, o.z - user.z - dz * k)); });
        const score = dot * 10 - dist * 0.15 + (p.x > user.x ? 2 : 0) + lane * 2;
        if (score > maxScore) { maxScore = score; bestP = p; }
      });

      if (!bestP) bestP = teamA.find((p) => p !== user && p.idx !== 0);
      if (bestP) {
        kicked(user, "A");
        const dx = bestP.x - user.x, dz = bestP.z - user.z;
        const d = hypot(dx, dz);
        ball.vx = (dx / d) * 1.35;
        ball.vz = (dz / d) * 1.35;
        ball.vy = 0.08;
        activeAIdx = bestP.idx;
        sfx("pass");
      }
    }

    function doThroughPass() {
      const user = teamA[activeAIdx];
      if (ball.holder !== user) return;
      // Passaggio filtrante nello spazio avanti
      kicked(user, "A");
      const dx = inputStick.x !== 0 ? inputStick.x : 1;
      const dz = inputStick.z;
      const d = hypot(dx, dz) || 1;
      ball.vx = (dx / d) * 1.75;
      ball.vz = (dz / d) * 1.75;
      ball.vy = 0.12;
      sfx("pass");
    }

    function releaseShoot() {
      const user = teamA[activeAIdx];
      if (ball.holder !== user) return;
      kicked(user, "A");
      shooter = user; shots.A++; ball.shotT = 0.9;
      const power = clamp(shootCharge, 0.3, 1.0);
      // Mira verso la porta avversaria (HX, 0) con leggera deviazione Z data dal joystick
      // 2026-11-07: tiri non più centrali. Joystick su/giù = angolo scelto; fermo = angolo opposto al portiere. Poca forza = più errore. L'altezza è calcolata perché la palla arrivi in porta (prima saliva troppo e finiva sopra la traversa).
      const gk = teamB[0], moving = Math.abs(inputStick.z) > 0.25;
      const sideZ = moving ? Math.sign(inputStick.z) : (gk.z > 0 ? -1 : 1);
      let targetZ = sideZ * GW * 0.38 + (Math.random() - 0.5) * GW * 0.12;
      if (power < 0.65) targetZ += (Math.random() - 0.5) * (0.65 - power) * GW * 1.6;
      const dx = HX - user.x;
      const dz = targetZ - user.z;
      const d = hypot(dx, dz) || 1;
      const spd = 1.6 + power * 1.2;
      ball.vx = (dx / d) * spd;
      ball.vz = (dz / d) * spd;
      const tf = Math.max(3, Math.abs(dx) / Math.max(0.5, ball.vx)), hT = 0.4 + Math.random() * 1.5;
      ball.vy = Math.max(0.04, (hT - BALL_R + 0.011 * tf * tf) / tf);
      sfx("kick");
      impact(power > 0.75 ? "medium" : "small", user.x, 0.4, user.z, 0xffd23f);
      shootCharge = 0;
    }

    function doTackle() {
      if (goalT > 0) return;
      const user = teamA[activeAIdx];
      // Slancio in avanti del giocatore controllato dall'utente
      const fX = Math.cos(user.rot);
      const fZ = Math.sin(user.rot);
      user.vx += fX * 0.42;
      user.vz += fZ * 0.42;
      user.tackleTime = 0.45;
      sfx("tackle");

      // 1. Se un avversario ha la palla
      if (ball.holder && ball.holder.team === "B" && ball.holder.idx !== 0) { // il portiere con la palla in mano non si tocca
        const opp = ball.holder;
        const dist = hypot(user.x - opp.x, user.z - opp.z);
        if (dist < 5.5) {
          ball.holder = user;
          ball.lastKick = "A";
          ball.noStealT = 1.6; // 2026-11-07: palla protetta, il pressing non te la ruba subito
          opp.vx *= 0.2;
          opp.vz *= 0.2;
          opp.stunT = 1.0;
          opp.tackleCooldown = 2.2;
          impact("medium", opp.x, 0.4, opp.z, 0xffd23f);
          showBanner("GRAN CONTRASTO!", `${user.data.name} ruba palla a ${opp.data.name}!`, 1400);
          return;
        }
      }

      // 2. Se la palla è libera ma vicina
      if (!ball.holder) {
        const distB = hypot(user.x - ball.x, user.z - ball.z);
        if (distB < 5.5) {
          ball.holder = user;
          ball.lastKick = "A";
          ball.noStealT = 1.0;
          impact("small", ball.x, 0.4, ball.z, 0xffd23f);
          showBanner("INTERCETTO IN SCIVOLATA!", user.data.name, 1200);
          return;
        }
      }

      // 3. Spallata di contrasto su qualsiasi avversario vicino
      teamB.forEach((opp) => {
        if (opp.idx === 0) return;
        const d = hypot(user.x - opp.x, user.z - opp.z);
        if (d < 3.2) {
          opp.vx += fX * 0.35;
          opp.vz += fZ * 0.35;
        }
      });
    }

    function cycleCamera() {
      curCamIdx = (curCamIdx + 1) % CAM_MODES.length;
      const mode = CAM_MODES[curCamIdx];
      rec.cam = mode.id;
      saveRec(rec);
      const labelEl = body.querySelector("#c11CamLabel");
      if (labelEl) labelEl.textContent = mode.label;
      showBanner("TELECAMERA 3D", mode.title, 1400);
    }

    const camBtn = body.querySelector("#c11CamBtn");
    if (camBtn) camBtn.onclick = () => cycleCamera();

    function switchActivePlayer() {
      // Seleziona il compagno di movimento più vicino alla palla
      let bestIdx = activeAIdx, minDist = 999;
      teamA.forEach((p) => {
        if (p.idx === 0) return; // Non selezionare manualmente il portiere
        const d = hypot(p.x - ball.x, p.z - ball.z);
        if (d < minDist) { minDist = d; bestIdx = p.idx; }
      });
      activeAIdx = bestIdx;
    }

    // Eventi Joystick Touch Virtuale
    const stickEl = body.querySelector("#c11Stick");
    const knobEl = body.querySelector("#c11Knob");
    let touchId = null;
    const cleanups = [];

    if (stickEl) {
      const onTouchMove = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === touchId) {
            const rect = stickEl.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            let dx = t.clientX - cx;
            let dy = t.clientY - cy;
            const dist = hypot(dx, dy);
            const maxR = 40;
            if (dist > maxR) {
              dx = (dx / dist) * maxR;
              dy = (dy / dist) * maxR;
            }
            knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
            // Mappatura X e Z: asse X Three.js = lunghezza campo, asse Z = larghezza
            inputStick.x = dx / maxR;
            inputStick.z = dy / maxR;
          }
        }
      };

      const onTouchEnd = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === touchId) {
            touchId = null;
            knobEl.style.transform = "translate(0px, 0px)";
            inputStick.x = 0;
            inputStick.z = 0;
          }
        }
      };

      stickEl.addEventListener("touchstart", (e) => {
        if (touchId === null && e.changedTouches.length > 0) {
          touchId = e.changedTouches[0].identifier;
          onTouchMove(e);
        }
      }, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchEnd, { passive: true });
      cleanups.push(() => { window.removeEventListener("touchmove", onTouchMove); window.removeEventListener("touchend", onTouchEnd); window.removeEventListener("touchcancel", onTouchEnd); });
    }

    // Eventi Pulsanti Touch
    body.querySelectorAll("[data-b]").forEach((btn) => {
      const bType = btn.dataset.b;
      btn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        if (bType === "pass") doPass();
        else if (bType === "filt") doThroughPass();
        else if (bType === "shoot") { isChargingShoot = true; shootCharge = 0.2; }
        else if (bType === "tack") doTackle();
        else if (bType === "switch") switchActivePlayer();
        else if (bType === "sprint") isSprinting = true;
      });
      btn.addEventListener("touchend", (e) => {
        e.preventDefault();
        if (bType === "shoot" && isChargingShoot) { isChargingShoot = false; releaseShoot(); }
        else if (bType === "sprint") isSprinting = false;
      });
      btn.addEventListener("mousedown", () => {
        if (bType === "pass") doPass();
        else if (bType === "filt") doThroughPass();
        else if (bType === "shoot") { isChargingShoot = true; shootCharge = 0.2; }
        else if (bType === "tack") doTackle();
        else if (bType === "switch") switchActivePlayer();
        else if (bType === "sprint") isSprinting = true;
      });
      btn.addEventListener("mouseup", () => {
        if (bType === "shoot" && isChargingShoot) { isChargingShoot = false; releaseShoot(); }
        else if (bType === "sprint") isSprinting = false;
      });
    });

    // Eventi Tastiera Desktop
    const keysDown = {};
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      keysDown[k] = true;
      if (k === "j" || k === "z") doPass();
      if (k === "i" || k === "x") doThroughPass();
      if (k === "k" || k === "c") { isChargingShoot = true; shootCharge = 0.2; }
      if (k === "l" || k === "f") doTackle();
      if (k === "v") cycleCamera();
      if (k === "q" || k === "e") switchActivePlayer();
      if (e.key === " " || k === "shift") isSprinting = true;
    };
    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      keysDown[k] = false;
      if ((k === "k" || k === "c") && isChargingShoot) { isChargingShoot = false; releaseShoot(); }
      if (e.key === " " || k === "shift") isSprinting = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    M.keyCleanup = () => {
      clearTimeout(bannerTimer);
      cleanups.forEach((f) => f());
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };

    // Radar Minimappa 2D in sovrimpressione
    function updateRadar() {
      radarCtx.clearRect(0, 0, 120, 42);
      radarCtx.strokeStyle = "rgba(255,255,255,0.3)";
      radarCtx.lineWidth = 1;
      radarCtx.strokeRect(2, 2, 116, 38);
      radarCtx.beginPath(); radarCtx.moveTo(60, 2); radarCtx.lineTo(60, 40); radarCtx.stroke();

      // Punti Squadra A (blu/oro)
      radarCtx.fillStyle = "#38bdf8";
      teamA.forEach((p) => {
        const rx = 60 + (p.x / HX) * 56;
        const rz = 21 + (p.z / HZ) * 18;
        radarCtx.fillRect(rx - 1, rz - 1, 2.5, 2.5);
      });

      // Punti Squadra B (rossi)
      radarCtx.fillStyle = "#f87171";
      teamB.forEach((p) => {
        const rx = 60 + (p.x / HX) * 56;
        const rz = 21 + (p.z / HZ) * 18;
        radarCtx.fillRect(rx - 1, rz - 1, 2.5, 2.5);
      });

      // Pallone (giallo brillante)
      radarCtx.fillStyle = "#ffd23f";
      const bx = 60 + (ball.x / HX) * 56;
      const bz = 21 + (ball.z / HZ) * 18;
      radarCtx.fillRect(bx - 1.5, bz - 1.5, 3, 3);
    }

    // --- FISICA E POSIZIONAMENTO 22 ATLETI ---
    function updatePlayer(p, isUser, dt) {
      p.x += p.vx;
      p.z += p.vz;
      p.x = clamp(p.x, -HX + 0.5, HX - 0.5);
      p.z = clamp(p.z, -HZ + 0.5, HZ - 0.5);

      // Aggiorna mesh Three.js
      p.mesh.root.position.set(p.x, 0, p.z);
      p.mesh.root.rotation.y = -p.rot + Math.PI / 2;

      // Cursore attivo
      p.mesh.cursor.visible = isUser;
      p.mesh.ring.visible = isUser;
      if (isUser) p.mesh.cursor.rotation.y += dt * 3;

      // Cooldown tackle
      if (p.tackleCooldown > 0) p.tackleCooldown -= dt;

      // Animazione scivolata / tackle
      if (p.tackleTime > 0) {
        p.tackleTime -= dt;
        p.mesh.body.position.y = -0.32;
        p.mesh.body.rotation.x = 0.5;
        p.mesh.legL.rotation.x = 1.35;
        p.mesh.legR.rotation.x = -0.7;
        p.mesh.armL.rotation.x = -0.8;
        p.mesh.armR.rotation.x = 0.8;
      } else {
        p.mesh.body.position.y = 0;
        p.mesh.body.rotation.x = 0;
        // Animazione ciclica gambe e braccia se in movimento
        const speed = hypot(p.vx, p.vz);
        if (speed > 0.02) {
          p.mesh.step += speed * 2.8;
          const legAngle = Math.sin(p.mesh.step) * 0.65;
          p.mesh.legL.rotation.x = legAngle;
          p.mesh.legR.rotation.x = -legAngle;
          p.mesh.armL.rotation.x = -legAngle * 0.7;
          p.mesh.armR.rotation.x = legAngle * 0.7;
        } else {
          p.mesh.legL.rotation.x = 0;
          p.mesh.legR.rotation.x = 0;
          p.mesh.armL.rotation.x = 0;
          p.mesh.armR.rotation.x = 0;
        }
      }
    }

    // --- CICLO DI GIOCO: simulazione a passi fissi da 1/60, disegno a ogni fotogramma (stessa velocità a 30, 60, 90 o 120 Hz) ---
    let lastTime = performance.now();
    const me = M;

    function loop(now) {
      if (M !== me || !M.running) return;
      const dt = clamp((now - lastTime) / 1000, 0, 0.05);
      lastTime = now;
      advance(Math.abs(dt - STEP) < 0.002 ? STEP : dt);
      if (M === me && M.running) M.animId = requestAnimationFrame(loop);
    }

    // Un fotogramma: durante il fermo immagine la partita quasi si ferma, scossa e telecamera restano in tempo reale
    function advance(dt) {
      const slow = fx.stop > 0;
      if (slow) fx.stop = Math.max(0, fx.stop - dt);
      acc += slow ? dt * 0.05 : dt;
      while (acc > STEP - 1e-6 && M === me && M.running) { acc -= STEP; step(STEP); }
      if (M === me && M.running) draw(dt);
    }

    function step(dt) {
      simT += dt;

      // Aggiornamento tastiera -> input stick se usato su desktop
      if (M.bot) M.bot();
      else {
        if (keysDown["w"] || keysDown["arrowup"]) inputStick.z = -1;
        else if (keysDown["s"] || keysDown["arrowdown"]) inputStick.z = 1;
        else if (touchId === null) inputStick.z = 0;

        if (keysDown["a"] || keysDown["arrowleft"]) inputStick.x = -1;
        else if (keysDown["d"] || keysDown["arrowright"]) inputStick.x = 1;
        else if (touchId === null) inputStick.x = 0;
      }

      if (goalT > 0) { stepGoal(dt); return; }

      // Timer partita
      if (matchTime > 0) {
        matchTime -= dt;
        const mins = Math.floor(matchTime / 60);
        const secs = Math.floor(matchTime % 60);
        const clkEl = body.querySelector("#c11Clock");
        if (clkEl) clkEl.textContent = `${mins}:${secs < 10 ? "0" : ""}${secs}`;
      } else {
        // Fine Tempo
        endMatch();
        return;
      }

      // Caricamento tiro
      if (isChargingShoot) {
        shootCharge = Math.min(1.0, shootCharge + dt * 1.5);
      }

      // 2026-11-07: cambio automatico in difesa: se la palla è degli avversari (o libera) e un compagno è molto più vicino, lo controlli tu
      M.swT = (M.swT || 0) - dt;
      if (M.swT <= 0 && (!ball.holder || ball.holder.team === "B")) {
        M.swT = 0.6; const cur = teamA[activeAIdx], dCur = hypot(cur.x - ball.x, cur.z - ball.z); let bi = activeAIdx, bd = dCur;
        teamA.forEach((p) => { if (p.idx === 0) return; const d = hypot(p.x - ball.x, p.z - ball.z); if (d < bd) { bd = d; bi = p.idx; } });
        if (bi !== activeAIdx && bd + 4 < dCur) activeAIdx = bi;
        if (activeAIdx === 0) switchActivePlayer(); // palla persa o lanciata dal portiere: si torna a un giocatore di movimento
      }

      // --- MOVIMENTO GIOCATORE ATTIVO SQUADRA A ---
      const userA = teamA[activeAIdx];
      const isInput = hypot(inputStick.x, inputStick.z) > 0.1;
      if (isInput) {
        const spdMult = isSprinting ? 1.45 : 1.0;
        userA.vx = inputStick.x * userA.spd * spdMult;
        userA.vz = inputStick.z * userA.spd * spdMult;
        userA.rot = Math.atan2(inputStick.z, inputStick.x);
      } else {
        userA.vx *= 0.82;
        userA.vz *= 0.82;
      }

      if (ball.kickT > 0) ball.kickT -= dt;
      if (ball.shotT > 0) ball.shotT -= dt;
      if (ball.holder) poss[ball.holder.team] += dt;
      // Portiere con la palla: la CPU rinvia dopo un secondo, il tuo dopo quattro se non lo fai tu
      if (ball.holder && ball.holder.idx === 0) {
        M.gkT = (M.gkT || 0) + dt;
        const g = ball.holder; // avversari fuori dai piedi del portiere finché ha la palla
        side(other(g.team)).forEach((o) => { const d = hypot(o.x - g.x, o.z - g.z) || 1; if (o.idx !== 0 && d < 10) { o.x += (g.team === "A" ? 1 : -1) * 0.3; o.z += ((o.z - g.z) / d) * 0.1; } });
        if (M.gkT > (ball.holder.team === "B" ? 1 : 4)) { M.gkT = 0; aiPass(ball.holder); }
      } else M.gkT = 0;

      // AI Compagni Squadra A (senza palla)
      let pressA = null, coverA = null, minADist = 999;
      teamA.forEach((q, qi) => { if (qi === 0 || qi === activeAIdx) return; const d = hypot(q.x - ball.x, q.z - ball.z); if (d < minADist) { minADist = d; pressA = q; } });
      minADist = 999; teamA.forEach((q, qi) => { if (qi === 0 || qi === activeAIdx || q === pressA) return; const d = hypot(q.x - ball.x, q.z - ball.z) + (q.x > ball.x ? 12 : 0); if (d < minADist) { minADist = d; coverA = q; } }); // copertura: un secondo uomo tra palla e porta
      teamA.forEach((p, idx) => {
        const isUser = idx === activeAIdx;
        if (!isUser) {
          if (idx === 0) {
            // Portiere A: protegge l'area piccola
            let targetZ = clamp(ball.z * 0.4, -GW / 2, GW / 2), gain = 0.1;
            if (!ball.holder && ball.vx < -1.2) { if (p.errFor !== ball.lastKickId) { p.errFor = ball.lastKickId; p.err = (Math.random() - 0.5) * GW * 0.62; } targetZ = clamp(ball.z + ball.vz * ((ball.x + HX) / -ball.vx) + p.err, -GW / 2 - 0.5, GW / 2 + 0.5); gain = 0.3; } // 2026-11-07: si tuffa sui tiri
            p.x = -HX + 2.5;
            p.z += clamp((targetZ - p.z) * gain, -0.4, 0.4);
            p.rot = 0;
          } else {
            // 2026-11-07: compagni attivi. Con palla: i più avanzati si smarcano in avanti (+x), con ondeggio. Senza palla: linea che sale/scende con la palla e il compagno più vicino pressa.
            const aHas = ball.holder && ball.holder.team === "A", fw = p.baseX > 0 ? 1 : p.baseX > -HX * 0.45 ? 0.55 : 0.2;
            let targetX = p.baseX + ball.x * 0.5 + (aHas ? fw * 16 : -fw * 4), targetZ = p.baseZ + ball.z * 0.38 + (aHas ? Math.sin(simT / 0.9 + idx * 1.7) * 5 * fw : 0), mx = p.spd * 0.85;
            if (!aHas && p === pressA) { targetX = ball.x; targetZ = ball.z; mx = p.spd * 1.05; }
            else if (ball.holder && ball.holder.team === "B" && p === coverA) { const gx = -HX - ball.x, gl = hypot(gx, ball.z) || 1, k = Math.min(6, gl * 0.5); targetX = ball.x + gx / gl * k; targetZ = ball.z - ball.z / gl * k; mx = p.spd * 1.05; }
            targetX = clamp(targetX, -HX + 4, HX - 4); targetZ = clamp(targetZ, -HZ + 2, HZ - 2);
            const ddx = targetX - p.x, ddz = targetZ - p.z, dd = hypot(ddx, ddz);
            if (dd > 1.2) { const sp = Math.min(mx, dd * 0.08 + 0.02); p.vx = ddx / dd * sp; p.vz = ddz / dd * sp; p.rot = Math.atan2(ddz, ddx); } else { p.vx *= 0.8; p.vz *= 0.8; }
          }
        }
        updatePlayer(p, isUser, dt);
      });

      // AI Squadra B (avversari con pressing e contrasti)
      let chaserB = null, minBDist = 999;
      teamB.forEach((p, idx) => {
        if (idx === 0) {
          // Portiere B: protegge la porta destra
          let targetZ = clamp(ball.z * 0.4, -GW / 2, GW / 2), gain = 0.1;
          if (!ball.holder && ball.vx > 1.2) { if (p.errFor !== ball.lastKickId) { p.errFor = ball.lastKickId; p.err = (Math.random() - 0.5) * GW * 0.62; } targetZ = clamp(ball.z + ball.vz * ((HX - ball.x) / ball.vx) + p.err, -GW / 2 - 0.5, GW / 2 + 0.5); gain = 0.3; } // 2026-11-07: si tuffa sui tiri
          p.x = HX - 2.5;
          p.z += clamp((targetZ - p.z) * gain, -0.4, 0.4);
          p.rot = Math.PI;
        } else {
          const dToBall = hypot(p.x - ball.x, p.z - ball.z);
          if (dToBall < minBDist) { minBDist = dToBall; chaserB = p; }
        }
      });

      teamB.forEach((p, idx) => {
        if (idx === 0) {
          updatePlayer(p, false, dt);
          return;
        }
        if (p.stunT > 0) { p.stunT -= dt; p.vx *= 0.5; p.vz *= 0.5; updatePlayer(p, false, dt); return; } // 2026-11-07: sgambettato dal contrasto

        // Se il giocatore B è il portatore di palla
        if (ball.holder === p) {
          // Avanza verso la porta A (-HX, 0)
          const dx = -HX - p.x, dz = -p.z;
          const distG = hypot(dx, dz) || 1;
          p.vx = (dx / distG) * p.spd * 0.95;
          p.vz = (dz / distG) * p.spd * 0.95;
          p.rot = Math.atan2(dz, dx);

          // Marcato stretto o defilato sul fondo: la gioca a un compagno
          const tight = teamA.some((q) => q.idx !== 0 && hypot(q.x - p.x, q.z - p.z) < 3), wideB = p.x < -HX + 9 && Math.abs(p.z) > 9; // davanti alla porta: si tira, non si passa
          const close = p.x < -HX + 12 && !wideB;
          if (!close && !(ball.noStealT > 0.9) && Math.random() < (wideB ? 0.06 : tight ? 0.02 : 0.003) && aiPass(p)) { /* palla partita */ }
          // Tiro AI se vicino alla porta avversaria
          else if (p.x < -HX + 24 && !wideB && Math.random() < (close ? 0.08 : 0.025)) {
            kicked(p, "B");
            shooter = p; shots.B++; ball.shotT = 0.9;
            const tz = (Math.random() < 0.5 ? -1 : 1) * GW * (0.1 + Math.random() * 0.3), sx = -HX - p.x, sz = tz - p.z, sd = hypot(sx, sz) || 1, sp = 1.9 + Math.random() * 0.5;
            ball.vx = sx / sd * sp; ball.vz = sz / sd * sp;
            const tf = Math.max(3, sd / sp);
            ball.vy = Math.max(0.04, (0.4 + Math.random() * 1.6 - BALL_R + 0.011 * tf * tf) / tf); // 2026-11-07: tiro CPU in porta (prima spesso sopra la traversa)
            sfx("kick");
            impact("small", p.x, 0.4, p.z, 0xfb7185);
          }
        } else if (p === chaserB) {
          // Inseguitore principale della palla: PRESSING AGGRESSIVO
          const dx = ball.x - p.x, dz = ball.z - p.z;
          const d = hypot(dx, dz) || 1;
          const isPressingUser = ball.holder && ball.holder.team === "A" && ball.holder.idx !== 0;
          const chaseSpd = isPressingUser ? p.spd * 1.35 : p.spd * 1.1;
          p.vx = (dx / d) * chaseSpd;
          p.vz = (dz / d) * chaseSpd;
          p.rot = Math.atan2(dz, dx);

          // TENTATIVO DI TACKLE / SCIVOLATA CPU
          if (isPressingUser && d < 2.5 && p.tackleCooldown <= 0 && !(ball.noStealT > 0)) {
            p.tackleCooldown = 1.8;
            p.tackleTime = 0.42;
            p.vx += (dx / d) * 0.4;
            p.vz += (dz / d) * 0.4;
            sfx("tackle");

            impact("medium", ball.x, 0.4, ball.z, 0xfb7185, 0.8);
            // Ruba palla se l'utente non ha passato o scattato via
            if (Math.random() < 0.72) {
              const stolenFrom = ball.holder;
              ball.holder = p;
              ball.lastKick = "B";
              stolenFrom.vx *= 0.3;
              stolenFrom.vz *= 0.3;
              showBanner("PALLA RUBATA DALLA CPU!", `${p.data.name} ti strappa il pallone!`, 1300);
            } else {
              // Rimpallo conteso
              ball.holder = null;
              ball.vx = (dx / d) * 1.2;
              ball.vz = (dz / d) * 1.2;
              ball.lastKick = "B";
              showBanner("CONTRASTO DURO!", "Palla contesa a centrocampo!", 1100);
            }
          }
        } else {
          // 2026-11-07: anche gli avversari si muovono: con palla salgono verso -x, senza palla fanno linea sulla palla
          const bHas = ball.holder && ball.holder.team === "B", fwB = p.baseX < 0 ? 1 : p.baseX < HX * 0.45 ? 0.55 : 0.2;
          const targetX = clamp(p.baseX + ball.x * 0.5 - (bHas ? fwB * 16 : -fwB * 4 * 0), -HX + 4, HX - 4);
          const targetZ = clamp(p.baseZ + ball.z * 0.38 + (bHas ? Math.sin(simT / 0.9 + idx * 1.3) * 5 * fwB : 0), -HZ + 2, HZ - 2);
          const ddx = targetX - p.x, ddz = targetZ - p.z, dd = hypot(ddx, ddz);
          if (dd > 1.2) { const sp = Math.min(p.spd * 0.85, dd * 0.08 + 0.02); p.vx = ddx / dd * sp; p.vz = ddz / dd * sp; p.rot = Math.atan2(ddz, ddx); } else { p.vx *= 0.8; p.vz *= 0.8; }
        }

        updatePlayer(p, false, dt);
      });

      // --- CONTATTO FISICO E PRESSING CORPO A CORPO ---
      if (ball.noStealT > 0) ball.noStealT -= dt;
      if (ball.holder && ball.holder.idx !== 0 && !(ball.noStealT > 0)) {
        const holder = ball.holder;
        const defenders = holder.team === "A" ? teamB : teamA;
        for (let i = 0; i < defenders.length; i++) {
          const def = defenders[i];
          if (def.idx === 0) continue;
          const dist = hypot(def.x - holder.x, def.z - holder.z);
          if (dist < 1.6) {
            def.pressTicks = (def.pressTicks || 0) + 1;
            // Pressione fisica corpo a corpo continuata
            if (def.pressTicks > (def.team === "B" ? 40 : 22)) {
              def.pressTicks = 0;
              sfx("tackle");
              impact("small", ball.x, 0.4, ball.z, def.team === "A" ? 0xffd23f : 0xfb7185);
              if (def.team === "A") {
                // Il giocatore controllato dall'utente recupera palla per pressing!
                ball.holder = def;
                ball.lastKick = "A";
                activeAIdx = def.idx;
                showBanner("PALLA RECUPERATA!", `${def.data.name} vince il contrasto!`, 1300);
              } else {
                // L'avversario CPU toglie palla all'utente
                ball.holder = def;
                ball.lastKick = "B";
                ball.noStealT = 1.2;
                showBanner("PRESSING AVVERSARIO!", `${def.data.name} ruba palla!`, 1300);
              }
              break;
            }
          } else {
            def.pressTicks = 0;
          }
        }
      }

      // --- FISICA PALLONE 3D ---
      if (ball.holder) {
        // La palla segue i piedi del portatore
        const forwardX = Math.cos(ball.holder.rot);
        const forwardZ = Math.sin(ball.holder.rot);
        ball.x = ball.holder.x + forwardX * 0.72;
        ball.z = ball.holder.z + forwardZ * 0.72;
        if (Math.abs(ball.z) < GW / 2 + 0.5) ball.x = ball.holder.team === "A" ? Math.max(ball.x, -HX + 0.2) : Math.min(ball.x, HX - 0.2); // niente autogol camminando nella propria porta
        ball.y = BALL_R;
        ball.vx = ball.holder.vx;
        ball.vz = ball.holder.vz;
        ball.vy = 0;
      } else {
        const ox = ball.x, oz = ball.z;
        ball.x += ball.vx;
        ball.z += ball.vz;
        ball.y += ball.vy;

        // Gravità e rimbalzo a terra
        ball.vy -= 0.022;
        if (ball.y <= BALL_R) {
          ball.y = BALL_R;
          ball.vy = -ball.vy * 0.55;
          ball.vx *= 0.94;
          ball.vz *= 0.94;
        }

        // Controllo ricezione / recupero sui giocatori vicini
        const allPlayers = teamA.concat(teamB);
        for (let i = 0; i < allPlayers.length; i++) {
          const pl = allPlayers[i];
          if (pl === ball.kicker && ball.kickT > 0) continue;
          const shot = ball.shotT > 0 && pl.idx !== 0;
          if (pl.stunT > 0 || (shot && pl.team === ball.lastKick)) continue; // chi è a terra non intercetta, i compagni si scansano sul tiro
          const len = ball.vx * ball.vx + ball.vz * ball.vz, k = len > 0.01 ? clamp(((pl.x - ox) * ball.vx + (pl.z - oz) * ball.vz) / len, 0, 1) : 1; // punto più vicino lungo il tratto percorso
          const dist = hypot(pl.x - ox - ball.vx * k, pl.z - oz - ball.vz * k);
          if (dist < (shot ? 0.8 : 1.45) && ball.y < (pl.idx === 0 ? GH : 1.5)) {
            ball.x = clamp(ox + ball.vx * k, -HX + 0.3, HX - 0.3); ball.z = oz + ball.vz * k; // la palla si ferma dov'è stata presa: oltre la linea una parata contava come gol
            if (shot) { // tiro murato: rimpallo, palla di nessuno
              impact("small", ball.x, ball.y, ball.z, 0xffffff);
              kicked(pl, pl.team);
              ball.vx *= -0.3; ball.vz = ball.vz * 0.4 + (Math.random() - 0.5) * 1.2; ball.vy = 0.16;
              break;
            }
            if (pl.idx === 0 && pl.team !== ball.lastKick && hypot(ball.vx, ball.vz) > 1) impact("medium", ball.x, ball.y, ball.z, 0xffffff, 0.8); // parata su tiro forte
            ball.holder = pl;
            ball.lastKick = pl.team;
            if (pl.team === "A") activeAIdx = pl.idx;
            break;
          }
        }
      }

      // Controllo GOL
      // Porta Destra (avversaria): Gol Squadra A
      if (ball.x > HX && Math.abs(ball.z) < GW / 2 && ball.y < GH) {
        scoreA++;
        showBanner(`GOL! ${teamAData.name.toUpperCase()}`, scorer("A"), 3200);
        sfx("goal");
        body.querySelector("#c11Score").textContent = `${scoreA} – ${scoreB}`;
        startGoal("A");
      }
      // Porta Sinistra (propria): Gol Squadra B
      else if (ball.x < -HX && Math.abs(ball.z) < GW / 2 && ball.y < GH) {
        scoreB++;
        showBanner(`GOL! ${teamBData.name.toUpperCase()}`, scorer("B"), 3200);
        sfx("whistle"); // niente coriandoli sul gol subito
        body.querySelector("#c11Score").textContent = `${scoreA} – ${scoreB}`;
        startGoal("B");
      }
      // Palla fuori dalle linee laterali
      else if (Math.abs(ball.z) > HZ) {
        const x = ball.x, z = Math.sign(ball.z) * HZ;
        restart(nearest(other(ball.lastKick), x, z), x, z, "RIMESSA LATERALE");
      }
      // Palla sul fondo (non in porta): angolo se l'ha toccata chi difende, altrimenti rinvio del portiere
      else if (Math.abs(ball.x) > HX) {
        const s = Math.sign(ball.x), def = s > 0 ? "B" : "A", gk = side(def)[0];
        if (ball.lastKick === def) restart(nearest(other(def), s * HX, ball.z), s * HX, (Math.sign(ball.z) || 1) * HZ, "CALCIO D'ANGOLO");
        else restart(gk, s * (HX - 2.5), 0, "RIMESSA DAL FONDO");
      }

    }

    function scorer(team) {
      const h = ball.holder, k = ball.kicker;
      if (h) return h.team === team ? `${h.data.name} entra in porta con la palla!` : `Autogol di ${h.data.name}!`;
      if (shooter && shooter === k && k.team === team) return `${k.data.name} batte il portiere!`;
      return !k ? "Palla in rete!" : k.team === team ? `${k.data.name} la mette dentro!` : `Deviazione sfortunata di ${k.data.name}!`;
    }

    // Il gol si vede: palla in rete ed esultanza, orologio fermo, poi calcio d'inizio a chi ha subito
    function startGoal(side) {
      goalSide = side;
      goalT = 1.5;
      ball.holder = null;
      if (Math.abs(ball.vx) < 0.4) ball.vx = Math.sign(ball.x) * 0.4;
      impact("large", Math.sign(ball.x) * HX, 1.2, ball.z, side === "A" ? 0xffd23f : 0xfb7185, side === "A" ? 1 : 0.7);
    }

    function stepGoal(dt) {
      const s = Math.sign(ball.x), back = HX + GD - 0.35, hz = GW / 2 - 0.3;
      ball.x += ball.vx; ball.z += ball.vz; ball.y += ball.vy;
      if (Math.abs(ball.x) > back) { ball.x = s * back; ball.vx *= -0.05; ball.vz *= 0.3; }
      if (Math.abs(ball.x) < HX + 0.3) { ball.x = s * (HX + 0.3); ball.vx = 0; }
      if (Math.abs(ball.z) > hz) { ball.z = Math.sign(ball.z) * hz; ball.vz = 0; }
      ball.y = Math.min(ball.y, GH - 0.3);
      ball.vy -= 0.022;
      if (ball.y <= BALL_R) { ball.y = BALL_R; ball.vy = -ball.vy * 0.4; ball.vx *= 0.9; ball.vz *= 0.9; }
      teamA.concat(teamB).forEach((p) => {
        p.vx *= 0.9; p.vz *= 0.9;
        updatePlayer(p, false, dt);
        if (p.team === goalSide) { // esultanza
          const w = simT * 12 + p.idx;
          p.mesh.armL.rotation.x = -2.7 + Math.sin(w) * 0.25;
          p.mesh.armR.rotation.x = -2.7 - Math.sin(w) * 0.25;
          p.mesh.body.position.y = Math.abs(Math.sin(simT * 8 + p.idx)) * 0.2;
        }
      });
      goalT -= dt;
      if (goalT <= 0) { goalT = 0; resetPositions(goalSide === "A" ? "B" : "A"); }
    }

    function draw(dt) {
      // Pallone e ombra
      ballMesh.position.set(ball.x, ball.y, ball.z);
      ballShadow.position.set(ball.x, 0.02, ball.z);
      ballShadow.scale.setScalar(Math.max(0.4, 1.0 - ball.y * 0.15));

      // Scintille
      sparks.forEach((s) => {
        if (s.life <= 0) return;
        s.life -= dt; s.vy -= 11 * dt;
        s.m.position.x += s.vx * dt; s.m.position.y = Math.max(0.05, s.m.position.y + s.vy * dt); s.m.position.z += s.vz * dt;
        s.m.scale.setScalar(clamp(s.life / 0.3, 0, 1) || 0.001);
        if (s.life <= 0) s.m.visible = false;
      });

      // --- TELECAMERE: posizione e sguardo smorzati a tempo ---
      const curCam = CAM_MODES[curCamIdx].id;
      let rate = 5;
      if (goalT > 0 && fx.lvl === 2) { // primo piano sulla porta
        const s = Math.sign(ball.x);
        vPos.set(s * HX * 0.76, 6.5, 17); vLook.set(s * HX, 1.2, ball.z * 0.5); rate = 4;
      } else if (curCam === "tactical") {
        vPos.set(clamp(ball.x * 0.6, -26, 26), 36, 28); vLook.set(ball.x * 0.75, 0, ball.z * 0.25);
      } else if (curCam === "endtoend") {
        const p = teamA[activeAIdx];
        vPos.set(clamp(p.x - 18, -HX + 2, HX - 8), 12, p.z * 0.6); vLook.set(ball.x + 10, 1.2, ball.z * 0.5); rate = 6.3;
      } else if (curCam === "action") {
        vPos.set(clamp(ball.x * 0.85, -34, 34), 12, 22); vLook.set(ball.x, 1.0, ball.z * 0.7); rate = 7.7;
      } else { // 2026-11-07: TV più vicina (prima y 19 / z 40: giocatori minuscoli sul telefono)
        vPos.set(clamp(ball.x * 0.85, -38, 38), 12.5 + Math.abs(ball.x) * 0.04, 26 + ball.z * 0.3); vLook.set(ball.x * 0.88, 1.2, ball.z * 0.4);
      }
      camPos.lerp(vPos, damp(rate, dt));
      camLook.lerp(vLook, damp(goalT > 0 ? 6 : 16, dt));
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      // Scossa per ultima, sopra l'inseguimento: trauma al quadrato, onde sommate, sempre a zero da sola
      if (fx.trauma > 0) {
        fx.t += dt;
        const t = fx.t, k = fx.trauma * fx.trauma * (fx.lvl === 2 ? 1 : fx.lvl === 1 ? 0.35 : 0);
        camera.translateX(k * 0.6 * (0.6 * Math.sin(t * 51) + 0.4 * Math.sin(t * 83 + 2)));
        camera.translateY(k * 0.48 * (0.6 * Math.sin(t * 61 + 1) + 0.4 * Math.sin(t * 97)));
        if (fx.lvl === 2) camera.rotateZ(k * 0.022 * Math.sin(t * 43));
        fx.trauma = Math.max(0, fx.trauma - dt * 1.5);
      }
      if (fx.fov > 0) fx.fov = fx.fov < 0.03 ? 0 : fx.fov * Math.exp(-6 * dt);
      if (camera.fov !== FOV - fx.fov) { camera.fov = FOV - fx.fov; camera.updateProjectionMatrix(); }

      // Render Three.js e Minimappa Radar
      renderer.render(scene, camera);
      updateRadar();
    }

    // Termine Match
    function endMatch() {
      M.running = false;
      sfx("whistle");
      const rec = loadRec();
      rec.played++;
      rec.goals += scoreA;
      const won = scoreA > scoreB;
      if (won) rec.wins++;
      let cupMsg = "", again = ["↺ Gioca Ancora", "Rivincita immediata"];
      if (opts.isCup) {
        const k = cupRound(rec), draw = scoreA === scoreB;
        if (won && k === CUP.length - 1) { rec.cups++; rec.cupRun = null; cupMsg = "🏆 La Coppa della Rondine è vostra!"; again = ["🏆 Nuova Coppa", CUP[0].label]; }
        else if (won) { rec.cupRun = { round: k + 1 }; cupMsg = `${CUP[k].label}: superati!`; again = ["▸ Prossimo turno", CUP[k + 1].label]; }
        else if (draw) { cupMsg = "Pareggio: il turno si rigioca."; again = ["↺ Rigioca il turno", CUP[k].label]; }
        else { rec.cupRun = null; cupMsg = `Eliminati: ${CUP[k].label.toLowerCase()}.`; again = ["↺ Riprova la Coppa", CUP[0].label]; }
      }
      saveRec(rec);

      const isWon = scoreA > scoreB;
      const possA = Math.round(100 * poss.A / ((poss.A + poss.B) || 1));
      const resTitle = isWon ? "🏆 VITTORIA!" : scoreA === scoreB ? "PAREGGIO" : "SCONFITTA";
      closeMatch();
      const bEl = shell(resTitle, false);

      bEl.innerHTML = `
        <p class="c11Sum" style="text-align:center;font-size:16px"><b>${teamAData.name} ${scoreA} – ${scoreB} ${teamBData.name}</b></p>
        ${cupMsg ? `<p class="c11Sum" style="text-align:center;color:#ffd23f"><b>${esc(cupMsg)}</b></p>` : ""}
        <p class="c11Sum" style="text-align:center">${isWon ? "Prestazione stellare! La tattica e il fraseggio a 11 hanno fatto la differenza sul campo." : "Partita combattuta fino all'ultimo secondo di recupero."}</p>
        <div style="background:#151f36;border:1px solid #334155;border-radius:12px;padding:12px;margin:12px 0">
          <div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0"><span>Tiri</span><b>${shots.A} – ${shots.B}</b></div>
          <div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0"><span>Possesso palla</span><b>${possA}% – ${100 - possA}%</b></div>
          <div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0"><span>Modulo utilizzato</span><b>${esc(formA.name)}</b></div>
        </div>
        <button type="button" class="c11BigBtn" id="c11Rematch"><span>${again[0]}</span><small>${again[1]}</small></button>
        <button type="button" class="c11BigBtn" style="border-color:#38bdf8;background:#1e293b" id="c11BackMenu"><span>◂ Torna al Menu 3D</span><small>Scegli squadra e stadio</small></button>
      `;

      bEl.querySelector("#c11Rematch").onclick = () => (opts.isCup ? startCup() : startMatch(opts));
      bEl.querySelector("#c11BackMenu").onclick = () => open();
    }

    // Ridimensionamento canvas su resize / rotazione schermo
    const stageEl = body.querySelector("#c11Stage");
    const onResize = () => {
      if (!stageEl || !renderer) return;
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));
    onResize();

    // Stato e comandi per i test e per il bot (tests/calcio11-fx.cjs)
    Object.defineProperties(M, Object.getOwnPropertyDescriptors({
      ball, teamA, teamB, camera, sparks, advance, step, impact, input: inputStick,
      act: { pass: doPass, filt: doThroughPass, tack: doTackle, switch: switchActivePlayer, sprint: (v) => { isSprinting = !!v; }, shoot: (v) => { shootCharge = v; releaseShoot(); } },
      reset: resetPositions,
      get active() { return activeAIdx; }, set active(v) { activeAIdx = v; },
      get score() { return [scoreA, scoreB]; },
      get time() { return matchTime; }, set time(v) { matchTime = v; },
      shots, poss, get goalT() { return goalT; }, get simT() { return simT; }
    }));

    M.animId = requestAnimationFrame(loop);
  }

  // --- MENU PRINCIPALE CALCIO A 11 3D ---
  function open(back) {
    if (back) BACK = back;
    const body = shell("⚽ Calcio a 11 3D · Coppa della Rondine");
    const rec = loadRec();

    let h = `
      <p class="c11Sum">La grande simulazione di Calcio a 11 in Three.js con visuale televisiva laterale broadcast, 22 atleti in campo a 60 FPS, moduli tattici e il trofeo della Riviera.</p>

      <div class="c11Sec"><span>📋 Seleziona Modulo Tattico</span></div>
      <div class="c11Grid">
        ${Object.entries(FORMATIONS).map(([k, f]) => `
          <div class="c11Card ${rec.formation === k ? "on" : ""}" data-form="${k}">
            <b>${esc(f.name)}</b>
            <span>${esc(f.sub)}</span>
          </div>
        `).join("")}
      </div>

      <div class="c11Sec"><span>🏟️ Seleziona Stadio &amp; Orario</span></div>
      <div class="c11Grid">
        ${Object.values(STADIUMS).map((s) => `
          <div class="c11Card ${rec.stadium === s.id ? "on" : ""}" data-stad="${s.id}">
            <b>${s.icon} ${esc(s.name)}</b>
            <span>${esc(s.sub)}</span>
          </div>
        `).join("")}
      </div>

      <div class="c11Sec"><span>📹 Telecamera Iniziale</span></div>
      <div class="c11Grid">
        ${CAM_MODES.map((cm) => `
          <div class="c11Card ${rec.cam === cm.id ? "on" : ""}" data-cam="${cm.id}">
            <b>${cm.label} · ${cm.title.split("(")[0].trim()}</b>
            <span>${cm.title.includes("(") ? cm.title.split("(")[1].replace(")", "") : ""}</span>
          </div>
        `).join("")}
      </div>

      <div class="c11Sec"><span>💥 Effetti d'impatto</span></div>
      <div style="display:flex;gap:6px;margin:6px 0">
        ${[2, 1, 0].map((v) => `
          <button type="button" class="chip ${rec.fx === v ? "on" : ""}" data-fx="${v}" style="flex:1;min-height:36px;border-radius:8px;border:1px solid #334155;background:${rec.fx === v ? "#0284c7" : "#1e293b"};color:#fff;font:800 12px system-ui;cursor:pointer">
            ${["🚫", "🌙", "💥"][v]} ${FX_NAMES[v]}
          </button>
        `).join("")}
      </div>

      <div class="c11Sec"><span>⏱️ Durata Partita</span></div>
      <div style="display:flex;gap:6px;margin:6px 0">
        ${[90, 180, 300].map((sec) => `
          <button type="button" class="chip ${rec.duration === sec ? "on" : ""}" data-dur="${sec}" style="flex:1;min-height:36px;border-radius:8px;border:1px solid #334155;background:${rec.duration === sec ? "#0284c7" : "#1e293b"};color:#fff;font:800 12px system-ui;cursor:pointer">
            ${sec === 90 ? "1:30 Veloce" : sec === 180 ? "3 Minuti" : "5 Minuti"}
          </button>
        `).join("")}
      </div>

      <button type="button" class="c11BigBtn" id="c11StartQuick">
        <div>
          <b>⚽ Partita Veloce 3D</b>
          <small>Rondine FC vs Gabbiani del Porto</small>
        </div>
        <span>GIOCA ▸</span>
      </button>

      <button type="button" class="c11BigBtn" style="border-color:#ffd23f;background:linear-gradient(135deg,#78350f,#1e293b)" id="c11StartCup">
        <div>
          <b>🏆 Coppa della Rondine 3D</b>
          <small>Eliminazione diretta · ${CUP[cupRound(rec)].label}</small>
        </div>
        <span>TORNEO ▸</span>
      </button>

      <div style="display:flex;justify-content:space-between;font-size:12px;color:#94a3b8;padding:8px 4px;border-top:1px solid #1e293b;margin-top:12px">
        <span>Partite: <b>${rec.played}</b></span>
        <span>Vittorie: <b>${rec.wins}</b></span>
        <span>Gol segnati: <b>${rec.goals}</b></span>
        <span>Coppe: <b>${rec.cups}</b> 🏆</span>
      </div>
    `;

    body.innerHTML = h;

    // Selettori Modulo
    body.querySelectorAll("[data-form]").forEach((el) => {
      el.onclick = () => {
        rec.formation = el.dataset.form;
        saveRec(rec);
        open();
      };
    });

    // Selettori Stadio
    body.querySelectorAll("[data-stad]").forEach((el) => {
      el.onclick = () => {
        rec.stadium = el.dataset.stad;
        saveRec(rec);
        open();
      };
    });

    // Selettori Telecamera
    body.querySelectorAll("[data-cam]").forEach((el) => {
      el.onclick = () => {
        rec.cam = el.dataset.cam;
        saveRec(rec);
        open();
      };
    });

    // Effetti d'impatto
    body.querySelectorAll("[data-fx]").forEach((el) => {
      el.onclick = () => { setFx(+el.dataset.fx); open(); };
    });

    // Selettori Durata
    body.querySelectorAll("[data-dur]").forEach((el) => {
      el.onclick = () => {
        rec.duration = parseInt(el.dataset.dur, 10);
        saveRec(rec);
        open();
      };
    });

    body.querySelector("#c11StartQuick").onclick = () => {
      startMatch({
        teamA: rec.team || "rondine",
        teamB: "gabbiani",
        formationA: rec.formation,
        stadiumId: rec.stadium,
        duration: rec.duration,
        cam: rec.cam
      });
    };

    body.querySelector("#c11StartCup").onclick = startCup;
  }

  window.__calcio11_3d = {
    open,
    startMatch,
    load: loadRec,
    save: saveRec,
    close,
    state: () => M,
    setFx,
    fx: () => loadRec().fx,
    fxName: () => FX_NAMES[loadRec().fx]
  };

  console.log("✓ Modulo Calcio a 11 3D caricato con successo");
})();
