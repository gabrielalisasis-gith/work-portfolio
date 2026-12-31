import { PerspectiveCamera, Vector3, Fog, CanvasTexture, SRGBColorSpace } from "three";
import { coastRoute, road, walkRoute, bayFlight } from "./coast.js";

// Positions in district space. The same list drives the map, hit targets and camera.
const places = {
  ridge: ["Crater lake", -8, -16.8, 17, "Walk the rim for a view across the bay."],
  falls: ["Hidden falls", -6, -11.2, 10, "Watch the Bay Express glide over the falls."],
  rail: ["Bay Express", 5, -9.8, 14, "Fly across the bay to the port."],
  roof: ["Roof garden", 7.6, -15.3, 16, "Look back across the water from the highest tower."],
  crane: ["Cargo terminal", 24.2, 5.2, 12, "Move the red container from the quay to the ship."],
  court: ["Barangay court", -16.5, 4, 7, "Shoot when the marker enters the green zone."],
  cafe: ["Kape Barako", -15, 0, 9, "Take a coffee break in the old town."],
  fetch: ["Play with Zed", -16.69, 3.7, 6, "Throw the yellow ball. Zed will bring it back."],
  fish: ["Fishing jetty", -7.9, 11.8, 9, "Cast from the sandbar and watch for a bite."],
  islet: ["Secret cove", 15.9, 12.65, 8, "Zed’s missing toy is tucked behind the rocks."],
  lookout: ["Lighthouse deck", 9.28, 5.25, 10, "Look out over the port and volcanic ridge."],
  drive: ["Drive a jeepney", 0, 0, 10, "Follow the coastal road across both bridges."],
  walk: ["Walk with Zed", 0, 0, 8, "Walk the seafront with Mini Gab and Zed."],
  banca: ["Pilot a banca", 0, 8, 12, "Circle the district and sail beneath the bridges."],
  delivery: ["Kitted delivery", 17, 3, 10, "Follow a sample three-pack from the shop to the port."],
  shuttle: ["Supreme Club Tours", -22, 2, 11, "Follow the shuttle on a simulated pickup run."],
  fireworks: ["Harbor fireworks", 0, -3, 58, "You found all seven stops. Enjoy the view."],
};
const stops = ["ridge", "roof", "crane", "court", "cafe", "fish", "islet"];
const info = [
  "I’m from Batangas. That’s why this district starts at a pier.",
  "I studied computer science at Batangas State University.",
  "My work connects online stores, customer records and email campaigns.",
];
const travel = ["walk", "drive", "banca"];
const high = ["ridge", "roof", "lookout"];
const rides = [...travel, "shuttle", "delivery", "rail"];
const focusHeights = {
  crane: 2.1,
  court: 0.75,
  falls: 1.8,
  cafe: 1,
  fetch: 0.65,
  fish: 0.3,
  islet: 0.48,
  fireworks: 2,
};

const limit = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const control = (action, title, style = "") =>
  '<button type="button" data-go="' + action + '" class="' + style + '">' + title + "</button>";
