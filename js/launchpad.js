// Draw the Blueprint story in design coordinates. One unit of position is one beat.
const inks = {
  caseBack: '#133469',
  binding: '#3278ba',
  edge: '#87deff',
  paperTop: '#1a5596',
  paperMid: '#143e79',
  paperFoot: '#102c58',
  rule: '#87cfff3d',
  margin: '#87eeffad',
  hole: '#081a34',
  ring: '#082347',
  hatch: '#a3ebff88',
  graph: '#acf4ff',
  graphite: '#c5f6ff',
  filament: '#ffc075',
  socketLine: '#86e5fb',
  aura: '#68e7ff77',
  pencil: '#5edcfa',
  pencilBright: '#dcfdff',
  pencilShade: '#227ec4',
  pencilBand: '#4181b2',
  deck: '#124282',
  deckLight: '#2a72ac',
  deckShade: '#091d46',
  hullEdge: '#609cd3',
  hullShade: '#89d8f8',
};
export function createLaunchpad(canvas, transfer) {
  let c = canvas.getContext('2d');
  const { sin, cos, PI, abs, pow } = Math;
  const tau = PI * 2;
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const ease = (t) => 1 - pow(1 - clamp(t), 3);
  // Reuse the Launchpad acceleration and braking profile between key poses.
  function smooth(t) {
    const u = clamp(t);
    return u * u * (3 - 2 * u);
  }
  const seed = (i) => (((sin(i * 722.401) * 3171.5) % 1) + 1) % 1;
  function fill(style) {
    c.fillStyle = style;
    c.fill();
  }
  function stroke(style, width = 1) {
    c.strokeStyle = style;
    c.lineWidth = width;
    c.stroke();
  }
  function disc(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    fill(color);
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    disc(x, y, r, g);
  }
  function path(points, close = false) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
  }
  function linear(x, y, X, Y, colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function rect(x, y, w, h, color, r = 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(color);
  }
  function poly(points, color) {
    path(points, true);
    fill(color);
  }
  function backdrop() {
    // Graduated grid and drafting marks from the Blueprint study.
    c.save();
    const mask = c.createRadialGradient(320, 279, 94, 320, 279, 313);
    mask.addColorStop(0, '#3e9ce752');
    mask.addColorStop(0.8, '#55c5ff28');
    mask.addColorStop(1, '#55c5ff00');
    for (let i = -15; i <= 15; i++) {
      const x = 320 + i * 20,
        y = 280 + i * 20,
        w = i % 4 === 0 ? 1.6 : 0.75;
      line(
        [
          [x, 0],
          [x, 560],
        ],
        mask,
        w,
      );
      line(
        [
          [0, y],
          [640, y],
        ],
        mask,
        w,
      );
    }
    for (const x of [60, 580])
      for (const y of [58, 491]) {
        line(
          [
            [x - 9, y],
            [x + 9, y],
          ],
          '#98edff99',
          1.4,
        );
        line(
          [
            [x, y - 9],
            [x, y + 9],
          ],
          '#98edff99',
          1.4,
        );
      }
    c.restore();
  }
  // Draw the grid and stationery once at the fixed 640 × 560 design resolution.
  const cache = new Map();
  function cached(name, draw) {
    let surface = cache.get(name);
    if (!surface) {
      surface = document.createElement('canvas');
      surface.width = canvas.width;
      surface.height = canvas.height;
      const parent = c;
      c = surface.getContext('2d');
      c.setTransform(surface.width / 640, 0, 0, surface.height / 560, 0, 0);
      c.lineJoin = c.lineCap = 'round';
      try {
        draw();
      } finally {
        c = parent;
      }
      cache.set(name, surface);
    }
    c.drawImage(surface, 0, 0, 640, 560);
  }
  function oval(x, y, w, h, col) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    fill(col);
  }
  function line(points, col, w = 1) {
    path(points);
    stroke(col, w);
  }
  function spark(x, y, r, col) {
    poly(
      [
        [x, y - r],
        [x + r * 0.2, y - r * 0.19],
        [x + 0.8 * r, y],
        [x + r * 0.2, y + r * 0.19],
        [x, y + r],
        [x - r * 0.2, y + r * 0.19],
        [x - 0.8 * r, y],
        [x - r * 0.2, y - r * 0.19],
      ],
      col,
    );
  }
  function segment(points, q, col, w = 2) {
    if (q <= 0) return;
    const n = points.length - 1,
      k = clamp(q) * n,
      i = Math.min(n - 1, Math.floor(k)),
      f = k - i;
    const [a, b] = points[i],
      [x, y] = points[i + 1];
    const tip = [a + (x - a) * f, b + (y - b) * f];
    line([...points.slice(0, i + 1), tip], col, w);
    return tip;
  }
  function trace(points, q, ink, width) {
    if (q <= 0) return points[0];
    if (q >= 1) {
      line(points, ink, width);
      return points[points.length - 1];
    }
    const lengths = points.slice(1).map(([x, y], j) => Math.hypot(x - points[j][0], y - points[j][1]));
    let left = q * lengths.reduce((a, b) => a + b, 0);
    for (let j = 0; j < lengths.length; j++) {
      if (left <= lengths[j]) return segment(points, (j + left / lengths[j]) / lengths.length, ink, width);
      left -= lengths[j];
    }
    return points[points.length - 1];
  }
  function notebook() {
    // A clothbound sketchbook, ruled paper and brass binding.
    c.save();
    c.translate(326, 288);
    c.rotate(-0.16);
    rect(-197, -202, 396, 422, inks.caseBack, 23);
    rect(-193, -210, 388, 418, inks.binding, 18);
    rect(-185, -210, 374, 407, inks.edge, 12);
    rect(
      -184,
      -219,
      373,
      410,
      linear(-180, -175, 185, 190, [inks.paperTop, inks.paperMid, inks.paperFoot]),
      11,
    );
    c.save();
    c.clip();
    for (let j = -23; j < 24; j++) {
      rect(-186, j * 14, 380, 1, inks.rule);
      rect(j * 14, -220, 1, 415, inks.rule);
    }
    rect(-144, -219, 1.4, 410, inks.margin);
    c.restore();
    for (let j = 0; j < 14; j++) {
      const y = -190 + j * 27;
      disc(-165, y, 6, inks.hole);
      rect(-209, y - 3, 46, 8, inks.ring, 5);
      rect(-208, y - 5, 45, 4, '#ffbd6c', 3);
    }
    for (let j = 0; j < 6; j++) rect(-127, 120 + j * 7, 36 + seed(j) * 44, 2, inks.hatch);
    line(
      [
        [87, 134],
        [95, 122],
        [104, 144],
        [120, 108],
        [129, 135],
        [150, 123],
      ],
      inks.graph,
      2,
    );
    c.restore();
  }
  function outline() {
    c.beginPath();
    c.moveTo(-49, 123);
    c.bezierCurveTo(-49, 72, -123, 66, -123, -27);
    c.bezierCurveTo(-123, -186, 123, -186, 123, -27);
    c.bezierCurveTo(123, 66, 49, 72, 49, 123);
    c.closePath();
  }
  function bulbStroke() {
    const sketch = [[-49, 123]];
    function curve(a, b, d) {
      const start = sketch[sketch.length - 1];
      for (let i = 1; i <= 30; i++) {
        const q = i / 30,
          s = 1 - q;
        sketch.push(
          [0, 1].map((j) => s ** 3 * start[j] + 3 * s * s * q * a[j] + 3 * s * q * q * b[j] + q ** 3 * d[j]),
        );
      }
    }
    curve([-49, 72], [-123, 66], [-123, -27]);
    curve([-123, -186], [123, -186], [123, -27]);
    curve([123, 66], [49, 72], [49, 123]);
    return sketch;
  }
  const sketch = bulbStroke();
  function drawPencil(p) {
    c.save();
    c.translate(320, 230);
    let tip = trace(sketch, p / 0.45, inks.graphite, 4);
    if (p > 0.45)
      tip = trace(
        [
          [49, 123],
          [20, 122],
          [33, 12],
          [0, 39],
          [-33, 12],
          [-20, 122],
          [-46, 125],
        ],
        (p - 0.45) / 0.2,
        inks.filament,
        3,
      );
    if (p > 0.65) {
      const thread = [];
      for (let j = 0; j < 5; j++) {
        const x = j % 2 ? 46 : -46;
        thread.push([x, 125 + j * 12], [-x, 125 + j * 12]);
      }
      thread.push([29, 177], [0, 199], [-29, 177]);
      tip = trace(thread, (p - 0.65) / 0.22, inks.socketLine, 4);
    }
    c.restore();
    return tip;
  }
  function lamp() {
    c.save();
    c.translate(320, 230);
    glow(0, -30, 202, inks.aura);
    for (let j = 0; j < 13; j++) {
      const a = PI * 0.83 + (j * PI * 1.34) / 12;
      const r = 175 + 5 * sin(j * 3);
      line(
        [
          [cos(a) * 149, -21 + sin(a) * 149],
          [cos(a) * r, -21 + sin(a) * r],
        ],
        '#ef8b32',
        5,
      );
      line(
        [
          [cos(a) * 149, -22 + sin(a) * 149],
          [cos(a) * r, -22 + sin(a) * r],
        ],
        '#ffe476',
        2,
      );
    }
    outline();
    fill(linear(-112, -32, 107, 61, ['#fffade', '#ffd959', '#ffb03c', '#f06923']));
    stroke('#a5542b', 5);
    glow(0, -39, 128, '#fffbe5fc');
    line(
      [
        [-18, 129],
        [-30, 4],
        [-12, 19],
        [0, 4],
        [15, 19],
        [30, 4],
        [18, 129],
      ],
      '#9e4626',
      4,
    );
    outline();
    stroke('#ffe493', 6);
    c.beginPath();
    c.arc(0, -21, 103, 3.23, 4.17);
    stroke('#fffed7ac', 10);
    for (let j = 0; j < 3; j++) spark(67 + j * 11, -53 + j * 18, 6, '#fff8b4');
    oval(0, 176, 33, 24, '#48283a');
    for (let j = 0; j < 5; j++) {
      rect(
        -55 + j * 2,
        121 + j * 12,
        110 - j * 4,
        15,
        linear(-54, 0, 48, 0, ['#794041', '#ffd078', '#bd733f', '#5c3143']),
        7,
      );
      stroke('#693439', 2);
    }
    c.restore();
  }
  function inventor(p) {
    c.translate(320, 280);
    c.scale(0.95, 0.95);
    c.translate(-320, -280);
    cached('book', notebook);
    let tip = [-29, 177];
    if (p < 0.87) tip = drawPencil(p);
    else cached('drawing', () => drawPencil(1));
    if (p > 1) {
      c.save();
      c.globalAlpha *= smooth(p - 1);
      cached('lamp', lamp);
      c.restore();
      // Let the highlight travel along the glass through the end of the lighting beat.
      if (p > 1.45 && p < 2) {
        const sweep = (p - 1.45) / 0.55,
          a = 3.23 + 0.94 * smooth(sweep);
        const x = 320 + 103 * cos(a),
          y = 209 + 103 * sin(a);
        c.save();
        c.globalAlpha *= sin(PI * sweep);
        glow(x, y, 45, '#ffef9ddd');
        spark(x, y, 21, '#ffffff');
        c.restore();
      }
    }
    // Lift clear of the page before resting alongside it.
    const rest = smooth((p - 0.87) / 0.13);
    c.save();
    c.translate(
      320 + tip[0] + (226 - tip[0]) * rest,
      230 + tip[1] + (193 - tip[1]) * rest - 36 * sin(PI * rest),
    );
    c.rotate(0.32 + 0.81 * (1 - rest));
    c.scale(0.72 + 0.28 * rest, 0.72 + 0.28 * rest);
    rect(-12, -230, 24, 200, inks.pencil, 2);
    rect(-10, -230, 6, 200, inks.pencilBright);
    rect(6, -230, 6, 200, inks.pencilShade);
    rect(-12, -255, 24, 27, '#f78e77', 7);
    rect(-12, -236, 24, 25, inks.pencilBand);
    for (let j = 0; j < 3; j++) rect(-12, -233 + j * 8, 24, 2, '#f8e5ae');
    poly(
      [
        [-12, -30],
        [12, -30],
        [0, 0],
      ],
      '#f7cca0',
    );
    poly(
      [
        [-4, -10],
        [4, -10],
        [0, 0],
      ],
      '#35263a',
    );
    c.restore();
  }
  // Each rocket carries a product mark.
  const products = [
    ['Yggdrasil', '#60f2d4', '#168e98', '#103960'],
    ['Payroll', '#ffcb70', '#f17a49', '#7a3458'],
    ['Orders', '#a7cdff', '#8b7aff', '#493790'],
  ];
  function local(x, y, scale, draw, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  function mark(i, x, y, size, ink) {
    local(x, y, size / 40, () => {
      if (i === 0) {
        line(
          [
            [0, -13],
            [0, 16],
          ],
          ink,
          4,
        );
        line(
          [
            [-16, 0],
            [-16, 5],
            [0, 14],
            [16, 5],
            [16, 0],
          ],
          ink,
          4,
        );
        for (const [x, y] of [
          [-16, -4],
          [16, -4],
          [0, -14],
        ])
          disc(x, y, 6, ink);
      } else if (i === 1) {
        for (let j = 0; j < 4; j++) {
          const h = [13, 22, 17, 33][j];
          rect(-19 + 10 * j, 16 - h, 7, h, ink, 3);
        }
      } else {
        line(
          [
            [0, -20],
            [18, -10],
            [18, 10],
            [0, 20],
            [-18, 10],
            [-18, -10],
            [0, -20],
          ],
          ink,
          3.6,
        );
        line(
          [
            [-18, -10],
            [0, 0],
            [18, -10],
          ],
          ink,
          3.6,
        );
        line(
          [
            [0, 0],
            [0, 19],
          ],
          ink,
          3.6,
        );
        line(
          [
            [-9, -15],
            [9, -5],
            [9, 2],
          ],
          ink,
          3,
        );
      }
    });
  }
  function shipped(x, y, q, r = 22) {
    if (q <= 0) return;
    local(x, y, r / 22, () => {
      c.globalAlpha *= clamp(q * 4);
      disc(0, 1, 25, '#172439');
      disc(0, 0, 21, '#7affcc');
      segment(
        [
          [-10, 0],
          [-3, 7],
          [11, -8],
        ],
        ease(q),
        '#103741',
        5,
      );
    });
  }
  function ring(x, y, rx, ry, angle, col, w) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, tau);
    stroke(col, w);
  }
  function launchpad(t) {
    const f = smooth(t / 0.28);
    local(320, 215 + 234 * f, 0.54 + 0.46 * f, () => {
      oval(0, 12, 170, 53, inks.deckShade);
      oval(0, 0, 170, 52, inks.deckLight);
      oval(0, 0, 161, 47, inks.deck);
      for (let j = 1; j <= 3; j++) ring(0, 0, 45 * j, 13 * j, 0, '#ffe7ad', 2);
      glow(0, -14, 143, '#ffa443aa');
    });
    for (const i of [0, 2, 1]) {
      const side = i - 1,
        appeared = smooth((t - 0.13 - 0.035 * i) / 0.17);
      if (!appeared) continue;
      const q = clamp((t - 0.3 - abs(side) * 0.055 - 0.026 * i) / 0.58);
      const u = smooth(q),
        base = 320 + side * 86,
        dx = side * 124 * u * u,
        dy = (273 - abs(side) * 102) * u;
      const x = base + dx,
        y = 383 - dy + 34 * (1 - appeared),
        [, hi, mid, lo] = products[i];
      c.save();
      c.globalAlpha *= appeared;
      c.save();
      c.globalAlpha *= smooth(q / 0.24);
      c.beginPath();
      c.moveTo(base, 434);
      c.quadraticCurveTo(base, y + (434 - y) / 2, x, y);
      stroke(mid + '74', 29);
      stroke(hi, 12);
      stroke('#fff2cf', 4);
      for (let j = 1; j < 18; j++) {
        const v = j / 18;
        disc(
          base + dx * v * v + sin(j * 6.2 + i * 17) * 20,
          434 + (y - 434) * v,
          2 + seed(i * 10 + j) * 4,
          hi,
        );
      }
      c.restore();
      local(
        x,
        y,
        0.62 + 0.38 * u,
        () => {
          c.save();
          c.globalAlpha *= smooth(q / 0.15);
          glow(0, 64, 68, '#ffad49bf');
          poly(
            [
              [-15, 47],
              [0, 99 + 5 * sin(q * 55)],
              [15, 47],
            ],
            '#ff8337',
          );
          poly(
            [
              [-10, 51],
              [0, 81],
              [10, 51],
            ],
            '#fffacd',
          );
          c.restore();
          for (const d of [-1, 1])
            poly(
              [
                [d * 18, -4],
                [d * 44, 23],
                [d * 46, 57],
                [d * 19, 39],
              ],
              mid,
            );
          rect(-20, 37, 40, 16, lo, 5);
          rect(-17, 48, 34, 6, hi, 3);
          c.beginPath();
          c.moveTo(-23, 37);
          c.quadraticCurveTo(-43, -36, 0, -82);
          c.quadraticCurveTo(43, -36, 23, 37);
          c.closePath();
          fill(linear(-32, 0, 30, 0, [inks.hullShade, '#fffcf0', inks.hullEdge]));
          stroke(hi, 2);
          c.save();
          c.clip();
          rect(-40, -85, 80, 42, mid);
          rect(-40, -50, 80, 5, hi);
          rect(-40, 25, 80, 9, mid);
          c.restore();
          disc(0, -9, 23, lo);
          stroke(hi, 3);
          mark(i, 0, -9, 29, '#fffde9');
        },
        Math.atan2(2 * dx, 434 - y),
      );
      shipped(x + 43, y + 25, (q - 0.76) / 0.24, 19);
      c.restore();
    }
    const smoke = smooth((t - 0.3) / 0.34);
    if (!smoke) return;
    for (let j = 0; j < 24; j++) {
      const x = 320 + (seed(j) - 0.5) * (160 + 150 * smoke),
        y = 440 - 37 * seed(j + 78) * smoke;
      disc(
        x,
        y,
        (9 + seed(j + 1) * 23) * smoke,
        linear(x, y - 24, x, y + 25, ['#fff4d8', '#f3cea4', '#b1879c']),
      );
    }
  }
  return function render(position) {
    c.setTransform(canvas.width / 640, 0, 0, canvas.height / 560, 0, 0);
    c.clearRect(0, 0, 640, 560);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    cached('sky', backdrop);
    const finish = Math.max(0, position - 2);
    const out = smooth(finish / (transfer * 0.77));
    if (!finish) {
      c.save();
      inventor(position);
      c.restore();
    } else if (out < 1) {
      c.save();
      c.globalAlpha = 1 - smooth(out);
      c.translate(320, 205);
      c.scale(1 - 0.46 * out, 1 - 0.46 * out);
      c.translate(-320, -205);
      cached('litBook', () => inventor(2));
      c.restore();
    }
    if (finish > 0) {
      const next = clamp((finish - transfer * 0.67) / (1 - transfer * 0.67));
      const bridge = out * (1 - smooth(next / 0.2));
      if (bridge > 0) {
        c.save();
        c.globalAlpha = bridge;
        glow(320, 205, 175, '#ffb237fa');
        disc(320, 205, 40, '#fff1ab');
        spark(320, 205, 62, '#fffef0');
        c.restore();
      }
      if (next > 0) {
        c.save();
        c.globalAlpha = smooth(next / 0.15);
        launchpad(next);
        c.restore();
      }
    }
  };
}
