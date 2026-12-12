(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- toast ---------- */
  const toastEl = $(".toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }

  /* ---------- copy email ---------- */
  $$("[data-copy]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const label = $("[data-copy-label]", btn);
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        toast("Email copied");
        if (label) { label.textContent = "Copied"; setTimeout(() => (label.textContent = "Copy"), 1800); }
      } catch (e) {
        location.href = "mailto:" + btn.dataset.copy;
      }
    });
  });

  /* ---------- masthead: mark the section in view ---------- */
  const navLinks = $$(".masthead__nav a");
  const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- masthead: its height, for the css that stops in-page links below it while it is sticky ---------- */
  const masthead = $(".masthead");
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => document.documentElement.style.setProperty("--masthead-h", masthead.offsetHeight + "px")).observe(masthead);
  }

  /* ---------- data: projects and writing from data/feed.json ---------- */
  // The HTML ships with a static copy of these lists; the feed, refreshed daily by
  // .github/workflows/feeds.yml, replaces them when it loads.
  const HIGHLIGHTS = {
    infracity: "A social-good application in Rails — winner of a national-level hackathon.",
    "konva-ext": "Konva.js canvas editing, extended with interactive resize.",
    GameOfLife: "Conway's Game of Life in Ruby, built for the fun of it.",
  };
  const year = d => new Date(d).getFullYear();
  const fmtDate = d => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  function renderProjects(projects) {
    if (!projects.length) return;
    // Items marked data-pinned in the HTML (repos outside jakthegr8, so not in the feed) stay on top.
    const pinned = $$("[data-projects] [data-pinned]").map(a => a.outerHTML).join("");
    $("[data-projects]").innerHTML = pinned + projects.map(p => `
      <a class="item" href="${esc(p.url)}" target="_blank" rel="noopener">
        <span class="item__top"><span class="item__name">${esc(p.name)} ↗</span><span class="item__meta">${esc(p.language)} · ${year(p.created)}</span></span>
        <span class="item__text">${esc(p.description)}</span>
      </a>`).join("");
  }


  /* ---------- activity heatmaps: one column per week, Sunday on top; days before `from` stay blank ---------- */
  const DAY = 864e5;
  const utc = iso => Date.parse(iso + "T00:00:00Z");
  function renderHeat(key, days, from, to, total, unit, active, grace = 0) {
    const fig = $(`[data-heat="${key}"]`);
    const counts = new Map(days);
    // A streak day is any active day; for GitHub that is any day with a contribution.
    const isActive = new Set(active || days.filter(d => d[1]).map(d => d[0]));
    const sorted = days.map(d => d[1]).filter(Boolean).sort((a, b) => a - b);
    if (!fig || !sorted.length) return;
    // Levels 1–4 split the active days into quarters, so a few huge days don't wash out the rest.
    const cut = [0.25, 0.5, 0.75].map(q => sorted[Math.floor(q * (sorted.length - 1))]);
    const level = n => (n ? 1 + cut.filter(c => n > c).length : 0);
    // Both maps share one axis: the 53 weeks ending at `to`, so the same week sits in the same column.
    const end = utc(to);
    const start = end - 364 * DAY - new Date(end - 364 * DAY).getUTCDay() * DAY;
    let html = "";
    for (let t = start; t <= end; t += DAY) {
      const iso = new Date(t).toISOString().slice(0, 10);
      if (t < utc(from)) { html += "<i class=\"out\"></i>"; continue; }
      const n = counts.get(iso) || 0;
      html += n || !isActive.has(iso)
        ? `<i class="l${level(n)}" title="${n} ${unit} on ${fmtDate(iso)}"></i>`
        : `<i class="l1" title="Agent work, no ${unit}, on ${fmtDate(iso)}"></i>`;
    }
    const cells = $("[data-heat-cells]", fig);
    cells.innerHTML = html;
    cells.style.setProperty("--weeks", Math.ceil((end - start + DAY) / (7 * DAY)));
    cells.setAttribute("aria-label", `${total.toLocaleString("en-US")} ${unit}, ${fmtDate(from)} to ${fmtDate(to)}`);
    $("[data-heat-total]", fig).textContent = total.toLocaleString("en-US");
    // Today with nothing yet doesn't break the current streak. With `grace` 1 (the Claude map, matching
    // ~/.claude/streak-recompute.py), a single missed day is skipped: it doesn't add, and doesn't break.
    const on = t => isActive.has(new Date(t).toISOString().slice(0, 10));
    let run = 0, longest = 0, missed = 0;
    for (let t = utc(from); t <= end; t += DAY) {
      if (on(t)) { run++; missed = 0; } else if (++missed > grace) run = 0;
      longest = Math.max(longest, run);
    }
    let current = 0;
    missed = 0;
    for (let t = on(end) ? end : end - DAY; t >= utc(from); t -= DAY) {
      if (on(t)) { current++; missed = 0; } else if (++missed > grace) break;
    }
    const nDays = n => `<b>${n}</b> day${n === 1 ? "" : "s"}`; // n is a number, safe as HTML
    $("[data-heat-streak]", fig).innerHTML = `Longest streak ${nDays(longest)} · current ${nDays(current)}`;
    fig.hidden = false;
    $("[data-activity]").hidden = false;
  }

  fetch("data/feed.json", { cache: "no-cache" }) // revalidate: Pages lets browsers reuse JSON for 10 min
    .then(r => r.json())
    .then(data => {
      const names = Object.keys(HIGHLIGHTS);
      const projects = data.repos
        .filter(r => names.includes(r.name))
        .map(r => ({ ...r, description: HIGHLIGHTS[r.name] }))
        .sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
      const katas = data.posts.filter(p => p.source !== "Medium").length;
      if (katas) $("[data-kata-count]").textContent = katas;
      renderProjects(projects);
      if (data.contributions) {
        const d = data.contributions.days;
        renderHeat("github", d, d[0][0], d[d.length - 1][0], data.contributions.total, "contributions");
      }
    })
    .catch(() => {}); // the static lists in the HTML stay

  fetch("data/claude-activity.json", { cache: "no-cache" })
    .then(r => r.json())
    .then(c => {
      renderHeat("claude", c.days, c.since, c.until, c.total, "prompts", c.active, 1);
      $("[data-heat-since]").textContent = fmtDate(c.since);
    })
    .catch(() => {});

  /* ---------- isometric stages: the Xiya walkthrough and the RepoLens layers ---------- */
  // Each stage ships as plain HTML: its steps and a caption. This draws the scene and plays the steps.
  // Scenes are isometric: x runs down-right, y down-left, z up. Solids are listed back to front.
  const COS = Math.cos(Math.PI / 6), n1 = n => n.toFixed(1);
  const iso = (x, y, z = 0) => [(x - y) * COS, (x + y) / 2 - z];
  const pts = a => a.map(p => n1(p[0]) + "," + n1(p[1])).join(" ");
  // top, left, right and edge colours of a solid: white, grey, blue, black (k), light blue, platform
  const FACES = {
    w: ["#f6f6f2", "#cbcbc4", "#a8a8a1", "#0d0d0c"], g: ["#4c4c5c", "#343441", "#272731", "#0b0b10"],
    b: ["#7d8fff", "#1f3bff", "#1429c4", "#0a1470"], k: ["#1a1a22", "#101016", "#09090d", "#000"],
    l: ["#b9c2ff", "#8796ff", "#6777f2", "#1429c4"], p: ["#1e1e2b", "#14141c", "#0d0d13", "#3a48c4"],
  };
  const ACC = "#6f82ff", BLUE = "#1f3bff", INK = "#0d0d0c", PAPER = "#f6f6f2";
  const quad = (a, fill, edge) => `<polygon class="iso-f" points="${pts(a)}" fill="${fill}" stroke="${edge}"/>`;
  function box(x, y, z, w, d, h, c = "w") {
    const [t, l, r, e] = FACES[c], X = x + w, Y = y + d, Z = z + h;
    return quad([iso(x, Y, z), iso(X, Y, z), iso(X, Y, Z), iso(x, Y, Z)], l, e)
      + quad([iso(X, Y, z), iso(X, y, z), iso(X, y, Z), iso(X, Y, Z)], r, e)
      + quad([iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)], t, e);
  }
  // Flat art drawn in plain x/y units, laid on a solid's left face (onFace) or its top (onTop); `at` only moves it.
  const place = (m, x, y, z, s) => { const p = iso(x, y, z); return `<g transform="matrix(${m},${n1(p[0])},${n1(p[1])})">${s}</g>`; };
  const onFace = (x, y, z, s) => place(`${COS},.5,0,1`, x, y, z, s);
  const onTop = (x, y, z, s) => place(`${COS},.5,${-COS},.5`, x, y, z, s);
  const at = (x, y, z, s) => place("1,0,0,1", x, y, z, s);
  const check = (x, y, c) => `<path transform="translate(${x} ${y}) rotate(-45)" d="M-14 0l10 11 20-24" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const spark = '<circle class="iso-glow" r="10"/><circle r="6" fill="#fff"/>';
  const person = (x, y, z) => at(x, y, z, `<g stroke="${INK}" stroke-width="1.2"><path d="M-13 0V-26a13 13 0 0 1 26 0V0a13 6.5 0 0 1-26 0Z" fill="#cbcbc4"/><circle cy="-51" r="11" fill="${PAPER}"/></g>`);

  // Shows one of `count` states, and moves to the next every `ms` while the stage is on screen and its
  // button has not paused it. With reduced motion it rests on `restAt` until the visitor presses Play.
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function playStage(root, count, ms, restAt, show) {
    const btn = $(".stage__toggle", root);
    let i = still ? restAt : 0, wanted = !still, seen = !("IntersectionObserver" in window), timer;
    const go = k => show(i = (k + count) % count);
    const arm = () => {
      clearInterval(timer);
      root.classList.toggle("is-playing", wanted && seen);
      btn.textContent = wanted ? "Pause" : "Play";
      if (wanted && seen) timer = setInterval(() => go(i + 1), ms);
    };
    btn.hidden = false;
    btn.addEventListener("click", () => { wanted = !wanted; arm(); });
    if (!seen) new IntersectionObserver(([en]) => { seen = en.isIntersecting; arm(); }, { threshold: 0.2 }).observe(root);
    root.style.setProperty("--ms", ms + "ms");
    root.classList.add("is-live");
    go(i);
    arm();
    return k => { go(k); arm(); };
  }

  const xiya = $('[data-stage="xiya"]');
  if (xiya) {
    const pad = box(-64, -64, 0, 128, 128, 12, "p") + onTop(-64, -64, 12, '<rect class="iso-inset" x="9" y="9" width="110" height="110"/>');
    const scenes = [
      // a candidate on a laptop, with a speech bubble
      box(-38, -12, 12, 76, 7, 60, "k")
        + onFace(-38, -5, 72, `<rect x="5" y="5" width="66" height="50" fill="#dfe3ff"/><circle cx="38" cy="24" r="9" fill="${BLUE}"/><path d="M20 55a18 18 0 0 1 36 0Z" fill="${BLUE}"/>`)
        + box(-38, 4, 12, 76, 40, 5, "g")
        + at(34, -12, 104, `<g class="iso-bob"><path d="M-24 -30h48a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6h-34l-9 9v-9h-5a6 6 0 0 1-6-6v-16a6 6 0 0 1 6-6Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.2"/>`
          + [0, 1, 2].map(i => `<circle class="iso-dot" cx="${-13 + i * 13}" cy="-16" r="3.4" fill="${BLUE}" style="animation-delay:${i * 0.2}s"/>`).join("") + "</g>"),
      // a gate with a scan line and a passed badge
      box(-46, -8, 12, 14, 16, 70, "g")
        + onFace(-32, 0, 82, `<rect width="64" height="70" fill="${ACC}" opacity=".14"/><rect class="iso-scan" y="4" width="64" height="4" fill="${ACC}"/>`)
        + box(32, -8, 12, 14, 16, 70, "g") + box(-46, -8, 82, 92, 16, 12, "w")
        + onFace(-13, 12, 60, `<rect width="30" height="30" fill="${BLUE}" stroke="#0a1470"/><path d="M7 15l6 7 11-14" stroke="#fff" stroke-width="4" fill="none"/>`),
      // Xiya: a core with voice rings and an orb above it
      box(-44, -44, 12, 88, 88, 20, "b") + box(-24, -24, 32, 48, 48, 8, "l")
        + at(0, 0, 40, [0, 0.8, 1.6].map(d => `<ellipse class="iso-ring" rx="46" ry="26.6" style="animation-delay:${d}s"/>`).join(""))
        + at(0, 0, 88, '<g class="iso-bob"><circle class="iso-glow" r="32"/><circle r="19" fill="url(#iso-orb)"/></g>'),
      // score bars and a rubric sheet
      box(-46, -34, 12, 22, 22, 30, "w") + box(-14, -34, 12, 22, 22, 52, "w") + box(18, -34, 12, 22, 22, 80, "b") + box(-46, 6, 12, 88, 42, 4, "w")
        + onTop(-46, 6, 16, [52, 40, 58].map((w, i) => `<path d="M8 ${9 + i * 12}h${w}" stroke="${INK}" stroke-width="3"/><rect x="72" y="${5 + i * 12}" width="8" height="8" fill="${BLUE}"/>`).join("")),
      // two people at a desk, and the decision
      person(-26, -30, 12) + person(26, -30, 12) + box(-40, -6, 12, 80, 42, 20, "w") + onTop(0, 15, 32, check(0, 0, BLUE)),
    ];
    // five platforms on a zigzag whose legs run along the isometric axes
    const cx = [130, 365, 600, 835, 1070], cy = cx.map((_, i) => 178 + (i % 2) * 235 * Math.tan(Math.PI / 6));
    const road = cx.map((x, i) => x + "," + n1(cy[i])).join(" ");
    let grid = "";
    for (let i = -15; i <= 15; i++) grid += `<path d="M${pts([iso(i * 68, -950), iso(i * 68, 950)])}M${pts([iso(-950, i * 68), iso(950, i * 68)])}"/>`;
    $("[data-stage-art]", xiya).innerHTML = `<svg viewBox="0 0 1200 450" role="img" aria-label="Five linked platforms: a candidate joins on a laptop, a gate runs integrity checks, Xiya interviews by voice, a rubric is scored, and two people decide.">
      <defs><radialGradient id="iso-fade-g"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="iso-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="450"><rect width="1200" height="450" fill="url(#iso-fade-g)"/></mask>
      <radialGradient id="iso-orb" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#aab6ff"/><stop offset="1" stop-color="${BLUE}"/></radialGradient></defs>
      <g mask="url(#iso-fade)"><g transform="translate(600,246)" fill="none" stroke="rgba(130,150,255,.2)">${grid}</g></g>
      <polyline class="iso-road" points="${road}" stroke="#14141d" stroke-width="28"/>
      <polyline class="iso-road iso-blur" points="${road}" stroke="#2f4bff" stroke-width="7" opacity=".55"/>
      <polyline class="iso-road iso-flow" points="${road}" stroke="${ACC}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 12"/>
      <g class="iso-run">${spark}</g>
      ${[0, 2, 4, 1, 3].map(i => `<g class="iso-pf" data-i="${i}" transform="translate(${cx[i]},${n1(cy[i])})"><polygon class="iso-sh" transform="translate(0,26)" points="${pts([iso(-72, -72), iso(72, -72), iso(72, 72), iso(-72, 72)])}"/><g class="iso-st">${pad}${scenes[i]}</g></g>`).join("")}</svg>`;
    const tabs = $$(".stage__tab", xiya), cap = $(".stage__cap", xiya), run = $(".iso-run", xiya);
    const platforms = tabs.map((_, i) => $(`.iso-pf[data-i="${i}"]`, xiya));
    cap.innerHTML = "<b></b> <span></span>";
    const pick = playStage(xiya, tabs.length, 3200, 2, i => {
      tabs.forEach((t, k) => { t.setAttribute("aria-pressed", k === i); platforms[k].classList.toggle("is-on", k === i); });
      // the spark runs under the platforms, so it is out of sight once it arrives
      run.style.transform = `translate(${cx[i]}px,${n1(cy[i])}px)`;
      xiya.style.setProperty("--fx", cx[i] / 1200);
      cap.firstChild.textContent = $(".stage__t", tabs[i]).textContent;
      cap.lastChild.textContent = tabs[i].dataset.text;
    });
    tabs.forEach((t, i) => [t, platforms[i]].forEach(el => el.addEventListener("click", () => pick(i))));
  }

  const lens = $('[data-stage="repolens"]');
  if (lens) {
    // The page lists the answer first, as the stack shows it; the drawing and the play order start at the index.
    const rows = $$(".stage__row", lens).reverse();
    const W = 210, GAP = 96, TX = "#f2f2ef", NAVY = "#1429c4";
    const line = (x, y, w, c, k = 6) => `<path d="M${x} ${y}h${w}" stroke="${c}" stroke-width="${k}"/>`;
    let tiles = "";
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const hit = (i === 2 && j === 1) || (i === 1 && j === 3);
      tiles += box(-93 + i * 48, -93 + j * 48, 10, 38, 38, hit ? 18 : 7, hit ? "b" : "g");
    }
    const art = [
      "", // the index: its tiles stand on the slab
      `<circle cx="84" cy="105" r="52" fill="${ACC}" fill-opacity=".3" stroke="${ACC}" stroke-width="3"/><circle cx="128" cy="105" r="52" fill="none" stroke="${TX}" stroke-width="3"/>`,
      [140, 160, 110, 150, 70].map((w, i) => line(28, 42 + i * 32, w, TX)).join(""),
      [0, 1].map(i => check(50, 52 + i * 52, NAVY) + line(84, 52 + i * 52, 96, NAVY)).join("")
        + `<g opacity=".4"><path d="M40 146l20 20M60 146l-20 20" stroke="${NAVY}" stroke-width="5"/>${line(84, 156, 96, NAVY)}</g>`,
      line(28, 46, 150, "#fff", 8) + line(28, 78, 110, "#fff", 8) + `<rect x="28" y="104" width="154" height="72" fill="${INK}"/>`
        + line(42, 126, 84, "#ffd02e") + line(42, 146, 120, "#fff") + line(42, 164, 64, "#fff"),
    ];
    const stop = i => -i * GAP - 5; // where the rail meets layer i
    $("[data-stage-art]", lens).innerHTML = `<svg viewBox="0 0 600 700" role="img" aria-label="Five stacked layers: a code index at the bottom, then two searches, the written answer, the citation check, and the cited answer on top.">
      <g transform="translate(300,522)"><path class="iso-rail" d="M-226 ${stop(0)}V${stop(4)}"/>
      ${rows.map((_, i) => `<circle cx="-226" cy="${stop(i)}" r="3.5" fill="#a3a3b0"/><path class="iso-rail" stroke-dasharray="3 5" d="M-216 ${stop(i)}h28"/>`).join("")}
      <g class="iso-lift">${spark}</g>
      ${rows.map((_, i) => `<g class="iso-ly">${box(-W / 2, -W / 2, i * GAP, W, W, 10, "pgglb"[i])}${onTop(-W / 2, -W / 2, i * GAP + 10, art[i])}${i ? "" : tiles}</g>`).join("")}</g></svg>`;
    const layers = $$(".iso-ly", lens), lift = $(".iso-lift", lens);
    const pick = playStage(lens, rows.length, 2800, 4, i => {
      rows.forEach((r, k) => { r.setAttribute("aria-pressed", k === i); layers[k].classList.toggle("is-on", k === i); });
      lift.style.transform = `translate(-226px,${stop(i)}px)`;
    });
    rows.forEach((r, i) => [r, layers[i]].forEach(el => el.addEventListener("click", () => pick(i))));
  }
})();
