const filters = document.querySelector(".ad-filters");
const brands = Array.from(filters.querySelectorAll("a"));
const gallery = document.querySelector(".ad-grid");
const cards = Array.from(gallery.children);
const reader = document.querySelector("#ad-reader");
const viewport = reader.querySelector(".ad-viewport");
const zoom = reader.querySelector(".ad-zoom");
const image = zoom.querySelector("img");
let selection = cards;
let current = 0;

function filterByBrand() {
  const key = location.hash.slice(1);
  const active = brands.find(link => link.dataset.filter === key) || brands[0];
  brands.forEach(link => {
    if (link === active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  document.querySelector("#ad-description").textContent = active.dataset.copy;
  selection = cards.filter(card => {
    card.hidden = active !== brands[0] && card.dataset.brand !== active.dataset.filter;
    return !card.hidden;
  });
}

filters.hidden = false;
const backToTop = document.querySelector(".ad-return");
backToTop.hidden = false;
backToTop.addEventListener("click", () => window.scrollTo(0, 0));
filterByBrand();
window.addEventListener("hashchange", () => {
  if (reader.open) reader.close();
  filterByBrand();
});

function setZoom(enlarged) {
  zoom.setAttribute("aria-pressed", String(enlarged));
  zoom.setAttribute("aria-label", enlarged ? "Fit design to screen" : "Enlarge design");
  viewport.scrollTo(0, 0);
}

function display(index) {
  current = (index + selection.length) % selection.length;
  const card = selection[current];
  const original = card.querySelector("img");
  setZoom(false);
  image.src = original.src;
  image.alt = original.alt;
  reader.querySelector("#ad-caption").textContent =
    card.querySelector("strong").textContent + " · " + card.querySelector("span").textContent;
  reader.querySelector("#ad-position").textContent = (current + 1) + " / " + selection.length;
}

gallery.addEventListener("click", event => {
  const link = event.target.closest(".ad-print");
  if (!link || !reader.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  display(selection.indexOf(link.parentElement));
  reader.showModal();
});

zoom.addEventListener("click", event => {
  if (zoom.getAttribute("aria-pressed") === "true") return setZoom(false);
  const box = image.getBoundingClientRect();
  const x = event.detail ? (event.clientX - box.left) / box.width : .5;
  const y = event.detail ? (event.clientY - box.top) / box.height : .5;
  setZoom(true);
  viewport.scrollTo(x * image.clientWidth - viewport.clientWidth / 2, y * image.clientHeight - viewport.clientHeight / 2);
});

reader.querySelector("[data-close]").addEventListener("click", () => reader.close());
reader.querySelector("[data-prev]").addEventListener("click", () => display(current - 1));
reader.querySelector("[data-next]").addEventListener("click", () => display(current + 1));
reader.addEventListener("click", event => {
  if (event.target === reader || event.target === viewport) reader.close();
});
reader.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    display(current + (event.key === "ArrowRight" ? 1 : -1));
  }
});
reader.addEventListener("close", () => image.removeAttribute("src"));

// Leave pinch and pan to the browser when reading the details of an enlarged design.
let start;
viewport.addEventListener("touchstart", event => {
  start = event.touches.length === 1 && zoom.getAttribute("aria-pressed") === "false"
    ? event.touches[0] : null;
}, { passive: true });
viewport.addEventListener("touchcancel", () => { start = null; });
viewport.addEventListener("touchend", event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (event.cancelable) event.preventDefault();
    display(current + (dx < 0 ? 1 : -1));
  }
}, { passive: false });
