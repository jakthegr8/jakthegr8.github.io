(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const fmtDate = d => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- sideways scrollers ---------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const roles = $("[data-roles-row]");
  roles.scrollLeft = roles.scrollWidth; // open on the newest role
  document.querySelectorAll("[data-roles]").forEach(b => {
    b.hidden = false;
    b.addEventListener("click", () => roles.scrollBy({ left: b.dataset.roles * 304, behavior: calm ? "auto" : "smooth" })); // 304: a card and its gap
  });
  const map = $("[data-map]");
  map.scrollLeft = map.scrollWidth * 0.58 - map.clientWidth / 2; // on a phone, open on India, where the route is
  // a "swipe" hint sits before each scroller and shows only while its content is cut
  const hints = () => document.querySelectorAll("[data-swipe]").forEach(s => { s.previousElementSibling.hidden = s.scrollWidth <= s.clientWidth + 1; });
  hints();
  addEventListener("resize", hints);

  /* ---------- plugin films: a play button in place of the control bar, until the film starts ---------- */
  document.querySelectorAll("video[controls]").forEach(v => {
    const b = document.createElement("button"), t = document.createElement("span");
    b.type = "button";
    b.className = "play";
    b.setAttribute("aria-label", "Play: " + v.getAttribute("aria-label"));
    t.textContent = `▶ Play · ${v.dataset.len} s`;
    b.append(t);
    b.addEventListener("click", () => { b.remove(); v.controls = true; v.play(); v.focus(); });
    v.controls = false; // without this script the browser's own controls stay
    v.after(b);
  });

  /* ---------- floating buttons: on small screens they wait for the first scroll ---------- */
  const fabs = $(".fabs"), showFabs = () => fabs.classList.toggle("on", scrollY > 300);
  showFabs();
  addEventListener("scroll", showFabs, { passive: true });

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
      if (t < utc(from)) { html += "<i class=\"out\" title=\"Before tracking began\"></i>"; continue; }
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
      const katas = data.posts.filter(p => p.source !== "Medium").length;
      if (katas) $("[data-kata-count]").textContent = katas;
      if (data.contributions) {
        const d = data.contributions.days;
        renderHeat("github", d, d[0][0], d[d.length - 1][0], data.contributions.total, "contributions");
      }
    })
    .catch(() => {}); // the page reads without the map

  fetch("data/claude-activity.json", { cache: "no-cache" })
    .then(r => r.json())
    .then(c => {
      renderHeat("claude", c.days, c.since, c.until, c.total, "prompts", c.active, 1);
      $("[data-heat-since]").textContent = fmtDate(c.since);
    })
    .catch(() => {});
})();