const icon =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15"/></svg>';
export function journeys({
  gl,
  scene,
  canvas,
  visit,
  transition,
  origin,
  reduced,
  focus,
  reset,
  sites,
}) {
  const $ = (selector) => document.querySelector(selector);
  const district = $("#district"),
    toggle = $("#atlas"),
    menu = $("#chart"),
    card = $("#activity");
  const state = {
    mode: "",
    elapsed: 0,
    progress: 0,
    heading: 1,
    stage: 0,
    anim: 9,
    success: false,
    moving: false,
  };
  let axis = 0,
    speed = 0,
    angle = 0,
    pitch = 0,
    range = 1,
    choice = 0,
    score = 0,
    tab = 0;
  let cameraYaw = 0,
    lastMode = "",
    marker;
  const camera = new PerspectiveCamera(53, 1, 0.04, 195),
    eye = new Vector3(),
    aim = new Vector3();
  const destination = new Vector3(),
    look = new Vector3();
  // Keep one shader variant across the overhead and street cameras.
  const skies = [],
    fog = new Fog(0xcde9e5, 1000, 1200);
  if (gl) scene.fog = fog;
  function sky(level) {
    if (skies[level]) return skies[level];
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 512;
    const ctx = c.getContext("2d"),
      g = ctx.createLinearGradient(0, 0, 0, 512);
    const pair = [
      ["#6db9e0", "#ffebc9"],
      ["#439ddd", "#d7f5ff"],
      ["#859cda", "#ffc58e"],
      ["#4c79b4", "#eed5e1"],
    ][level];
    g.addColorStop(0, pair[0]);
    g.addColorStop(0.56, pair[1]);
    g.addColorStop(1, pair[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 512);
    const texture = new CanvasTexture(c);
    texture.colorSpace = SRGBColorSpace;
    skies[level] = texture;
    return texture;
  }
  const found = new Set();
  try {
    for (const k of JSON.parse(sessionStorage.getItem("gab-stops") || "[]"))
      if (stops.includes(k)) found.add(k);
  } catch {}
  function stamp(k) {
    if (!stops.includes(k) || found.has(k)) return;
    found.add(k);
    try {
      sessionStorage.setItem("gab-stops", JSON.stringify([...found]));
    } catch {}
  }
  toggle.innerHTML = icon + "District map";
  const closeButton =
    '<button data-go="close" class="chart-close" aria-label="Back to district">×</button>';
  function chart(which = tab) {
    tab = which;
    const mapButtons = (keys) =>
      keys
        .map((k) =>
          control(k, places[k][0] + (found.has(k) ? ' <span aria-label="Visited">✓</span>' : "")),
        )
        .join("");
    const end =
      found.size === stops.length
        ? control("fireworks", "Watch fireworks", "primary")
        : "<small>Visit all seven stops to unlock fireworks.</small>";
    const content = [
      '<div class="route-sketch" aria-label="Map of the bay"><svg viewBox="0 0 330 144" aria-hidden="true"><path d="M60 80L165 80 278 80" fill="none" stroke="#fffcdb" stroke-width="5"/><path fill="#486774" d="M43 62q-26 24 5 39t39-11Q94 46 43 62M92 18q-40 40 28 35t17-37M182 19q-18 33 26 31t47-19q-10-28-73-12M119 64q-29 40 42 35t47-29M247 65q-26 34 19 38t38-31M115 116q-35-4-25 13t41-3M225 110q-30 0-17 19t34-10"/></svg>' +
        stops
          .map(
            (k, i) =>
              '<button data-go="' +
              k +
              '" style="left:' +
              [32, 63, 83, 21, 13, 32, 67][i] +
              "%;top:" +
              [23, 22, 56, 63, 49, 84, 83][i] +
              '%" aria-label="' +
              places[k][0] +
              '" class="' +
              (found.has(k) ? "visited" : "") +
              '">' +
              (i + 1) +
              "</button>",
          )
          .join("") +
        "</div>" +
        '<div class="chart-grid">' +
        stops
          .map((k, i) =>
            control(k, "<b>" + (i + 1) + "</b>" + places[k][0] + (found.has(k) ? " ✓" : "")),
          )
          .join("") +
        control("lookout", "Lighthouse deck") +
        "</div>" +
        end,
      '<div class="chart-grid">' +
        mapButtons([...travel, "rail"]) +
        control("train", "Island air train") +
        mapButtons(["fetch", "falls", "lookout"]) +
        control("pet", "Pet Zed") +
        "</div>" +
        control("pier", "Back to the pier", "primary"),
      '<div class="chart-grid">' +
        sites.map((name, i) => control("site" + i, name)).join("") +
        "</div><small>Open a building to try a project or read its case study.</small>",
    ][tab];
    menu.innerHTML =
      '<div class="chart-head"><h2>Batangas Bay</h2><b>' +
      found.size +
      " / 7</b>" +
      closeButton +
      '</div><div class="chart-tabs">' +
      ["Places", "Activities", "My work"]
        .map((name, i) => control("tab" + i, name, i === tab ? "selected" : ""))
        .join("") +
      "</div>" +
      content;
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    district.classList.add("chart-open");
    if (document.activeElement?.matches(":focus-visible"))
      menu.querySelector(".selected").focus({ preventScroll: true });
  }
  function dismiss() {
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    district.classList.remove("chart-open");
  }
  const panorama = (m) => !!gl && (rides.includes(m) || high.includes(m));
  function exit(home = false) {
    const active = !!state.mode;
    if (home && panorama(state.mode)) transition();
    dismiss();
    state.mode = "";
    axis = 0;
    speed = 0;
    lastMode = "";
    district.classList.remove("on-tour");
    card.hidden = true;
    card.replaceChildren();
    if (marker) marker.hidden = true;
    $("#bay-burst")?.remove();
    scene.background = null;
    fog.near = 1000;
    fog.far = 1200;
    if (active && home) reset();
  }
  function showCard() {
    const m = state.mode;
    if (!m) return;
    let message = places[m][4],
      buttons = "",
      more = "";
    const act = (label) => control("act", label, "primary");
    if (travel.includes(m)) {
      message = "Hold to move or use ↑ and ↓." + (gl ? " Drag to look around." : "");
      buttons =
        control("reverse", "Reverse") +
        control("forward", m === "walk" ? "Walk" : m === "banca" ? "Sail" : "Drive", "primary");
      more = '<progress max="1" value="' + state.progress + '" aria-label="Route progress"></progress>';
    } else if (high.includes(m)) {
      message = gl ? "Drag to look around." : "Explore the harbor from the map.";
      buttons =
        m === "ridge"
          ? control("falls", "Find the falls", "primary")
          : m === "lookout"
            ? control("site5", "Contact Gab", "primary")
            : control("rail", "Ride Bay Express", "primary");
    } else
      switch (m) {
        case "crane":
          message = [
            message,
            "The container is clear of the quay.",
            "The hold is below you.",
            "On board. The ship is loaded.",
          ][state.stage];
          buttons = act(["Lift cargo", "Move to ship", "Lower cargo", "Reset crane"][state.stage]);
          break;
        case "fish":
          message = [
            "Cast a line from the jetty.",
            state.anim > 1.6 && state.anim < 4.2 ? "A bite! Reel it in." : "Watch the float…",
            "You caught a golden snapper.",
            "It got away. Try again.",
          ][state.stage];
          buttons = act(state.stage === 1 ? "Reel in" : state.stage ? "Cast again" : "Cast line");
          break;
        case "court":
          message = state.stage
            ? (state.success ? "Swish! " : "Off the rim. ") + score + " made."
            : message;
          more = '<div class="shot-meter"><i></i></div>';
          buttons = act("Shoot");
          break;
        case "fetch":
          buttons = act("Throw ball") + control("walk", "Take a walk");
          if (state.stage) message = "Go get it, Zed!";
          break;
        case "cafe":
          message = info[choice];
          buttons = act("Another story") + control("site4", "Visit Gab");
          break;
        case "islet":
          buttons = act(state.stage ? "Play fetch" : "Find the toy");
          if (state.stage) message = "There it is! Bring the ball back to Zed.";
          break;
        case "falls":
          buttons = control("rail", "Ride Bay Express", "primary");
          break;
        case "delivery":
        case "shuttle":
          buttons =
            '<a href="/work/' +
            (m === "shuttle" ? "supreme-club-tours#venue-bookings" : "kitted") +
            '">Read case study</a>';
          break;
        case "rail":
          buttons = control("crane", "Go to the port", "primary");
          break;
        case "fireworks":
          buttons = act("Watch again");
          break;
      }
    card.innerHTML =
      '<div class="chart-head"><h2>' +
      places[m][0] +
      "</h2>" +
      closeButton +
      '</div><p role="status">' +
      message +
      "</p>" +
      more +
      '<div class="trip-actions">' +
      buttons +
      control("map", "Map") +
      "</div>";
    card.hidden = false;
  }
  function start(m) {
    if (panorama(m) || panorama(state.mode)) transition();
    exit();
    const [, x, z, span] = places[m];
    Object.assign(state, {
      mode: m,
      progress: m === "banca" ? 0 : m === "walk" ? 0.424 : 0.458,
      heading: 1,
      stage: 0,
      anim: 9,
      elapsed: 0,
      success: false,
      moving: false,
    });
    angle = 0;
    pitch = 0;
    choice = 0;
    range = 1;
    district.classList.add("on-tour");
    stamp(m);
    showCard();
    focus(x, z, span, focusHeights[m] || 1);
    if (!gl && m === "fireworks") burst();
    if (!gl && (rides.includes(m) || ["crane", "fetch", "court", "fish", "islet"].includes(m))) {
      if (!marker) {
        marker = document.createElement("span");
        marker.id = "trip-dot";
        district.append(marker);
      }
      marker.hidden = false;
    }
    if (document.activeElement?.matches(":focus-visible"))
      card.querySelector(".chart-close").focus({ preventScroll: true });
  }
  function burst() {
    $("#bay-burst")?.remove();
    const layer = document.createElement("div");
    layer.id = "bay-burst";
    layer.setAttribute("aria-hidden", "true");
    district.append(layer);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 18; j++) {
        const dot = document.createElement("i");
        const a = (j * Math.PI) / 9;
        dot.style.cssText =
          "left:" +
          (30 + 20 * i) +
          "%;top:" +
          (i === 1 ? 23 : 34) +
          "%;background:" +
          ["#ffc93c", "#ff7263", "#fff9cd"][i];
        layer.append(dot);
        const transform = "translate(" + Math.cos(a) * 10 + "vmin," + Math.sin(a) * 10 + "vmin)";
        if (reduced()) dot.style.transform = transform;
        else
          dot.animate(
            [
              { transform: "scale(.1)", opacity: 0 },
              { opacity: 1, offset: 0.15 },
              { transform, opacity: 0 },
            ],
            { duration: 1800, delay: i * 585, iterations: 4, fill: "both" },
          );
      }
  }
  const shotPosition = () => 0.5 + 0.5 * Math.sin(state.elapsed * 3.15);
  function action() {
    switch (state.mode) {
      case "cafe":
        choice = (choice + 1) % info.length;
        break;
      case "islet":
        if (state.stage) return start("fetch");
        state.stage++;
        break;
      case "fish":
        if (state.stage === 1) state.stage = state.anim > 1.6 && state.anim < 4.2 ? 2 : 3;
        else state.stage = 1;
        break;
      case "court":
        state.success = absDistance(shotPosition(), 0.5) < 0.145;
        if (state.success) score++;
        state.stage++;
        break;
      case "fetch":
        state.stage++;
        break;
      case "fireworks":
        state.elapsed = 0;
        if (!gl) burst();
        break;
      case "crane":
        state.stage = (state.stage + 1) % 4;
        break;
    }
    state.anim = 0;
    showCard();
  }
  function absDistance(a, b) {
    return Math.abs(a - b);
  }
  function go(key) {
    if (key === "close") {
      exit(true);
      toggle.focus({ preventScroll: true });
      return;
    }
    if (key.startsWith("tab")) return chart(+key.slice(3));
    if (key === "act") return action();
    if (key === "map") {
      exit(true);
      chart();
      return;
    }
    if (key === "pet") {
      exit(true);
      $("#pet").click();
      return;
    }
    if (key === "train") {
      exit(true);
      visit(-2);
      return;
    }
    if (key === "pier") {
      exit();
      $("#pier").click();
      return;
    }
    if (key.startsWith("site")) {
      exit(true);
      visit(+key.slice(4));
      return;
    }
    if (places[key]) start(key);
  }
  toggle.onclick = () => {
    if (menu.hidden) chart();
    else dismiss();
  };
  for (const panel of [menu, card]) {
    panel.onclick = (event) => {
      const key = event.target.closest("button")?.dataset.go;
      if (!key) return;
      if (key === "forward" || key === "reverse") {
        if (!event.detail || performance.now() - pressedAt < 135) {
          const n = key === "forward" ? 1 : -1;
          state.heading = n;
          const v = state.progress + n * 0.012;
          state.progress = state.mode === "banca" ? (1 + v) % 1 : limit(v, 0, 1);
        }
      } else go(key);
    };
  }
  let pressedAt = 0;
  card.onpointerdown = (event) => {
    pressedAt = performance.now();
    const key = event.target.closest("button")?.dataset.go;
    if (key === "forward" || key === "reverse") {
      axis = key === "forward" ? 1 : -1;
      event.target.setPointerCapture(event.pointerId);
    }
  };
  card.onpointerup = card.onpointercancel = card.onlostpointercapture = () => (axis = 0);
  window.addEventListener("blur", () => (axis = 0));
  document.addEventListener("pointerdown", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) dismiss();
    if (state.mode && e.target.closest("#menu-toggle")) axis = 0;
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.target.closest("input,textarea,select") ||
      $("#menu-toggle").getAttribute("aria-expanded") === "true"
    )
      return;
    if (e.key === "Escape" && (state.mode || !menu.hidden)) {
      go("close");
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (!menu.hidden && e.key.startsWith("Arrow")) e.stopPropagation();
    if (!state.mode) return;
    if (travel.includes(state.mode)) {
      if (["w", "W", "ArrowUp"].includes(e.key)) axis = 1;
      if (["s", "S", "ArrowDown"].includes(e.key)) axis = -1;
    }
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) angle += (e.key === "ArrowRight" ? 1 : -1) * 0.25;
    if (e.key.startsWith("Arrow")) e.preventDefault();
    e.stopPropagation();
  });
  window.addEventListener("keyup", (e) => {
    if (["w", "W", "s", "S", "ArrowUp", "ArrowDown"].includes(e.key)) axis = 0;
  });
  function location(x, z) {
    if (z < -25 || z > 15 || x < -28 || x > 29) return "";
    if (z < -8.5 && (x < -19 || x > 19)) return "";
    if (z > 8.3 && Math.abs(x + 8) > 5 && Math.abs(x - 16) > 4) return "";
    if (z < -8.5)
      return x < 0
        ? Math.abs(x + 6.2) < 2 && z > -14
          ? "falls"
          : "ridge"
        : z > -10.4
          ? "rail"
          : "roof";
    if (z > 8.3) return x < 0 ? "fish" : "islet";
    if (x > 13.5) return "crane";
    if (x < -13) return z > 2.9 ? "court" : z > 1.4 ? "fetch" : "cafe";
    return "";
  }
  function tick(dt) {
    const m = state.mode;
    if (!m) return;
    const before = state.anim;
    state.elapsed += dt;
    state.anim += dt;
    if (m === "fish" && state.stage === 1) {
      if (before <= 1.6 && state.anim > 1.6) showCard();
      if (state.anim > 4.2) {
        state.stage = 3;
        showCard();
      }
    }
    if (m === "court") card.querySelector(".shot-meter i").style.left = shotPosition() * 100 + "%";
    if (m === "delivery" || m === "shuttle") {
      const end = m === "shuttle" ? 12 : 7;
      if (state.elapsed >= end && state.elapsed - dt < end)
        card.querySelector("p").textContent =
          m === "shuttle"
            ? "Pickup complete. The shuttle reached its stop."
            : "The three-pack and free weight pack reached the port.";
    }
    if (travel.includes(m)) {
      speed += (axis - speed) * (1 - Math.exp(-dt * 12));
      state.moving = Math.abs(speed) > 0.03;
      if (state.moving) state.heading = speed < 0 ? -1 : 1;
      const v = state.progress + speed * dt * (m === "drive" ? 0.122 : m === "walk" ? 0.052 : 0.046);
      state.progress = m === "banca" ? (1 + v) % 1 : limit(v, 0, 1);
      const bar = card.querySelector("progress");
      if (bar.value !== state.progress) bar.value = state.progress;
    }
    if (!gl && marker && !marker.hidden) {
      const progress = Math.min(1, state.anim);
      const fixedPoint =
        m === "crane"
          ? { x: 24.66, z: state.stage >= 2 ? 7.68 : 3.87 }
          : m === "court"
            ? {
                x: -17.5 + (state.stage ? 2.52 * progress : 0),
                z: 4 - 1.9 * Math.sin(progress * Math.PI),
              }
            : m === "fetch"
              ? { x: -17.59 + 2.36 * Math.sin(Math.min(1, state.anim / 2.54) * Math.PI), z: 3.66 }
              : m === "fish"
                ? { x: state.stage === 1 ? -5.12 : -6.26, z: 11.9 }
                : m === "islet"
                  ? { x: 15.72, z: 13.27 }
                  : null;
      const p =
        fixedPoint ||
        (m === "banca"
          ? coastRoute.getPointAt(state.progress)
          : m === "walk"
            ? walkRoute.getPointAt(state.progress)
            : m === "rail"
              ? bayFlight.getPointAt(
                  0.1 + 0.797 * (1 - Math.cos((0.158 + state.elapsed / 35) * Math.PI * 2)) * 0.5,
                )
              : road.getPointAt(
                  m === "delivery"
                    ? 0.58 + 0.29 * Math.min(1, state.elapsed / 7)
                    : m === "shuttle"
                      ? Math.min(1, state.elapsed / 12)
                      : state.progress,
                ));
      const loc = projectFlat(p.x, p.z);
      marker.style.transform = "translate(" + loc[0] + "px," + loc[1] + "px)";
    }
  }
  // On devices without WebGL the map uses the same camera pose baked at build time.
  function projectFlat(x, z) {
    const w = parseFloat(canvas.style.backgroundSize) || innerWidth;
    const [panX, panZ] = origin();
    return [
      innerWidth * 0.5 + ((x * 0.951 - (z + 3) * 0.308 - panX) * w) / 75,
      innerHeight * 0.5 + (((0.308 * x + 0.951 * (z + 3)) * 0.595 - panZ) * w) / 75,
    ];
  }
  function view(subject, frame, level) {
    const m = state.mode;
    if (!gl || !m || (!subject && !high.includes(m))) {
      if (lastMode) {
        scene.background = null;
        fog.near = 1000;
        fog.far = 1200;
        lastMode = "";
      }
      return null;
    }
    const start = lastMode !== m;
    lastMode = m;
    const ease = start || reduced() ? 1 : 1 - Math.exp(-frame.dt * 9);
    const f = frame.w / frame.h;
    if (subject) {
      const travelYaw = subject.rotation.y + Math.PI;
      const diff = travelYaw - cameraYaw;
      cameraYaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * ease;
      const yaw = cameraYaw + angle + (m === "rail" ? 0.73 : 0);
      const dist =
        (m === "walk" ? 3.1 : m === "banca" ? 5.7 : m === "rail" ? 5.4 : 3.9) *
        range *
        (frame.phone ? 1.18 : 1);
      destination.copy(subject.position);
      destination.x += Math.sin(yaw) * dist;
      destination.z += Math.cos(yaw) * dist;
      const crossing = limit((5.8 - Math.abs(Math.abs(subject.position.x) - 11)) / 3, 0, 1);
      const slope =
        m === "rail"
          ? 0.31
          : m === "banca"
            ? 0.41
            : m === "walk"
              ? 0.24 + 0.64 * crossing
              : 0.39 + 0.49 * crossing;
      destination.y += 1.18 + dist * (slope + pitch);
      look.copy(subject.position);
      look.y += m === "walk" ? (frame.phone ? -0.07 : 0.47) : frame.phone ? -0.44 : 0.27;
      look.x -= Math.sin(yaw) * 0.7;
      look.z -= Math.cos(yaw) * 0.7;
      // Leave space for the live route panel beside the rear cabin.
      if (m === "rail" && !frame.phone) {
        look.x -= Math.cos(yaw) * 0.97;
        look.z += Math.sin(yaw) * 0.97;
        look.y -= 0.86;
      }
    } else {
      const [, x, z] = places[m];
      const yaw = { ridge: 3.53, lookout: 0.58, roof: 3.02 }[m] + angle;
      destination.set(x, m === "ridge" ? 6.7 : m === "roof" ? 9.28 : 4.2, z);
      look.set(x - 10 * Math.sin(yaw), destination.y - 3.95 - pitch * 10, z - 10 * Math.cos(yaw));
    }
    eye.lerp(destination, ease);
    aim.lerp(look, ease);
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.aspect = f;
    camera.fov = (frame.phone ? 71 : 54) * (subject ? 1 : range);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    scene.background = sky(level);
    fog.near = 13;
    fog.color.set([0xffebcb, 0xcceff8, 0xfec686, 0xb9c9ea][level]);
    fog.far = level === 3 ? 54 : 71;
    return camera;
  }
  return {
    state,
    start,
    exit,
    location,
    view,
    tick,
    active: () => !!state.mode,
    drag(dx, dy) {
      angle -= dx * 5;
      pitch = limit(pitch + dy * 1.4, -0.27, 0.9);
    },
    zoom(by) {
      range = limit(range / by, 0.68, 1.42);
    },
    panoramic: () => panorama(state.mode),
    riding: () => rides.includes(state.mode),
    dynamic: () =>
      !!axis ||
      Math.abs(speed) > 0.003 ||
      ["rail", "court"].includes(state.mode) ||
      (state.mode === "fireworks" && state.elapsed < 9.1) ||
      (state.mode === "fish" && state.stage === 1) ||
      (["delivery", "shuttle"].includes(state.mode) && state.elapsed < 12.5) ||
      (!!state.mode && state.anim < 2.7),
    open: () => !menu.hidden,
  };
}
