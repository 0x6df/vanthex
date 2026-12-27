/* Vanthex Security – shared page behaviour (language memory, menus, forms, hero animation).
   Every page exists in English and Turkish at its own address (see _build/seo.js); Turkish pages
   define `var MSG = {...}` with the Turkish form messages before loading this file. */
(function () {
  const MSG = Object.assign({
    "f.ok": "Thank you! Your request has been received and we'll be in touch shortly.",
    "f.err": "Please enter your name, a valid email and tick the consent box.",
    "f.fail": "Your request could not be sent. Please try again shortly."
  }, window.MSG);

  /* Language links: remember the choice (English pages send a returning Turkish visitor on) and keep the section */
  document.querySelectorAll(".lang a").forEach(a => a.addEventListener("click", () => {
    try { localStorage.setItem("lang", a.dataset.lang); } catch (e) {}
    a.href = a.getAttribute("href").split("#")[0] + location.hash;
  }));

  /* Mobile menu */
  const menuBtn = document.querySelector(".menu-btn"), menu = document.getElementById("mobileMenu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => { const o = menu.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", String(o)); });
    menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));
  }
  /* Close the mega menu after picking a link */
  document.querySelectorAll(".mega a").forEach(a => a.addEventListener("click", () => document.activeElement && document.activeElement.blur()));

  /* Contact form (only on the page when site.config.js has a formEndpoint).
     "Received" is shown only after the form service has confirmed it. */
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const cf = document.getElementById("contactForm");
  if (cf) cf.addEventListener("submit", async e => {
    e.preventDefault();
    const el = cf.elements, btn = cf.querySelector("[type=submit]"), note = document.getElementById("formNote");
    const say = (key, ok) => { note.style.color = ok ? "var(--accent)" : "var(--danger)"; note.textContent = MSG[key]; };
    if (!(el.namedItem("name").value.trim() && isEmail(el.namedItem("email").value) && cf.querySelector(".consent input").checked)) return say("f.err", false);
    btn.disabled = true; note.textContent = "";
    try {
      const res = await fetch(cf.action, { method: "POST", body: new FormData(cf), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      say("f.ok", true); cf.reset();
    } catch (err) { say("f.fail", false); }
    btn.disabled = false;
  });
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();

  /* Hero network animation (pauses off-screen, static when reduced motion is preferred) */
  const c = document.getElementById("net");
  if (c) {
    const ctx = c.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, pts = [], running = true, raf;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, w * h / 14000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const max = 130;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < max) { ctx.strokeStyle = "rgba(96,165,250," + (0.35 * (1 - d / max)) + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      ctx.fillStyle = "rgba(147,197,253,.85)";
      for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill(); }
      if (running && !reduce) raf = requestAnimationFrame(draw);
    };
    size(); draw();
    addEventListener("resize", () => { cancelAnimationFrame(raf); size(); draw(); });
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduce) { cancelAnimationFrame(raf); draw(); } }).observe(c);
  }
})();
