// =========================================================
// Portfolio — script.js
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Sticky nav style on scroll ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  const setMenu = (open) => {
    toggle.classList.toggle("is-open", open);
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$(".nav__link").forEach((l) => l.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* ---------- Active nav link while scrolling ---------- */
  const links = $$(".nav__link:not(.nav__cta)");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) =>
          l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Count-up numbers ---------- */
  const countUp = (el) => {
    const target = +el.dataset.count;
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        $$("[data-count]", entry.target).forEach(countUp);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el, i) => {
    // small stagger for siblings in grids
    const siblings = el.parentElement.querySelectorAll(":scope > .reveal");
    if (siblings.length > 2) el.style.transitionDelay = `${[...siblings].indexOf(el) * 0.08}s`;
    revealObserver.observe(el);
  });

  /* ---------- Typing effect for role ---------- */
  const roles = ["Professional", "Strategic Leader", "Problem Solver", "Trusted Partner"];
  const typed = $("#typed");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typed && !reduce) {
    let r = 0, c = roles[0].length, deleting = true;
    const loop = () => {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      let delay = deleting ? 45 : 90;
      if (!deleting && c === word.length) { delay = 2000; deleting = true; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
      c += deleting ? -1 : 1;
      setTimeout(loop, delay);
    };
    setTimeout(loop, 2200);
  }

  /* ---------- Project filters ---------- */
  const filters = $$(".filter");
  const projects = $$(".project");
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.toggle("is-active", b === btn));
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.category === f;
        p.classList.toggle("is-hidden", !show);
        if (show) p.classList.add("is-visible");
      });
    })
  );

  /* ---------- Contact form (opens email client) ---------- */
  const form = $("#contactForm");
  const status = $("#formStatus");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    $$("[required]", form).forEach((field) => {
      const ok = field.type === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
        : field.value.trim() !== "";
      field.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      status.textContent = "Please fill in the required fields correctly.";
      status.className = "form__status err";
      return;
    }
    const { name, email, subject, message } = Object.fromEntries(new FormData(form));
    const to = $(".contact__list a[href^='mailto:']").getAttribute("href").replace("mailto:", "");
    const body = `${message}\n\n— ${name} (${email})`;
    window.location.href =
      `mailto:${to}?subject=${encodeURIComponent(subject || "Portfolio enquiry")}&body=${encodeURIComponent(body)}`;
    status.textContent = "Thanks! Your email app should open now.";
    status.className = "form__status ok";
    form.reset();
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
});
