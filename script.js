/* =====================================================================
   VIRKSOMHEDSMATCH – APPLOGIK
   Indhold og matchmodel ligger i match-config.js.
   Ingen data sendes nogen steder hen. Svar gemmes kun lokalt i browseren
   (localStorage), så en genindlæsning ikke sletter profilen.
   ===================================================================== */
(function () {
  "use strict";

  const CFG = window.VM_CONFIG;
  const DIMS = CFG.dimensions;
  const TYPES = CFG.companyTypes;
  const STORE_KEY = "virksomhedsmatch.v1";

  /* ---------- Ikoner (stregikoner, 24×24) ---------- */
  const ICONS = {
    hammer: '<path d="M13.5 3.5l7 7-2.5 2.5-7-7z"/><path d="M12.2 8.8L3.6 17.4a1.5 1.5 0 0 0 0 2.1l.9.9a1.5 1.5 0 0 0 2.1 0l8.6-8.6"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.8.3 5 2.6 5 5.8"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    crane: '<path d="M6 21V4M3 21h7M6 4l14 3M6 7h14M17 7v4M15.5 11h3v3h-3zM6 4L3.5 7H6"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    handshake: '<path d="M2 11l4-4 4 2 2.5-1.5L16 8l6 3"/><path d="M2 11l4 4 3 3a1.4 1.4 0 0 0 2-2l1 1a1.4 1.4 0 0 0 2-2l.5.5a1.4 1.4 0 0 0 2-2L22 11"/><path d="M10 9l-2 2a1.4 1.4 0 0 0 2 2l2-1.5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
    helmet: '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M10 9.4V6.2h4v3.2"/><path d="M2 17h20v2.2H2z"/>',
    house: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    houses: '<path d="M2 12l5-4 5 4M3.5 11v9h7v-9M12 9l5-4 5 4M13.5 8v12h7V8M6 20v-3h2v3M16 12h2M16 15.5h2"/>',
    building: '<path d="M4 21V5l8-2v18M12 21V8l8 2v11M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  /* ---------- State ---------- */
  const fresh = () => ({
    values: Object.fromEntries(DIMS.map((d) => [d.id, 50])),
    touched: [],
    name: "",
    reflections: CFG.reflection.map(() => "")
  });
  let state = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && saved.values) {
      state = Object.assign(fresh(), saved);
      DIMS.forEach((d) => { if (typeof state.values[d.id] !== "number") state.values[d.id] = 50; });
    }
  } catch (e) { /* localStorage utilgængelig – appen virker stadig */ }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} };

  /* ---------- Hjælpere ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const joinDa = (arr) => arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " og " + arr[arr.length - 1];
  const inText = (t) => t.inText || t.name.replace(/^Den /, "en ");
  const TH = CFG.scoring.poleThreshold;

  /** Tolkning af en sliderværdi: side og styrke (0–1) */
  function lean(v) {
    if (v <= 50 - TH) return { side: "left", strength: (50 - v) / 50 };
    if (v >= 50 + TH) return { side: "right", strength: (v - 50) / 50 };
    return { side: "mid", strength: Math.abs(v - 50) / 50 };
  }
  function readout(d, v) {
    const L = d.left.short, R = d.right.short;
    if (v <= 12) return { t: `Helt klart: ${L}`, c: "left" };
    if (v <= 50 - TH) return { t: `Mest: ${L}`, c: "left" };
    if (v < 50 - 4) return { t: `Lidt mere: ${L}`, c: "mid" };
    if (v <= 50 + 4) return { t: "Begge dele passer mig", c: "mid" };
    if (v < 50 + TH) return { t: `Lidt mere: ${R}`, c: "mid" };
    if (v < 88) return { t: `Mest: ${R}`, c: "right" };
    return { t: `Helt klart: ${R}`, c: "right" };
  }
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* =====================================================================
     MATCHMOTOR (regelbaseret og gennemsigtig)
     For hver dimension: inden for typisk interval = 100 %.
     Uden for: falder lineært til 0 % over 'falloff' point.
     Vægtet gennemsnit → score 0–100. Hver type beregnes uafhængigt.
     ===================================================================== */
  function computeMatch(values) {
    const falloff = CFG.scoring.falloff;
    return TYPES.map((t) => {
      let sum = 0, wsum = 0;
      const details = DIMS.map((d) => {
        const v = values[d.id];
        const [a, b] = t.profile[d.id];
        const dist = v < a ? a - v : v > b ? v - b : 0;
        const sim = Math.max(0, 1 - dist / falloff);
        const w = (t.weight && t.weight[d.id]) ?? 1;
        sum += sim * w; wsum += w;
        return { dim: d, v, range: [a, b], sim, w };
      });
      return { type: t, score: Math.round((100 * sum) / wsum), details };
    });
  }
  const levelLabel = (score) => (CFG.scoring.levels.find((l) => score >= l.min) || CFG.scoring.levels.at(-1)).label;

  /* =====================================================================
     RADARGRAF – "præferencekompas"
     Hver dimension har TO modsatte eker (en per pol). Formen bulner ud
     mod de poler, du hælder til. Midten = "begge dele".
     Derfor viser grafen retning – ikke "mere er bedre".
     ===================================================================== */
  const NS = "http://www.w3.org/2000/svg";
  function radarPoints(values, cx, cy, R) {
    const pts = [];
    DIMS.forEach((d, i) => {
      const v = values[d.id];
      const aL = (258.75 - i * 22.5) * Math.PI / 180;
      const aR = aL - Math.PI;
      const sL = Math.max(0, (50 - v) / 50), sR = Math.max(0, (v - 50) / 50);
      const rL = R * (0.14 + 0.86 * sL), rR = R * (0.14 + 0.86 * sR);
      pts.push({ a: aL, r: rL, side: "left", d, i });
      pts.push({ a: aR, r: rR, side: "right", d, i });
    });
    pts.forEach((p) => { p.x = cx + Math.cos(p.a) * p.r; p.y = cy + Math.sin(p.a) * p.r; p.na = ((p.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); });
    return pts.sort((a, b) => a.na - b.na);
  }
  function drawRadar(svg, values, opts = {}) {
    const labels = opts.labels !== false;
    const W = 520, H = 400, cx = W / 2, cy = H / 2, R = labels ? 120 : 150;
    svg.setAttribute("viewBox", labels ? `0 0 ${W} ${H}` : `${cx - 165} ${cy - 165} 330 330`);
    const uid = svg.id || "r" + Math.random().toString(36).slice(2);
    const pts = radarPoints(values, cx, cy, R);
    const path = "M" + pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L") + "Z";

    if (!svg.dataset.built || svg.dataset.built !== String(labels)) {
      svg.innerHTML = "";
      const defs = `<defs>
        <linearGradient id="${uid}-fill" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#2dd4bf" stop-opacity=".55"/>
          <stop offset=".5" stop-color="#38bdf8" stop-opacity=".35"/>
          <stop offset="1" stop-color="#fb923c" stop-opacity=".55"/>
        </linearGradient>
        <linearGradient id="${uid}-stroke" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#2dd4bf"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#fb923c"/>
        </linearGradient>
        <filter id="${uid}-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>`;
      let grid = "";
      [1, 0.57].forEach((k) => { grid += `<circle cx="${cx}" cy="${cy}" r="${R * k}" fill="none" stroke="rgba(148,178,230,.16)" stroke-dasharray="${k === 1 ? "0" : "3 5"}"/>`; });
      grid += `<circle cx="${cx}" cy="${cy}" r="${R * 0.14}" fill="rgba(56,189,248,.08)" stroke="rgba(148,178,230,.35)"/>`;
      let spokes = "", texts = "";
      radarPoints(Object.fromEntries(DIMS.map((d) => [d.id, 50])), cx, cy, R).forEach((p) => {
        const x2 = cx + Math.cos(p.a) * R, y2 = cy + Math.sin(p.a) * R;
        const col = p.side === "left" ? "rgba(45,212,191,.28)" : "rgba(251,146,60,.28)";
        spokes += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}"/>`;
        if (labels) {
          const lx = cx + Math.cos(p.a) * (R + 14), ly = cy + Math.sin(p.a) * (R + 14);
          const cos = Math.cos(p.a);
          const anchor = cos < 0 ? "end" : "start";
          const dy = Math.sin(p.a) > 0.6 ? 10 : Math.sin(p.a) < -0.6 ? 0 : 5;
          const txt = p.side === "left" ? p.d.left.short : p.d.right.short;
          texts += `<text data-key="${p.d.id}-${p.side}" x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" text-anchor="${anchor}" font-size="15" font-family="Barlow, sans-serif" font-weight="600" fill="#6b7d9c">${esc(txt)}</text>`;
        }
      });
      const center = labels ? `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10" font-family="Barlow Condensed, sans-serif" font-weight="700" letter-spacing="1" fill="#6b7d9c">BEGGE</text>` : "";
      svg.innerHTML = defs + grid + spokes +
        `<path class="radar-shape" d="${path}" fill="url(#${uid}-fill)" stroke="url(#${uid}-stroke)" stroke-width="2.5" stroke-linejoin="round" filter="url(#${uid}-glow)"/>` +
        `<g class="radar-dots"></g>` + center + texts;
      svg.dataset.built = String(labels);
    }
    const shape = svg.querySelector(".radar-shape");
    shape.setAttribute("d", path);
    const dots = svg.querySelector(".radar-dots");
    dots.innerHTML = pts.filter((p) => p.r > R * 0.15).map((p) =>
      `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${labels ? 4.5 : 6}" fill="${p.side === "left" ? "#2dd4bf" : "#fb923c"}" stroke="#070b14" stroke-width="1.5"/>`).join("");
    if (labels) {
      DIMS.forEach((d) => {
        const l = lean(values[d.id]);
        ["left", "right"].forEach((side) => {
          const t = svg.querySelector(`[data-key="${d.id}-${side}"]`);
          if (!t) return;
          const on = l.side === side;
          t.setAttribute("fill", on ? (side === "left" ? "#2dd4bf" : "#fb923c") : "#6b7d9c");
          t.setAttribute("font-weight", on ? "700" : "500");
        });
      });
    }
  }

  /* ---------- Tags (stærkeste præferencer) ---------- */
  function tagsHTML(values, max = 5) {
    const strong = DIMS.map((d) => ({ d, l: lean(values[d.id]) }))
      .filter((x) => x.l.side !== "mid")
      .sort((a, b) => b.l.strength - a.l.strength)
      .slice(0, max);
    if (!strong.length) return `<span class="tag neutral">Åben for begge dele</span>`;
    return strong.map(({ d, l }) => `<span class="tag ${l.side}">${esc(d[l.side].short)}</span>`).join("");
  }

  /* =====================================================================
     SKÆRME & NAVIGATION
     ===================================================================== */
  const SCREENS = ["intro", "builder", "results"];
  function go(screen, push = true) {
    SCREENS.forEach((s) => { $("#" + s).hidden = s !== screen; });
    const idx = SCREENS.indexOf(screen);
    $$(".step").forEach((el) => {
      const i = SCREENS.indexOf(el.dataset.step);
      el.classList.toggle("active", i === idx);
      el.classList.toggle("done", i < idx);
    });
    if (screen === "builder") updateLive();
    if (screen === "results") renderResults();
    if (push) history.pushState({ screen }, "", "#/" + screen);
    window.scrollTo(0, 0);
    const h = $("#" + screen + " h1, #" + screen + " h2");
    if (h && push) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  window.addEventListener("popstate", (e) => go((e.state && e.state.screen) || "intro", false));
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (g) { e.preventDefault(); go(g.dataset.goto); }
  });

  /* =====================================================================
     PROFILBYGGER
     ===================================================================== */
  function buildSliders() {
    const wrap = $("#sliders");
    const mini = `<div class="sticky-mini" id="sticky-mini" aria-hidden="true">
        <svg id="mini-radar"></svg>
        <div><div class="sm-title">DIN PROFIL</div><div class="sm-tags" id="mini-tags"></div></div>
      </div>`;
    wrap.innerHTML = mini + DIMS.map((d, i) => {
      const n = String(i + 1).padStart(2, "0");
      return `
      <article class="slider-card" id="card-${d.id}" style="animation-delay:${i * 50}ms">
        <div class="sc-top">
          <div class="sc-icon">${icon(d.icon)}</div>
          <div class="sc-meta">
            <p class="sc-title">${esc(d.title)}</p>
            <h3 class="sc-q" id="q-${d.id}">${esc(d.question)}</h3>
          </div>
          <span class="sc-num" aria-hidden="true">${n}</span>
        </div>
        <div class="poles">
          <div class="pole left">
            <button class="info-btn" type="button" data-dim="${d.id}" data-side="left" aria-expanded="false" aria-controls="pop-${d.id}" aria-label="Forklaring: ${esc(d.left.label)}">i</button>
            <span class="pole-text">${esc(d.left.label)}</span>
          </div>
          <div class="pole right">
            <span class="pole-text">${esc(d.right.label)}</span>
            <button class="info-btn" type="button" data-dim="${d.id}" data-side="right" aria-expanded="false" aria-controls="pop-${d.id}" aria-label="Forklaring: ${esc(d.right.label)}">i</button>
          </div>
        </div>
        <div class="range-wrap">
          <div class="range-track"></div>
          <div class="range-ticks"><i></i><i></i><i></i><i></i><i></i></div>
          <input type="range" min="0" max="100" step="1" value="${state.values[d.id]}" id="r-${d.id}" data-dim="${d.id}"
            aria-labelledby="q-${d.id}" aria-describedby="ro-${d.id}">
        </div>
        <div class="range-readout"><span class="readout" id="ro-${d.id}" aria-live="polite"></span></div>
        <div class="info-pop" id="pop-${d.id}" hidden></div>
      </article>`;
    }).join("") + `
      <div class="mobile-actions">
        <button class="btn btn-primary" type="button" data-action="see">SE MIT VIRKSOMHEDSMATCH
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        <button class="btn btn-ghost" type="button" data-action="reset">Nulstil sliders</button>
      </div>`;

    $$("input[type=range]", wrap).forEach((inp) => {
      const onInput = () => {
        const id = inp.dataset.dim;
        state.values[id] = +inp.value;
        if (!state.touched.includes(id)) state.touched.push(id);
        paintSlider(id);
        updateLive();
        scheduleSave();
      };
      inp.addEventListener("input", onInput);
      inp.addEventListener("change", onInput);
      paintSlider(inp.dataset.dim);
    });

    wrap.addEventListener("click", (e) => {
      const b = e.target.closest(".info-btn");
      if (b) return toggleInfo(b.dataset.dim, b.dataset.side);
      const c = e.target.closest(".info-close");
      if (c) return closeInfo(c.dataset.dim, true);
      const a = e.target.closest("[data-action]");
      if (a && a.dataset.action === "see") seeMatch();
      if (a && a.dataset.action === "reset") resetSliders();
    });

    // Mini-profil der følger med på mobil, når det store kort er ude af syne
    const card = $("#live-card");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        $("#sticky-mini").classList.toggle("visible", !en.isIntersecting && en.boundingClientRect.top < 0);
      }, { threshold: 0.05 }).observe(card);
    }
  }

  let saveTimer;
  const scheduleSave = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 250); };

  function paintSlider(id) {
    const d = DIMS.find((x) => x.id === id);
    const v = state.values[id];
    const card = $("#card-" + id);
    const inp = $("#r-" + id);
    const r = readout(d, v);
    const ro = $("#ro-" + id);
    ro.textContent = r.t;
    ro.style.color = r.c === "left" ? "var(--left)" : r.c === "right" ? "var(--right)" : "";
    inp.setAttribute("aria-valuetext", r.t);
    const thumb = v < 50 - 4 ? "var(--left)" : v > 50 + 4 ? "var(--right)" : "var(--blue)";
    inp.style.setProperty("--thumb", thumb);
    const pullL = Math.round(25 + Math.max(0, (50 - v) / 50) * 75);
    const pullR = Math.round(25 + Math.max(0, (v - 50) / 50) * 75);
    $(".pole.left .pole-text", card).style.setProperty("--pull", pullL + "%");
    $(".pole.right .pole-text", card).style.setProperty("--pull", pullR + "%");
    card.classList.toggle("touched", state.touched.includes(id));
  }

  function toggleInfo(id, side) {
    const pop = $("#pop-" + id);
    const isOpen = !pop.hidden && pop.dataset.side === side;
    $$(".info-pop").forEach((p) => { if (p.id !== "pop-" + id) closeInfo(p.id.slice(4)); });
    if (isOpen) return closeInfo(id, true);
    const d = DIMS.find((x) => x.id === id);
    pop.className = "info-pop " + side;
    pop.dataset.side = side;
    pop.innerHTML = `<strong>${esc(d[side].label)}</strong><p>${esc(d[side].info)}</p>
      <button class="info-close" type="button" data-dim="${id}" aria-label="Luk forklaring">×</button>`;
    pop.hidden = false;
    $$(`#card-${id} .info-btn`).forEach((b) => b.setAttribute("aria-expanded", String(b.dataset.side === side)));
  }
  function closeInfo(id, refocus) {
    const pop = $("#pop-" + id);
    if (!pop || pop.hidden) return;
    const side = pop.dataset.side;
    pop.hidden = true;
    $$(`#card-${id} .info-btn`).forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (refocus) { const b = $(`#card-${id} .info-btn[data-side="${side}"]`); b && b.focus(); }
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = $$(".info-pop").find((p) => !p.hidden);
    if (open) closeInfo(open.id.slice(4), true);
  });

  function updateLive() {
    drawRadar($("#live-radar"), state.values);
    const mini = $("#mini-radar");
    if (mini) drawRadar(mini, state.values, { labels: false });
    $("#live-tags").innerHTML = tagsHTML(state.values);
    const mt = $("#mini-tags"); if (mt) mt.innerHTML = tagsHTML(state.values, 3);
    const n = state.touched.length;
    $("#touched-count").textContent = n;
    $("#progress-fill").style.width = (n / DIMS.length) * 100 + "%";
    const hint = $("#untouched-hint");
    const left = DIMS.length - n;
    hint.hidden = left === 0;
    hint.textContent = left ? `${left} ${left === 1 ? "slider står" : "sliders står"} stadig i midten – det tæller som "begge dele".` : "";
  }

  function resetSliders() {
    state.values = fresh().values;
    state.touched = [];
    DIMS.forEach((d) => { $("#r-" + d.id).value = 50; paintSlider(d.id); });
    updateLive(); save();
    toast("Alle sliders er sat tilbage til midten");
  }

  function seeMatch() {
    const left = DIMS.length - state.touched.length;
    if (left > 0) toast(`${left} ${left === 1 ? "slider" : "sliders"} i midten tæller som "begge dele"`);
    go("results");
  }

  /* =====================================================================
     PERSONLIG FORKLARING (regelbaseret)
     ===================================================================== */
  function explanation(values, results) {
    const sorted = [...results].sort((a, b) => b.score - a.score);
    const top = sorted[0], second = sorted[1];
    const prefs = DIMS.map((d) => ({ d, l: lean(values[d.id]) }));
    const strong = prefs.filter((p) => p.l.side !== "mid").sort((a, b) => b.l.strength - a.l.strength);
    const mids = prefs.filter((p) => p.l.side === "mid");
    const hl = (p) => `<span class="hl-${p.l.side}">${esc(p.d[p.l.side].phrase)}</span>`;
    const typeHL = (r) => `<span class="hl-type">${esc(inText(r.type))}</span>`;
    const out = [];

    // 1. Hvad foretrækker eleven?
    if (!strong.length) {
      out.push(`Du har placeret alle markører tæt på midten. Det kan betyde, at du er åben over for mange måder at arbejde på – eller at du ikke har gjort dig helt klare tanker endnu. Begge dele er helt i orden.`);
    } else {
      const firstThree = strong.slice(0, 3);
      out.push(`Du foretrækker ${joinDa(firstThree.map(hl))}.` +
        (strong.length > 3 ? ` Du hælder også til ${joinDa(strong.slice(3, 5).map(hl))}.` : ""));
    }

    // 2. Hvilken retning peger det?
    const tie = second && top.score - second.score <= 3;
    if (tie) {
      out.push(`Din profil peger næsten lige meget i retning af ${typeHL(top)} (${top.score} %) og ${typeHL(second)} (${second.score} %). Der er altså ikke ét klart svar – og det er helt normalt.`);
    } else {
      const support = top.details
        .filter((x) => x.sim >= 0.999 && lean(x.v).side !== "mid")
        .sort((a, b) => lean(b.v).strength - lean(a.v).strength)
        .slice(0, 3)
        .map((x) => esc(x.dim[lean(x.v).side].phrase));
      out.push(`Derfor peger din profil i retning af ${typeHL(top)}` +
        (support.length ? ` – især fordi ${joinDa(support)} ofte er en del af hverdagen dér.` : `.`));
    }

    // 3. Ønsker der trækker i en anden retning
    const conflicts = top.details
      .filter((x) => x.sim < 0.6 && lean(x.v).side !== "mid")
      .map((x) => {
        const bestOther = results.filter((r) => r !== top)
          .map((r) => ({ r, sim: r.details.find((y) => y.dim.id === x.dim.id).sim }))
          .sort((a, b) => b.sim - a.sim)[0];
        return { x, other: bestOther.r };
      });
    if (conflicts.length) {
      const byType = {};
      conflicts.forEach((c) => { (byType[c.other.type.id] = byType[c.other.type.id] || { r: c.other, items: [] }).items.push(c.x); });
      Object.values(byType).forEach(({ r, items }) => {
        out.push(`<span class="sub">Læg mærke til: Dit ønske om ${joinDa(items.map((x) => esc(x.dim[lean(x.v).side].phrase)))} passer ofte bedre med ${esc(inText(r.type))}. Det er værd at spørge ind til, når du taler med en mester.</span>`);
      });
    }

    // 4. Nuancering – de andre muligheder
    if (!tie && second) {
      const fav = strong[0];
      out.push(`<span class="sub">Du kan dog også trives i ${esc(inText(second.type))} (${second.score} %)` +
        (fav ? `, hvis virksomheden giver plads til ${esc(fav.d[fav.l.side].phrase)}.` : `, hvis den tilbyder de arbejdsformer, du foretrækker.`) +
        ` Virksomheder er forskellige – også inden for samme størrelse.</span>`);
    }

    // 5. Midterplaceringer
    if (strong.length && mids.length) {
      out.push(`<span class="sub">På ${mids.length} ${mids.length === 1 ? "område" : "områder"} (${joinDa(mids.map((m) => esc(m.d.title.toLowerCase())))}) har du placeret dig i midten. Her er du åben for begge dele.</span>`);
    }

    out.push(`<span class="sub">Brug resultatet som et udgangspunkt for at stille de rigtige spørgsmål – ikke som et facit.</span>`);
    return out.map((p) => `<p>${p}</p>`).join("");
  }

  /* =====================================================================
     RESULTATSIDE
     ===================================================================== */
  function renderResults() {
    const results = computeMatch(state.values);
    const maxScore = Math.max(...results.map((r) => r.score));
    const C = 2 * Math.PI * 42;

    // Print-meta
    const date = new Date().toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" });
    $("#print-meta").textContent = (state.name ? `Profil for ${state.name} · ` : "") + `NEXT Uddannelse København · GF2 Tømrer · ${date}`;

    // Match-kort
    $("#match-grid").innerHTML = results.map((r, i) => {
      const t = r.type, best = r.score === maxScore;
      return `
      <article class="match-card${best ? " best" : ""}" style="--c:${t.color}; animation-delay:${i * 120}ms" aria-label="${esc(t.shortName)}: ${r.score} procent, ${levelLabel(r.score)}">
        ${best ? `<span class="best-badge">★ ${results.filter((x) => x.score === maxScore).length > 1 ? "DELT " : ""}HØJESTE MATCH</span>` : ""}
        <div class="mc-top">
          <div class="ring" aria-hidden="true">
            <svg viewBox="0 0 100 100"><circle class="ring-bg" cx="50" cy="50" r="42"/>
              <circle class="ring-fg" cx="50" cy="50" r="42" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}" data-target="${(C * (1 - r.score / 100)).toFixed(2)}"/></svg>
            <div class="ring-val"><div><span class="count" data-to="${r.score}">0</span>%<small>VEJLEDENDE</small></div></div>
          </div>
          <div>
            <div class="mc-icon">${icon(t.icon)}</div>
            <h4 class="mc-name">${esc(t.shortName)}</h4>
            <div class="mc-level">${levelLabel(r.score)}</div>
          </div>
        </div>
        <p class="mc-tagline">${esc(t.tagline)}</p>
        <ul class="mc-traits">${t.traits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="mc-note">Typiske træk – ikke en regel for alle virksomheder af denne type.</p>
        <div class="mc-ask">
          <h4>Spørg mester</h4>
          <ul>${t.askMester.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
        </div>
      </article>`;
    }).join("");

    // Animation af ringe og tal
    requestAnimationFrame(() => setTimeout(() => {
      $$(".ring-fg").forEach((c) => { c.style.strokeDashoffset = c.dataset.target; });
      $$(".count").forEach((el) => {
        const to = +el.dataset.to, t0 = performance.now(), dur = 1100;
        const step = (now) => {
          const k = Math.min(1, (now - t0) / dur);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, 120));

    // Forklaring
    $("#explanation").innerHTML = explanation(state.values, results);

    // Profil
    drawRadar($("#result-radar"), state.values);
    $("#pref-bars").innerHTML = DIMS.map((d) => {
      const v = state.values[d.id], l = lean(v);
      return `<div class="pref-row">
        <div class="pref-row-title">${esc(d.title)}</div>
        <div class="pref-row-main">
          <span class="pl${l.side === "left" ? " on" : ""}">${esc(d.left.short)}</span>
          <div class="mini-track" role="img" aria-label="${esc(d.title)}: ${esc(readout(d, v).t)}"><i style="left:${v}%"></i></div>
          <span class="pr${l.side === "right" ? " on" : ""}">${esc(d.right.short)}</span>
        </div>
      </div>`;
    }).join("");

    // Refleksion
    $("#reflection").innerHTML = CFG.reflection.map((q, i) => `
      <div class="refl-card">
        <label for="refl-${i}"><span>${i + 1}</span>${esc(q)}</label>
        <textarea id="refl-${i}" data-i="${i}" placeholder="Skriv dine tanker her …">${esc(state.reflections[i] || "")}</textarea>
      </div>`).join("") +
      `<p class="refl-hint no-print" style="grid-column:1/-1">Dine svar gemmes kun på denne enhed og kommer med, når du udskriver eller gemmer som PDF.</p>`;
    $$("#reflection textarea").forEach((ta) => ta.addEventListener("input", () => { state.reflections[+ta.dataset.i] = ta.value; scheduleSave(); }));

    // Beregningstabel
    const pct = (x) => Math.round(x * 100) + " %";
    $("#calc-table").innerHTML = `<table class="calc-table">
      <thead><tr><th>Skala</th><th>Din værdi</th>${results.map((r) => `<th>${esc(r.type.shortName)}<br><span style="font-weight:500;text-transform:none;letter-spacing:0">interval → overensstemmelse (vægt)</span></th>`).join("")}</tr></thead>
      <tbody>${DIMS.map((d, i) => `<tr><td>${esc(d.title)}</td><td class="num">${state.values[d.id]}</td>${results.map((r) => {
        const x = r.details[i];
        return `<td class="num ${x.sim >= 0.999 ? "in" : "out"}">${x.range[0]}–${x.range[1]} → ${pct(x.sim)} (×${x.w})</td>`;
      }).join("")}</tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="2">Vejledende match</td>${results.map((r) => `<td class="num">${r.score} %</td>`).join("")}</tr></tfoot>
    </table>
    <p class="muted" style="font-size:13px">Skala: 0 = venstre pol, 100 = højre pol. Overensstemmelsen falder til 0 %, når du er ${CFG.scoring.falloff} point uden for intervallet.</p>`;
  }

  /* ---------- Knapper ---------- */
  $("#btn-see-match").addEventListener("click", seeMatch);
  $("#btn-reset-sliders").addEventListener("click", resetSliders);
  $("#btn-print").addEventListener("click", () => {
    const how = $("#how"); const wasOpen = how.open; how.open = true;
    // Sørg for at ringene står på slutværdi i udskriften
    $$(".ring-fg").forEach((c) => { c.style.strokeDashoffset = c.dataset.target; });
    $$(".count").forEach((el) => { el.textContent = el.dataset.to; });
    setTimeout(() => { window.print(); how.open = wasOpen; }, 50);
  });
  $("#btn-restart").addEventListener("click", () => {
    state = fresh(); save();
    $("#student-name").value = "";
    DIMS.forEach((d) => { $("#r-" + d.id).value = 50; paintSlider(d.id); });
    updateLive();
    go("intro");
    toast("Profilen er nulstillet – du kan starte forfra");
  });
  const nameInput = $("#student-name");
  nameInput.value = state.name || "";
  nameInput.addEventListener("input", () => { state.name = nameInput.value.trim(); scheduleSave(); });

  /* ---------- Forside-animation ---------- */
  function introDemo() {
    $("#intro-avatar").innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="url(#ig)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
      <defs><linearGradient id="ig" x1="0" x2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#fb923c"/></linearGradient></defs>${ICONS.helmet}</svg>`;
    const demo = DIMS.slice(0, 5);
    $("#intro-bars").innerHTML = demo.map((d) => `<div class="mini-bar">
      <div class="mini-bar-labels"><span>${esc(d.left.short)}</span><span>${esc(d.right.short)}</span></div>
      <div class="mini-track"><i style="left:50%"></i></div></div>`).join("");
    const knobs = $$("#intro-bars i");
    const shuffle = () => knobs.forEach((k) => { k.style.left = (10 + Math.random() * 80).toFixed(0) + "%"; });
    setTimeout(shuffle, 400);
    setInterval(() => { if (!$("#intro").hidden) shuffle(); }, 2600);
  }

  /* ---------- Start ---------- */
  buildSliders();
  introDemo();
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const startScreen = (location.hash || "").replace(/^#\/?/, "");
  const initial = SCREENS.includes(startScreen) ? startScreen : "intro";
  history.replaceState({ screen: initial }, "", "#/" + initial);
  go(initial, false);
})();
