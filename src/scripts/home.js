import { getOriginal, mountOriginal } from "../district/originals.js";

(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const mast = $(".masthead"),
    menu = $("#hamburger");
  function toggle(open) {
    mast.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menu.addEventListener("click", () =>
    toggle(!mast.classList.contains("open")),
  );
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) toggle(false);
  });
  window.addEventListener("pagehide", () => toggle(false));
  matchMedia("(max-width: 760px)").addEventListener("change", () =>
    toggle(false),
  );
  document.addEventListener("focusin", (event) => {
    if (!mast.contains(event.target)) toggle(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mast.classList.contains("open")) {
      toggle(false);
      menu.focus({ preventScroll: true });
    }
  });
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  function clock() {
    $("time").textContent = time.format(new Date());
  }
  clock();
  setInterval(clock, 30000);
  const dlg = $("dialog"),
    viewer = $(".viewer");
  const names = {
    beauty: "Kemp Beauty · A little something extra",
    doors: "KITTED · Early access",
    "kitted/train-over-break": "KITTED · Train Over Break",
    hh: "The Healthy Hand · Early access",
    triune: "TRIUNE · Christmas welcome concept",
    kemp2: "Kemp Beauty · Black Friday",
    "kitted/season-setup": "KITTED · Season Setup",
  };
  all("[data-mail]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.mail;
      const original = getOriginal(id);
      $("#email-title").textContent = names[id];
      if (original) {
        mountOriginal(original, viewer);
      } else {
        const image = btn.querySelector("img").cloneNode();
        image.loading = "eager";
        viewer.replaceChildren(image);
      }
      dlg.showModal();
      viewer.scrollTop = 0;
    }),
  );
  $(".close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (evt) => {
    if (evt.target === dlg) dlg.close();
  });
  dlg.addEventListener("close", () => viewer.replaceChildren());
  const intro = $(".opening"),
    opener = $("#start"),
    cases = all(".case"),
    stack = $(".stack"),
    mail = $("#emails"),
    strip = $(".gallery"),
    about = $("#about"),
    district = $("#district-preview"),
    bay = $(".panorama");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    landscape = matchMedia("(max-width:760px) and (min-aspect-ratio:4/5)"),
    fine = matchMedia("(hover:hover) and (pointer:fine)");
  const unit = (x) => Math.max(0, Math.min(x, 1)),
    smooth = (x) => x * x * (3 - 2 * x);
  const put = (el, k, x) => {
    const val = x.toFixed(4);
    if (el.style.getPropertyValue(k) !== val) el.style.setProperty(k, val);
  };
  let next = 0,
    dx = 0,
    dy = 0,
    mx = 0,
    my = 0,
    geom;
  function measure() {
    const h = document.documentElement.clientHeight;
    geom = {
      h,
      hero: opener.offsetTop,
      height: intro.offsetHeight,
      cards: cases.map((el) => ({
        start:
          stack.offsetParent.offsetTop +
          stack.offsetTop +
          cases.indexOf(el) *
            (cases[0].offsetHeight +
              parseFloat(getComputedStyle(cases[0]).marginBottom)),
        top: parseFloat(getComputedStyle(el).top) || 0,
      })),
      cardHeight: cases[0].firstElementChild.offsetHeight,
      em: mail.offsetTop,
      travel: mail.offsetHeight - strip.offsetHeight,
      about: about.offsetTop,
      bay: district.offsetTop,
      stretch: district.offsetHeight - bay.offsetHeight,
    };
  }
  function draw() {
    next = 0;
    const g = geom,
      y = Math.max(0, window.scrollY),
      h = g.h;
    if (!reduced.matches) {
      const head = unit((y - g.hero) / g.height);
      put(intro, "--p", head);
      if (head < 1) {
        mx += (dx - mx) * 0.09;
        my += (dy - my) * 0.09;
        put(intro, "--mx", mx);
        put(intro, "--my", my);
        if (Math.abs(mx - dx) + Math.abs(my - dy) > 0.005) requestFrame();
      }
      for (let i = 0; i < cases.length; i++) {
        const c = g.cards[i],
          at = c.start - y;
        const show = unit((h - at) / Math.min(h * 0.92, g.cardHeight * 0.97));
        const layer =
          i < cases.length - 1
            ? unit(
                (g.cardHeight + c.top + y - g.cards[i + 1].start) /
                  g.cardHeight,
              )
            : unit((h + y - g.em) / h);
        put(cases[i], "--in", show);
        put(cases[i], "--p", smooth(layer));
        if (i === 0)
          put(
            cases[0],
            "--change",
            smooth(unit((y - c.start + h * 0.515) / (h * 0.3))),
          );
      }
      const e = landscape.matches
        ? 1
        : unit((y - g.em + h * 0.32) / (g.travel * 0.95 + h * 0.32));
      put(mail, "--t", smooth(e));
      put(mail, "--s", unit((y - g.em + h * 0.9) / h));
      put(about, "--in", smooth(unit((y + h - g.about) / (h * 0.83))));
      put(
        district,
        "--t",
        landscape.matches
          ? 1
          : smooth(unit((y + h * 0.53 - g.bay) / (g.stretch + h * 0.53))),
      );
    }
  }
  function requestFrame() {
    if (!next) next = requestAnimationFrame(draw);
  }
  function resize() {
    measure();
    requestFrame();
  }
  addEventListener("scroll", requestFrame, { passive: true });
  addEventListener("resize", resize, { passive: true });
  addEventListener("pageshow", resize);
  addEventListener(
    "pointermove",
    (e) => {
      if (!fine.matches || reduced.matches || scrollY > geom.height) return;
      dx = (e.clientX / innerWidth - 0.5) * 2;
      dy = (e.clientY / innerHeight - 0.5) * 2;
      requestFrame();
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    dx = dy = 0;
    requestFrame();
  });
  reduced.addEventListener("change", () => {
    [intro, mail, district, about, ...cases].forEach((el) =>
      el.removeAttribute("style"),
    );
    resize();
  });
  if ("ResizeObserver" in window) {
    const sizes = new ResizeObserver(resize);
    [opener, stack, mail, about, district].forEach((el) => sizes.observe(el));
  }
  document.fonts.ready.then(resize);
  measure();
  draw();
})();
