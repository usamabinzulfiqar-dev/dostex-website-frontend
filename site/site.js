// The opening film, the monitors, the project timeline and the drive bays.
(() => {
  const $ = (id) => document.getElementById(id), all = (q, from = document) => [...from.querySelectorAll(q)];
  const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), text == null ? {} : { textContent: text }, props);

  /* ---- Monitors: a small one changes the big one, and the big one opens larger ---- */
  const viewer = $("viewer");
  $("vclose").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  for (const box of all(".screens")) {
    const big = box.querySelector(".bigc"), glass = big.firstElementChild, img = glass.firstElementChild, [name, note] = box.querySelector(".cap").children, small = all(".sm button", box);
    for (const b of small) b.addEventListener("click", () => {
      for (const o of small) o.setAttribute("aria-pressed", o === b);
      const title = b.querySelector(".nm").textContent;
      img.src = b.dataset.src;
      img.alt = `${title}. ${b.dataset.note}`;
      name.textContent = title + ".";
      note.textContent = b.dataset.note;
      glass.classList.remove("in");
      void glass.offsetWidth; // so that the switch-on starts again
      glass.classList.add("in");
    });
    big.addEventListener("click", () => {
      Object.assign($("vimg"), { src: img.src, alt: img.alt, width: img.getAttribute("width"), height: img.getAttribute("height") });
      $("vcap").textContent = img.alt;
      viewer.showModal();
    });
  }

  // A project with many parts shows six of them first. Without this script all of them are there.
  for (const b of all(".all")) {
    const box = b.closest("section"), parts = all(".parts > div", box);
    if (parts.length <= 6) continue;
    box.classList.add("folded");
    b.hidden = false;
    b.addEventListener("click", () => {
      box.classList.remove("folded");
      b.hidden = true;
      parts[6].tabIndex = -1;
      parts[6].focus({ preventScroll: true });
    });
  }

  /* ---- Timeline ---- */
  const TRACKS = [["Questions", "#e9b949"], ["Screens", "#ff8436"], ["Building", "#7fe5cc"], ["Your data", "#4fae9b"], ["Testing", "#f1e8d3"], ["Live", "#d4532a"]];
  // For each kind of project: how many stages, and the stages in which each track is busy.
  const KINDS = {
    Website: [6, [[[1, 1]], [[2, 3]], [[3, 5]], [[4, 4]], [[4, 5]], [[6, 6]]]],
    "Phone app": [8, [[[1, 2]], [[2, 4]], [[4, 7]], [[6, 6]], [[5, 7]], [[8, 8]]]],
    "Business system": [10, [[[1, 2]], [[2, 4]], [[4, 9]], [[3, 3], [8, 9]], [[5, 9]], [[7, 7], [10, 10]]]],
  };
  const SAY = {
    Questions: "We ask who will use it, what they do now and where it goes wrong. You get a written list of what we will build, with the price.",
    Screens: "We draw the screens and go through them with you. This is the cheap time to change your mind.",
    Building: "The screens become software. You try each part as it is ready and tell us what is wrong with it.",
    "Your data": "Your items, prices and customers move over from the register, the Excel sheet or the old program.",
    Testing: "We test each part as it is built, then your own people try it with real work.",
    Live: "It goes live. For a business system, one counter or one branch goes first, and the rest follow.",
  };
  let kind = "Business system";
  const range = $("wk"), at = (spans, n) => spans.some(([a, b]) => n >= a && n <= b);
  const place = (e, vars) => { for (const [k, v] of Object.entries(vars)) e.style.setProperty(k, v); return e; };
  function timeline() {
    const [n, spans] = KINDS[kind], now = Math.min(+range.value, n), x = (k) => ((k - 0.5) / n) * 100 + "%";
    range.max = n;
    range.value = now;
    $("sg").replaceChildren(...Object.keys(KINDS).map((k) => {
      const b = el("button", k, { type: "button" });
      b.setAttribute("aria-pressed", k === kind);
      return b;
    }));
    $("ru").replaceChildren(...Array.from({ length: n }, (_, i) => place(el("span", i + 1), { left: x(i + 1) })));
    const line = el("div", null, { className: "ph" });
    line.append(place(el("i"), { "--x": x(now) }));
    $("trk").replaceChildren(...TRACKS.map(([name, colour], i) => {
      const row = el("div", null, { className: "tk" }), bars = el("div");
      bars.append(...spans[i].map(([a, b]) => place(el("i", null, { className: now >= a && now <= b ? "now" : "" }), { "--c": colour, "--a": ((a - 1) / n) * 100 + "%", "--b": `calc(${((b - a + 1) / n) * 100}% - 3px)` })));
      row.append(el("span", name), bars);
      return row;
    }), line);
    const on = TRACKS.map(([t]) => t).filter((_, i) => at(spans[i], now));
    const fresh = on.find((t) => spans[TRACKS.findIndex(([q]) => q === t)].some(([a]) => a === now));
    $("nw").textContent = `Stage ${now} of ${n}`;
    $("nt").textContent = SAY[on.includes("Live") ? "Live" : fresh ?? on[0]];
    $("np").textContent = on.join(", ");
    range.setAttribute("aria-valuetext", `Stage ${now}: ${on.join(", ")}`);
  }
  range.addEventListener("input", timeline);
  $("sg").addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON") return;
    kind = e.target.textContent;
    timeline();
    $("sg").querySelector("[aria-pressed=true]").focus();
  });
  timeline();

  /* ---- Drive bays ---- */
  const bays = all(".bay");
  for (const bay of bays) bay.firstElementChild.addEventListener("click", () => {
    const open = !bay.classList.contains("op");
    for (const b of bays) {
      b.classList.toggle("op", b === bay && open);
      b.firstElementChild.setAttribute("aria-expanded", b === bay && open);
    }
  });

  /* ---- The film follows the scroll. Without motion or WebGL there is a still and a plain list of services. ---- */
  const top = $("top"), pin = $("pin"), shots = all(".sh"), idx = $("idx"), canvas = $("cv");
  const flat = () => document.documentElement.classList.add("flat");
  const load = (src) => new Promise((done, failed) => document.head.append(Object.assign(el("script"), { src, onload: done, onerror: failed })));
  async function start() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData || !document.createElement("canvas").getContext("webgl2")) return flat();
    let F;
    try {
      await load("/assets/film/three.min.js");
      await load("/assets/film/film.js?v=1");
      await Promise.race([document.fonts.load('600 20px "Chivo Mono"'), new Promise((r) => setTimeout(r, 1500))]);
      F = film(canvas);
    } catch {
      return flat();
    }
    const HEAD = 64, length = () => top.offsetHeight - pin.offsetHeight - HEAD;
    idx.replaceChildren(...["Websites", "Phone apps", "Business systems", "Hosting", "Testing"].map((n, i) => {
      const b = el("button", n, { type: "button" });
      b.addEventListener("click", () => scrollTo({ top: top.offsetTop + length() * (F.HOLD[i] + 0.012), behavior: "smooth" }));
      return b;
    }));
    let p = -1;
    const t0 = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      const r = top.getBoundingClientRect();
      if (r.bottom < HEAD || document.hidden) return;
      const goal = Math.min(1, Math.max(0, (HEAD - r.top) / length()));
      p = p < 0 || Math.abs(goal - p) > 0.3 ? goal : p + (goal - p) * 0.16;
      F.draw(p, (now - t0) / 1000);
      // Which words are on the screen: 0 the desk, 1 to 5 the services, 6 the view from above.
      let k = -1;
      if (p < 0.1) k = 0;
      else if (p > 0.95) k = 6;
      else if (p >= F.HOLD[0] - 0.03 && p < F.RISE + 0.02) {
        k = 0;
        while (k < 4 && p > F.HOLD[k + 1] - 0.045) k++;
        k = k === 0 || p > F.HOLD[k] - 0.04 ? k + 1 : -1;
      }
      shots.forEach((s, i) => s.classList.toggle("on", i === k));
      idx.classList.toggle("on", p > F.CUT + 0.02 && p < F.RISE + 0.02);
      [...idx.children].forEach((b, i) => (i === k - 1 ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
      pin.classList.toggle("ct2", p > F.CUT);
      pin.style.setProperty("--sc", k < 0 ? 0.25 : 1);
    };
    requestAnimationFrame(tick);
  }
  start();
})();
