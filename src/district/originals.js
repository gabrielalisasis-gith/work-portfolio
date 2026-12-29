import { mailFiles, pieces } from "./assets.json";
function pieceURL(i) {
  return pieces[i];
}
function getOriginal(i) {
  return i.startsWith("kitted/")
    ? document.getElementById(i.replace("/", "-"))
    : null;
}
function mountOriginal(i, e, t = !1) {
  let n = document.createElement("span");
  n.className = "kit-original";
  let s = n.attachShadow({ mode: "open" }),
    r = document.createElement("style");
  ((r.textContent =
    ":host{display:block;font:16px/normal Arial,sans-serif;letter-spacing:normal;text-align:left;color:black;-webkit-text-size-adjust:100%;text-size-adjust:100%}"),
    s.append(r),
    s.append(i.content.cloneNode(!0)));
  let o = 0,
    a = 0;
  for (let l of s.querySelectorAll("img")) {
    if (t && a > 2.2) {
      l.remove();
      continue;
    }
    if (((l.src = pieceURL(l.dataset.piece)), t)) {
      let c = Number(l.getAttribute("width")),
        [h, u] = l.style.aspectRatio.split("/").map(Number);
      ((o += c),
        o >= 600 && ((a += (c / 600) * (u / h)), (o = 0)),
        (l.alt = ""));
    }
  }
  e.replaceChildren(n);
}
function showLetter(i, e) {
  let t = getOriginal(i);
  if (t) mountOriginal(t, e);
  else {
    let n = new Image();
    ((n.src = mailFiles[i]), (n.alt = "Campaign design"), e.replaceChildren(n));
  }
}
export { showLetter, getOriginal, mountOriginal };
