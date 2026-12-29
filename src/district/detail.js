import { createBay } from "./bay.js";
import { syncCategory } from "./projects.js";
const t = (selector) => document.querySelector(selector),
  c = document.body;
if (c.dataset.view === "project") syncCategory();
let u = () => c.classList.toggle("away", window.scrollY > 24);
(u(), window.addEventListener("scroll", u, { passive: !0 }));
let d = t(".scenery");
if (d) {
  let m = function (S) {
      document.hidden ||
        f({
          w: d.clientWidth,
          h: d.clientHeight,
          t: x.matches ? 0 : S / 1e3,
          x: 0,
          phone: d.clientWidth < d.clientHeight,
          f: 0,
        });
    },
    p = function (S) {
      (S - M > 49 &&
        !x.matches &&
        window.scrollY < d.clientHeight &&
        ((M = S), m(S)),
        requestAnimationFrame(p));
    },
    f = createBay(d),
    x = matchMedia("(prefers-reduced-motion: reduce)"),
    M = 0;
  (m(0),
    requestAnimationFrame(p),
    window.addEventListener("resize", () => m(performance.now())));
}
if (t(".time")) {
  let f = () =>
    (t(".time").textContent = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Manila",
    }).format(new Date()));
  (f(), setInterval(f, 3e4));
}
location.hash === "#email" &&
  t("#email") &&
  window.addEventListener("load", () => t("#email").scrollIntoView());

const viewer = document.querySelector(".workflow-viewer");
if (viewer && typeof viewer.showModal === "function") {
  const image = viewer.querySelector("img");
  const viewport = viewer.querySelector(".viewport");
  for (const link of document.querySelectorAll(".workflow-image")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      viewer.querySelector("strong").textContent = link.closest("article").querySelector("h2").textContent;
      viewer.showModal();
      viewport.scrollTo(0, 0);
    });
  }
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
}
