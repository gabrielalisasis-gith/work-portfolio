export function createBay(i) {
  let e = i.getContext("2d", { alpha: !1 }),
    t = Math.PI,
    n = "",
    s;
  function r() {
    return (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function o(x, M, m, p, S) {
    ((e.fillStyle = S),
      e.fillRect(Math.round(x), Math.round(M), Math.ceil(m), Math.ceil(p)));
  }
  function a(x, M, m) {
    let p = e.createLinearGradient(0, x, 0, M);
    return (m.forEach((S, _) => p.addColorStop(_ / (m.length - 1), S)), p);
  }
  function l(x, M, m, p, S) {
    ((e.fillStyle = S),
      e.beginPath(),
      e.ellipse(Math.round(x), Math.round(M), m, p, 0, 0, t * 2),
      e.fill());
  }
  function c(x, M) {
    ((e.fillStyle = M), e.beginPath());
    for (let m of x) e.lineTo(...m);
    (e.closePath(), e.fill());
  }
  function h(x, M, m) {
    let p = [
      [0, 0, 20, 6],
      [16, -4, 15, 10],
      [33, -9, 17, 17],
      [48, -13, 19, 20],
      [65, -7, 14, 12],
      [78, -3, 11, 7],
      [91, 0, 12, 4],
    ];
    (e.save(), e.translate(Math.floor(x), Math.floor(M)), e.scale(m, m));
    for (let [S, _, b, C] of p)
      (l(S, _, b, C, "#fff7db"), l(S + 0.4, _ + 3, b - 1, C, "#fffde9"));
    for (let [S, _, b, C] of p) l(S + 5, _ + 8, b, C * 0.76, "#ffebd0");
    for (let [S, _, b, C] of p) l(S + 9, _ + 9, b, C * 0.55, "#dfdecd");
    (o(-20, 5, 131, 6, "#ffefda"),
      o(-31, 8, 76, 3, "#fff8e7"),
      o(-13, 11, 115, 2, "#fce9d3"),
      o(2, 16, 55, 1, "#fff3de"),
      o(110, 10, 16, 1, "#fffbeb"),
      e.restore());
  }
  function u(x, M, m, p, S) {
    (e.save(),
      e.translate(x, M),
      e.scale(p * m, m),
      e.rotate(S * 0.012),
      c(
        [
          [-5, 4],
          [1, 1],
          [12, 27],
          [21, 65],
          [22, 108],
          [11, 108],
          [12, 65],
          [7, 32],
        ],
        "#543d34",
      ));
    for (let _ = 0; _ < 9; _++) {
      let b = _ % 2 === 0 ? 1 : -1,
        C = [69, 65, 55, 54, 48, 52, 58, 58, 49][_],
        P = [1, -15, 25, 37, 49, 59, -24, 9, 26][_] + S * (_ + 1) * 0.4,
        E = [32, 24, 25, 28, 26, 36, 27, 20, 20][_],
        w = [
          "#398253",
          "#339959",
          "#216d47",
          "#33854b",
          "#125347",
          "#247249",
          "#418d41",
          "#17604e",
          "#164d40",
        ][_],
        y = (v) =>
          b * C * v * (_ === 5 ? 0.4 : _ === 4 ? 0.55 : _ === 6 ? 0.5 : 1),
        g = (v) => P * v - Math.sin(v * t) * E;
      for (let v = 0; v < 18; v++) {
        let F = v / 18,
          D = F + 0.064,
          z = y(F),
          B = g(F),
          L = y(D),
          G = g(D),
          N = Math.sin((F * 0.94 + 0.04) * t) * (12 + r() * 9);
        (c(
          [
            [z, B],
            [L, G],
            [L + b * 3, G + N * 0.87],
            [z - b * 0.4, B + N],
          ],
          w,
        ),
          c(
            [
              [z, B],
              [L, G],
              [L, G + 2],
              [z, B + 2],
            ],
            _ % 2 ? "#7ab84b" : "#5c9c4a",
          ));
      }
    }
    e.restore();
  }
  function d(x, M, m, p) {
    (e.save(),
      e.translate(Math.floor(x), Math.floor(M)),
      e.scale(m, m),
      e.rotate(0.027 * Math.sin(p * 2)),
      o(-27, 4, 66, 1, "#e7fff0"),
      o(-30, 6, 36, 1, "#94e8d3"),
      o(-29, 2, 48, 2, "#18848b"),
      c(
        [
          [-26, -5],
          [24, -5],
          [19, 2],
          [-18, 2],
        ],
        "#fff3d1",
      ),
      c(
        [
          [-22, -2],
          [22, -2],
          [19, 2],
          [-18, 2],
        ],
        "#cf5934",
      ),
      o(-14, -13, 1, 9, "#644337"),
      o(8, -13, 1, 9, "#644337"),
      o(-17, -14, 30, 3, "#167f83"),
      o(-18, -14, 31, 1, "#f7ce62"),
      o(-2, -10, 4, 4, "#4e4039"),
      o(-3, -7, 5, 3, "#e19437"),
      o(-22, -1, 2, 6, "#b57843"),
      o(14, -1, 2, 6, "#b57843"),
      o(-28, 4, 51, 1, "#f7c779"),
      o(18, -21, 1, 16, "#614738"),
      c(
        [
          [19, -21],
          [28, -19],
          [19, -17],
        ],
        "#fa6938",
      ),
      e.restore());
  }
  let f = !!i.closest(".mx-back");
  return function ({ w: M, h: m, t: p, x: S, f: _, phone: b }) {
    let C = i.id === "bay" ? +document.body.dataset.light : 1,
      P = [
        M,
        m,
        C,
        Math.floor(p * 18),
        Math.round(_ * 240),
        Math.round(S * 75),
      ].join();
    if (P === n) return;
    n = P;
    let E = b ? 510 : 425,
      w = Math.round((E * M) / m);
    ((i.height !== E || i.width !== w) && ((i.width = w), (i.height = E)),
      (s = 11642));
    let y = Math.round((f ? (b ? 0.768 : 0.827) : 0.626) * E - _ * E * 0.77),
      g = w * (f ? (b ? 0.084 : 0.51) : b ? 0.918 : 0.494) - S * 9;
    if (y > 0) {
      o(
        0,
        0,
        w,
        y,
        a(
          f ? 0 : y - E * 0.62,
          y,
          [
            ["#77bee9", "#b5deed", "#fee9d2", "#ffd7a6", "#ffb777"],
            ["#74cbe9", "#a5e0ef", "#d1f1ec", "#ffecca", "#ffda91"],
            ["#7c88c4", "#ce98af", "#ffb597", "#ffb671", "#ff9062"],
            ["#0a1842", "#142e66", "#214986", "#376d9c", "#7c839b"],
          ][C],
        ),
      );
      let v = y - E * (b ? 0.139 : C === 3 ? 0.39 : C === 2 ? 0.067 : 0.167);
      if (C === 3)
        for (let B = 0; B < 167; B++)
          o(
            r() * w,
            r() * y * 0.87,
            r() * 1.3 + 0.26,
            1,
            "rgba(236,254,255," + (0.52 + 0.36 * Math.sin(B + p)) + ")",
          );
      let F = e.createRadialGradient(g, v, 8, g, v, E * 0.286);
      (F.addColorStop(0, C === 3 ? "#adf6ff85" : "#fff8c9ee"),
        F.addColorStop(1, "#ffe49d00"),
        o(0, 0, w, y, F),
        l(g, v, E * 0.053, E * 0.053, "#fffacd"),
        l(g, v, E * 0.047, E * 0.047, C === 3 ? "#efffff" : "#fffcea"));
      for (let B = 0; B < 30; B++)
        o(
          ((r() * (w + 200) + p * 1.7) % (w + 200)) - 110,
          y - r() * 0.56 * E,
          r() * 52 + 6,
          r() * 1.7,
          "#ffffef36",
        );
      for (let [B, L, G] of [
        [-0.06, 0.159, 0.77],
        [0.23, 0.119, 0.52],
        [0.42, 0.26, 0.63],
        [0.612, 0.412, 0.78],
        [0.86, 0.232, 1.2],
        [0.92, 0.455, 0.64],
        [0.045, 0.475, 0.48],
      ])
        ((e.globalAlpha = C === 3 ? 0.086 : f && B < 0.47 ? 0.41 : 0.85),
          h(
            ((B * w + 180 + 1.8 * p * G) % (w + 220)) - 180 - S * 10,
            y - L * E,
            G * (b ? 0.6 : 1),
          ),
          (e.globalAlpha = 1));
      for (let B = 0; B < 3; B++) {
        let L = 0;
        for (let G = 0; G < w; G++) {
          let N = (G + S * (6 + B * 6)) / w,
            re = 11 * N,
            se =
              4 * Math.sin(3 * re + B) +
              2.4 * Math.sin(11 * re - B) +
              1.1 * Math.sin(25 * re + 2 * B) +
              r() * 1.7,
            K =
              B === 0
                ? 34 + 13 * Math.sin(1.8 * re + 1) + se
                : B === 1
                  ? 16 + 13 * Math.cos(1.1 * re) + se * 0.85
                  : 4 + 7 * Math.cos(1.9 * re) + se * 0.52,
            Y = Math.max(0, Math.floor(K * (f ? 0.56 : b ? 0.49 : 1)));
          (Y &&
            o(
              G,
              y - Y,
              1,
              Y,
              (C === 3
                ? ["#274e82", "#173864", "#0d2b52"]
                : ["#9bb6b3", "#6a9b9b", "#417e83"])[B],
            ),
            L < Y - 1 &&
              o(
                G,
                y - Y,
                1,
                Math.ceil(Y * 0.56),
                ["#a0bbb8", "#729f9f", "#538d87"][B],
              ),
            (L = Y));
        }
      }
      let D = (f ? (b ? 0.13 : 0.363) : b ? 0.236 : 0.146) * w - S * 26,
        z = f ? (b ? 0.45 : 0.694) : b ? 0.53 : Math.min(w / 775, 0.95);
      (e.save(),
        (e.globalAlpha = C === 3 ? 0.36 : 1),
        e.translate(D, y),
        e.scale(z, z),
        c(
          [
            [-146, 0],
            [-118, -12],
            [-80, -22],
            [-55, -31],
            [-37, -46],
            [-22, -49],
            [-17, -46],
            [-2, -45],
            [5, -43],
            [34, -44],
            [52, -36],
            [75, -16],
            [138, 0],
          ],
          "#457e78",
        ),
        c(
          [
            [-139, 0],
            [-51, -23],
            [-23, -48],
            [-35, -28],
            [-13, -41],
            [-3, -45],
            [20, -44],
            [30, -36],
            [41, -38],
            [59, -29],
            [99, -10],
            [137, 0],
          ],
          "#609879",
        ),
        c(
          [
            [-145, 0],
            [-85, -8],
            [-45, -19],
            [-29, -24],
            [-36, -17],
            [14, -38],
            [20, -38],
            [-1, -21],
            [28, -30],
            [33, -44],
            [44, -34],
            [51, -36],
            [76, -15],
            [145, 0],
          ],
          "#77a462",
        ),
        c(
          [
            [-124, 0],
            [-44, -7],
            [1, -16],
            [40, -20],
            [45, -34],
            [77, -13],
            [135, 0],
          ],
          "#96b55f",
        ));
      for (let B = -145; B < 132; B++)
        o(B, -4 - Math.cos(B * 0.064) * 2 - r() * 4, 3, 10, "#387c62");
      e.restore();
      for (let B = 0; B < 7; B++) {
        let L =
            ((((b ? 0.32 : 0.484) + B * 0.021) * w + p * 3) % (w + 45)) - 16,
          G = y - E * 0.36 + Math.sin(B * 54) * 13 + Math.cos(p * 0.69 + B) * 5;
        if (
          (L < (f ? 0.521 : 0.477) * w && !b) ||
          (b && G < (f ? 0.407 : 0.392) * E)
        )
          continue;
        let N = Math.sin(p * 3.81 + B) * 2.4;
        c(
          [
            [L - 5, G + N],
            [L - 1, G - 1],
            [L, G],
            [L + 2, G - 1],
            [L + 6, G + N],
            [L, G + 1],
          ],
          "#366671",
        );
      }
    }
    (o(
      0,
      y,
      w,
      E - y,
      a(
        y,
        E,
        C === 3
          ? ["#193d79", "#0d416b", "#145481", "#093057", "#0e2349"]
          : C === 2
            ? ["#ffb482", "#d47c77", "#9c717c", "#67577e", "#464477"]
            : ["#6fd2c7", "#3fc2bf", "#1ea7b0", "#168ca2", "#08798b"],
      ),
    ),
      _ > 0.25 &&
        ((e.globalAlpha = (_ - 0.25) / 0.75),
        o(0, 0, w, E, a(0, E, ["#c0eff3", "#8ddcd8", "#66cac6", "#4db1b4"])),
        (e.globalAlpha = 1)),
      (s = 4152),
      (e.globalAlpha = (C === 3 ? 0.23 : 1) - 0.12 * _));
    for (let v = 0; v < 860; v++) {
      let F = r(),
        D = r() * (w + 65) - 30,
        z = Math.floor(y + (E - y) * F),
        B = 0.5 + 0.5 * Math.sin(p * 1.96 + v);
      o(
        D + Math.sin(p * 1.1 + v) * 5,
        z,
        (0.9 + r() * 21) * (0.48 + F),
        (0.27 + F * 1.7) * B,
        v % 4 === 0 ? "#e8ffe68f" : v % 3 ? "#b8ffe530" : "#005c8d20",
      );
    }
    if (((e.globalAlpha = 1), y > 0)) {
      if (
        (!b &&
          !f &&
          o(
            0,
            E * 0.83,
            w,
            E * 0.175,
            a(E * 0.831, E, ["#04465d00", "#0334418f"]),
          ),
        o(0, y, w, 1, "#e0fdd692"),
        C === 3)
      ) {
        for (let v = 0; v < 80; v++)
          o(r() * w, y - 2 - r() * 7, r() * 1.6, 1, "#ffcf72a1");
        e.globalAlpha = 0.66;
      }
      for (let v = 0; v < 112; v++) {
        let F = r(),
          D = r() - 0.5;
        o(
          g + D * (56 + 115 * F) + Math.sin(p * 0.6 + v) * 6,
          y + F * (E - y),
          1 + r() * (1 + Math.sin(p * 2 + v)) * 9,
          1 + F * 0.3,
          "#fff6b485",
        );
      }
      (d(
        w * (b ? 0.228 : 0.155) + Math.sin(p * 0.26) * 20,
        y + E * (f ? 0.095 : 0.135) + Math.sin(p * 1.62),
        b ? 0.688 : 1.014,
        p,
      ),
        d(w * 0.264 + Math.sin(p * 0.12) * 30, y + E * 0.044, 0.41, p + 0.35),
        b ||
          (u(
            w + 12 + _ * 60,
            y - E * (f ? 0.624 : 0.385),
            f ? 1.13 : 1.35,
            1,
            Math.sin(p * 0.88),
          ),
          u(
            -44 - _ * 80,
            y - E * (f ? 0.524 : 0.304),
            0.925,
            -1,
            Math.cos(p * 0.76),
          )));
    }
  };
}
