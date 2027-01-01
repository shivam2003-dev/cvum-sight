/* Robot labs for the Dec 2026 AI and ML for Robotics paper (airob-p5.html).
   <div class="rlab" data-rlab="q1a"></div> becomes: an animation you step through, then practice with checking.
   No libraries. */
(() => {
  'use strict';
  const W = 640, H = 340, TAU = Math.PI * 2;
  const fx = (v, d = 2) => v.toFixed(d).replace('-', '−');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, f) => a + (b - a) * f;
  const ease = (f) => f * f * (3 - 2 * f);
  // the part of a step between a and b, as 0 to 1
  const part = (f, a, b) => ease(clamp((f - a) / (b - a)));
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  /* ---------- drawing ---------- */
  const C = {};
  let g;
  const text = (s, x, y, color = C.ink, align = 'center', size = 13, bold) => {
    g.font = `${bold ? '700 ' : ''}${size}px Inter, "Segoe UI", system-ui, sans-serif`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y);
  };
  const rect = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const box = (x, y, w, h, stroke, fill, r = 8, lw = 1.5) => {
    g.beginPath(); g.roundRect(x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  };
  const seg = (x1, y1, x2, y2, color, width = 2, dash) => {
    g.setLineDash(dash || []); g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]);
  };
  const dot = (x, y, color, r = 5) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const ring = (x, y, r, color, w = 2) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
  const arrow = (x1, y1, x2, y2, color, width = 2) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    seg(x1, y1, x2, y2, color, width);
    seg(x2, y2, x2 - 8 * Math.cos(a - 0.5), y2 - 8 * Math.sin(a - 0.5), color, width);
    seg(x2, y2, x2 - 8 * Math.cos(a + 0.5), y2 - 8 * Math.sin(a + 0.5), color, width);
  };
  const faded = (a, fn) => { const old = g.globalAlpha; g.globalAlpha = old * a; fn(); g.globalAlpha = old; };
  const pill = (s, x, y, color, on = true) => {
    g.font = '700 12px Inter, "Segoe UI", system-ui, sans-serif';
    const w = g.measureText(s).width + 18;
    box(x - w / 2, y - 12, w, 24, color, on ? color : C.paper, 12); text(s, x, y + 4, on ? '#fff' : color, 'center', 12, true);
  };
  // side view of the spraying robot. x = its centre, y = ground. roll = metres its wheels have turned
  function bot(x, y, { s = 1, color = C.blue, roll = 0, tilt = 0, alpha = 1, name = '' } = {}) {
    faded(alpha, () => {
      g.save(); g.translate(x, y); g.scale(s, s); g.rotate(tilt);
      box(-24, -32, 48, 21, C.ink, color, 6);                       // body
      box(-20, -44, 18, 13, C.ink, C.water, 4);                     // spray tank
      seg(-11, -44, -11, -52, C.ink, 3); dot(-11, -53, C.ink, 3);    // nozzle
      box(5, -41, 14, 9, C.ink, C.ink, 3); rect(13, -39, 6, 3, C.warm); // LiDAR head
      dot(13, -23, '#fff', 4); dot(14.5, -23, '#222', 2);            // eye
      for (const wx of [-14, 14]) {
        dot(wx, -8, C.ink, 8); dot(wx, -8, C.paper, 4.5);
        for (let k = 0; k < 3; k++) { const a = roll * 5 + (k * TAU) / 3; seg(wx, -8, wx + 7 * Math.cos(a), -8 + 7 * Math.sin(a), C.ink, 1.6); }
      }
      g.restore();
    });
    if (name) faded(Math.max(alpha, 0.8), () => text(name, x, y + 15, color, 'center', 12, true));
  }
  const plant = (x, y, color = C.good, s = 1) => {
    seg(x, y, x, y - 18 * s, color, 2.5);
    for (const [dx, dy] of [[-6, -14], [6, -14], [-5, -22], [5, -22], [0, -27]]) dot(x + dx * s, y + dy * s, color, 5 * s);
    box(x - 8 * s, y, 16 * s, 9 * s, null, C.soil, 2);
  };
  const spray = (x, y, f, up = true) => {
    const r = rng(7);
    for (let k = 0; k < 26; k++) {
      const a = (r() - 0.5) * 1.1, d = ((r() + f * 2) % 1) * 46;
      faded(0.85 * (1 - d / 60), () => dot(x + Math.sin(a) * d, y + (up ? -1 : 1) * Math.cos(a) * d, C.water, 2.4));
    }
  };
  const tank = (x, y, w, h, label = 'water tank') => { box(x, y, w, h, C.ink, C.water, 4); text(label, x + w / 2, y - 6, C.ink, 'center', 12); };

  /* ---------- the nine labs ----------
     steps: [seconds, caption(params)]. show(params, step, progress 0..1) draws one frame. */
  const LABS = {};

  /* Q1a: sort the sensors */
  const SENSORS = [['Wheel encoders', 'counts its own wheel turns', 0], ['IMU', 'feels its own tilt and acceleration', 0],
    ['Temperature sensor', 'measures its own battery', 0], ['LiDAR', 'measures distance to the tank outside', 1]];
  const SELF = 'The robot itself (proprioceptive)', OUT = 'The outside world (exteroceptive)';
  LABS.q1a = {
    title: 'Watch: where does each sensor look?',
    steps: [
      [5, () => 'Wheel encoders count how much the robot’s own wheels turn. They look at the robot itself, so: proprioceptive.'],
      [5, () => 'The IMU feels the robot’s own tilt and acceleration. Looks at itself, so: proprioceptive.'],
      [5, () => 'The temperature sensor measures the robot’s own battery. It sounds like "environment", but it is inside the robot: proprioceptive.'],
      [5, () => 'LiDAR sends a laser to the tank and times the echo. It looks outside, so: exteroceptive.'],
      [4, () => 'Answer: 3 proprioceptive (encoders, IMU, battery temperature) and 1 exteroceptive (LiDAR). Ask one question only: is it measuring me, or the world?'],
    ],
    show(p, i, f) {
      const gy = 200, bx = 210, s = 2.3, demo = part(f, 0, 0.6);
      seg(30, gy, 610, gy, C.line, 2); tank(545, 110, 60, 90);
      bot(bx, gy, { s, roll: i === 0 ? demo * 3 : 3, tilt: i === 1 ? Math.sin(demo * TAU * 2) * 0.06 : 0 });
      if (i === 0) { ring(bx - 32, gy - 18, 25, C.warm, 3); ring(bx + 32, gy - 18, 25, C.warm, 3); text(`ticks: ${Math.round(demo * 360)}`, bx, 30, C.warm, 'center', 15, true); }
      if (i === 1) { arrow(bx + 62, gy - 50, bx + 62 + 36 * Math.cos(demo * TAU * 2), gy - 50, C.warm, 3); text('tilt and push', bx, 30, C.warm, 'center', 15, true); }
      if (i === 2) {
        box(78, 70, 16, 84, C.ink, C.paper, 8); const t = demo * 54; rect(81, 146 - t, 10, t + 4, C.bad); dot(86, 156, C.bad, 12);
        seg(100, 150, bx - 52, gy - 50, C.bad, 2, [4, 4]); text(`battery ${Math.round(25 + demo * 15)} °C`, 86, 54, C.bad, 'center', 13, true);
      }
      if (i === 3) {
        const a = clamp(f / 0.3), b = clamp((f - 0.3) / 0.3), lx = bx + 44, ly = gy - 86;
        seg(lx, ly + 2, lerp(lx, 545, a), ly + 14 * a, C.warm, 3); if (f > 0.3) { dot(lerp(545, lx, b), ly + 14 * (1 - b), C.bad, 6); text('echo', 430, ly - 6, C.bad); }
      }
      [[SELF, 20, C.blue], [OUT, 330, C.warm]].forEach(([label, x, color]) => { box(x, 232, 290, 98, color, null); text(label, x + 145, 250, color, 'center', 13, true); });
      SENSORS.forEach(([name, , side], k) => {
        if (k > i) return;
        const q = k < i ? 1 : part(f, 0.6, 0.95), slot = side ? [475, 290] : [[95, 283], [235, 283], [165, 313]][k];
        pill(name, lerp(bx, slot[0], q), lerp(gy - 148, slot[1], q), side ? C.warm : C.blue);
      });
    },
    practice() {
      const all = [['Wheel encoder', 0], ['Gyroscope', 0], ['Battery voltage sensor', 0], ['Motor current sensor', 0], ['Arm joint-angle sensor', 0], ['Accelerometer', 0],
        ['Camera', 1], ['LiDAR', 1], ['Ultrasonic sensor', 1], ['GPS', 1], ['Radar', 1], ['Microphone', 1], ['Outside air temperature sensor', 1]];
      const set = shuffle(all).slice(0, 5);
      return {
        text: 'Sort these five sensors.',
        fields: set.map(([name, side]) => ({ label: name, options: ['proprioceptive', 'exteroceptive'], ans: side ? 'exteroceptive' : 'proprioceptive' })),
        work: set.map(([name, side]) => `${name}: ${side ? 'measures something outside, so exteroceptive' : 'measures the robot itself, so proprioceptive'}.`),
      };
    },
  };

  /* Q1b: follow the error through the pipeline */
  const STAGES = ['Perception', 'Localization', 'Mapping', 'Planning', 'Control'];
  LABS.q1b = {
    title: 'Watch: one slip, and the wrong plant gets sprayed',
    steps: [
      [6, () => 'Goal: spray plant 4, at x = 2.0 m. The soil is wet and the wheels slip. Encoders count 2.00 m but the robot really moved 1.50 m. The error is born here, in PERCEPTION.'],
      [5, () => 'Localization trusts the encoders. It believes x = 2.00 m (faint robot). Bad input, bad belief.'],
      [4, () => 'Mapping is fine. The plants really are where the map says. So the map is not the culprit.'],
      [4, () => 'Planning looks at the believed pose: "I am at plant 4, stop and spray." Good logic, wrong pose.'],
      [5, () => 'Control does as told and sprays. But the robot really stands at plant 3. Wrong plant gets wet.'],
      [6, () => 'The cure: LiDAR reads 58.50 m to the tank at 60 m, so x = 60 − 58.50 = 1.50 m. Localization corrects itself and the robot drives the missing 0.5 m.'],
    ],
    show(p, i, f) {
      const X = (m) => 60 + m * 165, gy = 178, drive = i ? 1 : part(f, 0.05, 0.9);
      seg(30, gy, 610, gy, C.line, 2); seg(40, 82, 600, 82, C.line, 1);
      for (let k = 1; k <= 6; k++) {
        const wet = i >= 4 && k === 3, want = i >= 3 && k === 4;
        plant(X(k * 0.5), 62, wet ? C.water : C.good); text(`plant ${k}`, X(k * 0.5), 96, want ? C.bad : C.mute, 'center', 12, want);
        if (i === 2) faded(Math.sin(f * 9) ** 2, () => ring(X(k * 0.5), 46, 23, C.good, 3));
      }
      if (i >= 3) text('target', X(2), 22, C.bad, 'center', 13, true);
      const end = i === 5 ? part(f, 0.7, 1) * 0.5 : 0, real = 1.5 * drive + end;
      const fix = i === 5 ? part(f, 0.4, 0.65) : 0;
      rect(X(0.4), gy, X(1.3) - X(0.4), 5, C.water); text('wet soil', X(0.85), gy + 18, C.water, 'center', 12);
      if (i >= 1) bot(X(lerp(2, 1.5, fix) + end), gy, { s: 1.25, color: C.bad, alpha: (i === 1 ? part(f, 0, 0.5) : 1) * 0.35, roll: 2 });
      bot(X(real), gy, { s: 1.25, roll: 2 * drive + end });
      if (i >= 1 && fix < 1) text('believed', X(2) + 46, gy - 24, C.bad, 'left', 12, true);
      text('real', X(real), gy + 18, C.blue, 'center', 12, true);
      if (i === 4) spray(X(1.5) - 14, gy - 66, f);
      if (i === 5 && f < 0.7) { seg(X(1.5) + 25, gy - 46, lerp(X(1.5) + 25, 620, clamp(f / 0.35)), gy - 46, C.warm, 3); text('LiDAR: 58.50 m to tank', 500, gy - 54, C.warm, 'center', 13, true); }
      text(`encoders say ${fx(2 * drive + end)} m`, 625, 208, C.bad, 'right', 13, true); text(`really ${fx(real)} m`, 625, 226, C.blue, 'right', 13, true);
      STAGES.forEach((name, k) => {
        const x = 14 + k * 124, now = i === k, hot = k <= i && k !== 2, good = i === 5 && f > 0.5, color = good ? C.good : k > i ? C.mute : hot ? C.bad : C.good;
        box(x, 250, 112, 44, color, k <= i ? `color-mix(in srgb, ${color} 16%, ${C.paper})` : null, 8, now ? 3.5 : 1.5); text(name, x + 56, 277, color, 'center', 13, true);
        if (k < 4) arrow(x + 113, 272, x + 123, 272, C.mute, 1.5);
      });
      if (i < 5) text('▲ error first enters here', 14, 314, C.bad, 'left', 13, true); else text('sensor cross-check repairs every later stage', 320, 314, C.good, 'center', 13, true);
    },
    practice() {
      const q = pick([
        ['Mud on the camera lens makes a healthy plant look diseased, so the robot sprays it.', 'Perception', 'The sensor data itself is wrong. Everything after it is misled.'],
        ['The left wheel slips, so the encoders over-count. Later the robot stops at the wrong plant.', 'Perception', 'Encoder counts are sensing. The pose is wrong only because the count was.'],
        ['All sensor readings are correct, but the filter trusts odometry too much and reports x = 12 m instead of 11 m.', 'Localization', 'Good readings went in, wrong pose came out.'],
        ['The stored map puts the pillar at 22 m. It really stands at 20 m.', 'Mapping', 'The map is wrong, even though sensing works.'],
        ['Pose and map are right, but the chosen route passes straight through the pillar.', 'Planning', 'Right inputs, bad route.'],
        ['The plan says stop at 10.0 m. The brakes react late and the robot stops at 10.4 m.', 'Control', 'The plan was right. Carrying it out failed.'],
      ]);
      return { text: q[0], fields: [{ label: 'First stage where the error enters', options: STAGES, ans: q[1] }], work: [`${q[1]}. ${q[2]}`, 'Trick: walk left to right along the pipeline and stop at the first stage whose output is wrong.'] };
    },
  };

  /* Q1c: droplets and short readings */
  const shots = (() => {
    const r = rng(23), out = [];
    while (out.length < 70) {
      const short = r() < 0.35, z = short ? -Math.log(1 - r()) * 1.3 + 0.35 : 5 + gauss(r) * 0.09;
      if (!short || z < 4.3) out.push({ z, short, y: r() });
    }
    return out;
  })();
  LABS.q1c = {
    title: 'Watch: a droplet fools the LiDAR',
    steps: [
      [4, () => 'No spray. The wall is 5 m away. Every beam reaches it, so every reading lands near 5 m.'],
      [5, () => 'Now the robot sprays. A droplet hangs in front and the beam bounces off it. The LiDAR reports 1.1 m. That is a SHORT reading.'],
      [6, () => 'Fire many beams. Each reading drops into the chart below. Two groups appear: a pile at 5 m, and a scatter of short ones.'],
      [5, () => 'The left part is p_short: an exponential curve, highest close to the robot and only below z* = 5 m. The peak on the right is p_hit.'],
      [6, () => `An AI/ML classifier learns which readings are droplets (too short, just after spraying) and drops them. Average range goes from ${fx(sum(shots.map((s) => s.z)) / shots.length)} m to ${fx(sum(shots.filter((s) => !s.short).map((s) => s.z)) / shots.filter((s) => !s.short).length)} m.`],
    ],
    show(p, i, f) {
      const X = (z) => 64 + z * 94, gy = 140, ly = 99, base = 308;
      seg(20, gy, 620, gy, C.line, 2); box(X(5), 46, 22, 94, C.ink, C.water, 3); text('tank, 5 m', X(5) + 11, 38, C.ink, 'center', 12);
      if (i >= 1) { const r = rng(5); for (let k = 0; k < 40; k++) faded(0.6, () => dot(X(0.45) + r() * 190 + Math.sin(f * 9 + k) * 4, 52 + ((r() * 80 + f * 40) % 84), C.water, 2.6)); }
      bot(40, gy, { s: 1.2, roll: 0 });
      const fire = (z, q, color) => { const e = lerp(64, X(z), clamp(q * 2)); seg(64, ly, e, ly, color, 3); if (q > 0.5) dot(X(z), lerp(ly, base - 6, ease(q * 2 - 1)), color, 5); };
      // chart, lined up with the picture above so a reading falls straight down
      const shown = i === 0 ? [] : i === 1 ? [] : shots.slice(0, i === 2 ? Math.floor(part(f, 0.05, 0.95) * 70) : 70), bins = {};
      const clean = i === 0 ? Math.floor(f * 6) : 6;
      for (let k = 0; k < clean; k++) rect(X(5) - 8, base - 5 - k * 5, 17, 4, C.good);
      shown.forEach((s) => {
        const b = s.short ? Math.floor(s.z / 0.2) : 24.5, n = (bins[b] = (bins[b] || 0) + 1), gone = i === 4 && s.short ? part(f, 0.3, 0.7) : 0;
        const x = s.short ? X(b * 0.2) : X(5) - 8, step = s.short ? 7 : 1.7;
        faded(1 - gone, () => rect(x, base - n * step - (s.short ? 0 : 30), 17, step - 0.7, s.short ? (i >= 3 ? C.bad : C.warm) : C.good));
      });
      seg(64, base, 600, base, C.ink, 1.5); for (let z = 0; z <= 5; z++) text(z + ' m', X(z), base + 16, C.mute, 'center', 12);
      text('how often each range was read', 66, 172, C.mute, 'left', 12);
      if (i === 0) fire(5, (f * 6) % 1, C.good);
      if (i === 1) { dot(X(1.1), ly, C.water, 7); fire(1.1, clamp(f * 1.5), C.bad); if (f > 0.34) text('blocked! 1.1 m', X(1.1) + 14, ly - 12, C.bad, 'left', 14, true); }
      if (i === 2 && f < 0.95) { const s = shots[Math.floor(part(f, 0.05, 0.95) * 69)]; seg(64, ly, X(s.z), ly, s.short ? C.bad : C.good, 3); dot(X(s.z), ly, s.short ? C.bad : C.good, 5); }
      if (i >= 3) {
        const a = i === 3 ? part(f, 0, 0.6) : 1 - part(f, 0.3, 0.7);
        faded(a, () => {
          g.strokeStyle = C.bad; g.lineWidth = 3; g.beginPath(); for (let z = 0.3; z < 4.95; z += 0.1) { const y = base - 50 * Math.exp(-(z - 0.3) / 1.3) - 3; z > 0.3 ? g.lineTo(X(z), y) : g.moveTo(X(z), y); } g.stroke();
          text('p_short: unexpected object in front', X(1.1), 236, C.bad, 'left', 14, true);
        });
        text('p_hit', X(5) - 16, 226, C.good, 'right', 14, true);
      }
      if (i === 4 && f > 0.1) pill('ML filter: reject droplets', 300, 196, C.blue);
    },
    practice() {
      const zs = +(3 + Math.random() * 4).toFixed(1), kind = pick(['short', 'hit', 'max', 'rand']);
      const z = { short: +(zs * (0.15 + Math.random() * 0.4)).toFixed(2), hit: +(zs + (Math.random() - 0.5) * 0.08).toFixed(2), max: 10, rand: +(zs + 1 + Math.random() * 1.5).toFixed(2) }[kind];
      const name = { hit: 'correct hit (p_hit)', short: 'short reading (p_short)', max: 'max range (p_max)', rand: 'random (p_rand)' };
      return {
        text: `The map says the wall is z* = ${zs} m away. The sensor noise is about 0.05 m and its maximum range is 10 m. It reads ${z} m. Which part of the beam model explains this best?`,
        fields: [{ label: 'Component', options: Object.values(name), ans: name[kind] }],
        work: [{ short: `${z} is far below ${zs}: something stood in the way. Short reading.`, hit: `${z} is within noise of ${zs}. Correct hit.`, max: 'Exactly the maximum range: no echo came back. Max range.', rand: `${z} is beyond the wall but not the maximum. Only the random part covers that.` }[kind]],
      };
    },
  };

  /* Q2: three beams at a flat wall */
  const beams = ({ d, z, a, s }) => [-a, 0, a].map((deg) => { const c = Math.cos((deg * Math.PI) / 180), zs = d / c, e = z - zs; return { deg, zs, e, L: Math.exp((-e * e) / (2 * s * s)), gap: d - z * c }; });
  const P2 = { d: 5.04, z: 5, a: 12, s: 0.1 };
  const deg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '°';
  LABS.q2a = {
    title: 'Watch: same three beams, two different questions',
    steps: [
      [4, () => 'The robot fires three beams. All three report 5.00 m. Put a dot where each beam ends.'],
      [4, () => 'Zoom in near the tank face (x = 5.04 m). No dot touches it: the middle one is 0.04 m short, the side ones 0.149 m short.'],
      [6, () => 'LIKELIHOOD FIELD asks: how close is each end point to the nearest obstacle? Dark = near the wall = high score. It looks only at the dots, never at the path of the beam.'],
      [6, () => 'CORRELATION asks: does my small map match the stored map? Each dot fills a grid cell. Compare it with the wall’s cells. With 0.25 m cells, 1 of 3 match here.'],
      [5, () => 'Exam line. Likelihood field: distance from end point to nearest obstacle. Correlation: overlap of local map and stored map.'],
    ],
    show(p, i, f) {
      const B = beams(P2), X = (m) => 52 + m * 58, Y = (m) => 170 - m * 58, k = P2.z * (i ? 1 : part(f, 0.1, 0.9));
      const wx = X(5.04); rect(wx, 50, 12, 240, C.water); seg(wx, 50, wx, 290, C.ink, 2.5); text('tank face', wx, 40, C.ink, 'center', 12);
      B.forEach((b) => { const t = (b.deg * Math.PI) / 180, ex = X(k * Math.cos(t)), ey = Y(k * Math.sin(t)); seg(66, 170, ex, ey, C.warm, 2.5); dot(ex, ey, C.bad, 5); text(deg(b.deg), X(2.7), Y(2.7 * Math.sin(t)) - 8, C.ink, 'center', 12); });
      dot(52, 170, C.blue, 15); seg(52, 170, 70, 170, C.ink, 4); text('robot, from above', 64, 205, C.blue, 'center', 12, true);
      if (i < 1) return;
      // zoom: 4.75 m to 5.25 m
      const a = i === 1 ? part(f, 0, 0.4) : 1, Z = (x) => 400 + (x - 4.75) * 460;
      faded(a, () => {
        seg(wx, 90, 398, 50, C.mute, 1, [4, 4]); seg(wx, 250, 398, 300, C.mute, 1, [4, 4]);
        box(398, 50, 232, 250, C.mute, C.paper, 4); text('zoomed in', 514, 42, C.mute, 'center', 12);
        if (i === 2 || i === 4) for (let x = 4.75; x < 5.04; x += 0.01) faded(0.75 * Math.exp(-((5.04 - x) ** 2) / 0.016), () => rect(Z(x), 51, 5, 248, C.blue));
        if (i === 3) {
          rect(Z(5), 51, 114, 248, `color-mix(in srgb, ${C.blue} 25%, ${C.paper})`); seg(Z(5), 50, Z(5), 300, C.ink, 1, [3, 3]);
          text('cells before 5.0', 457, 68, C.mute, 'center', 12); text('wall’s cells', 572, 68, C.blue, 'center', 12, true);
        }
        seg(Z(5.04), 50, Z(5.04), 300, C.ink, 3); text('5.04', Z(5.04), 314, C.ink, 'center', 12);
        [2, 1, 0].forEach((j, row) => {
          const b = B[j], ex = Z(5.04 - b.gap), y = 105 + row * 70, v = part(f, 0.2 + row * 0.2, 0.4 + row * 0.2);
          if (i === 3) {
            const ok = 5.04 - b.gap >= 4.9999, cx = ok ? Z(5) : Z(4.75) + 1;
            faded(v, () => { box(cx + 3, y - 24, 108, 48, ok ? C.good : C.bad, `color-mix(in srgb, ${ok ? C.good : C.bad} 30%, ${C.paper})`, 3); text(ok ? '✓ match' : '✗ no match', cx + 57, y + 20, ok ? C.good : C.bad, 'center', 12, true); });
          } else {
            const q = i === 1 ? part(f, 0.4, 0.8) : 1; seg(ex, y, lerp(ex, Z(5.04), q), y, C.bad, 2.5);
            faded(q, () => text(`${fx(b.gap, j === 1 ? 2 : 3)} m`, Z(5.04) + 8, y + 4, C.bad, 'left', 13, true));
            if (i === 2) faded(v, () => ring(ex, y, 11, C.good, 3));
          }
          dot(ex, y, C.bad, 6); text(deg(b.deg), 406, y - 10, C.mute, 'left', 12);
        });
      });
    },
    practice() {
      const q = pick([
        ['"How near is the end of each beam to any obstacle on the map?"', 'Likelihood field'], ['"If I follow the ray on the map from my pose, what range should I get, and how far off is the reading?"', 'Beam'],
        ['"Lay my small local map over the stored map. How many cells agree?"', 'Correlation'], ['"I saw a corner at some distance and angle. Does that fit the corner on the map?"', 'Feature (landmark)'],
        ['A pre-computed table of distance-to-nearest-wall is looked up for each end point.', 'Likelihood field'], ['It has four parts: hit, short, max and random.', 'Beam'],
      ]);
      const a = pick([8, 10, 15, 20]), d = +(3 + Math.random() * 3).toFixed(2), z = +(d - 0.02 - Math.random() * 0.08).toFixed(2), gap = d - z * Math.cos((a * Math.PI) / 180);
      return {
        text: `1) Which model asks this: ${q[0]}  2) A wall is at x = ${d} m. A beam at ${a}° reads ${z} m. How far is its end point from the wall?`,
        fields: [{ label: 'Model', options: ['Beam', 'Likelihood field', 'Correlation', 'Feature (landmark)'], ans: q[1] }, { label: 'Distance (m)', ans: gap, tol: 0.006 }],
        work: [`${q[1]} model.`, `End point x = ${z} × cos ${a}° = ${fx(d - gap, 3)}. Distance = ${d} − ${fx(d - gap, 3)} = ${fx(gap, 3)} m.`],
      };
    },
  };

  LABS.q2b = {
    title: 'Watch: score each beam, then multiply',
    params: P2,
    steps: [
      ...[0, 1, 2].map((k) => [7, (p) => {
        const b = beams(p)[k];
        return `Beam ${deg(b.deg)}. Expected: z* = ${p.d} / cos ${p.a && b.deg ? p.a : 0}° = ${fx(b.zs, 4)} m. Error: ${p.z} − ${fx(b.zs, 4)} = ${fx(b.e, 4)} m. Likelihood: exp(−e² / 2σ²) = ${fx(b.L, 4)}.` + (k === 2 ? ' Same as the first one, because the wall is symmetric.' : '');
      }]),
      [6, (p) => { const B = beams(p); return `Beams are independent, so multiply: ${B.map((b) => fx(b.L, 4)).join(' × ')} = ${fx(B[0].L * B[1].L * B[2].L, 4)}.`; }],
    ],
    show(p, i, f) {
      const B = beams(p), U = 300 / p.d, X = (m) => 46 + m * U, Y = (m) => 150 - m * U, k = Math.min(i, 2), b = B[k], t = (b.deg * Math.PI) / 180;
      rect(X(p.d), 40, 12, 225, C.water); seg(X(p.d), 40, X(p.d), 265, C.ink, 2.5); text(`wall, ${p.d} m`, X(p.d), 30, C.ink, 'center', 12);
      if (i < 3) {
        const q = part(f, 0.02, 0.3), m = part(f, 0.35, 0.55), cs = [Math.cos(t), Math.sin(t)];
        seg(46, 150, X(b.zs * cs[0] * q), Y(b.zs * cs[1] * q), C.blue, 2, [6, 5]);
        if (q > 0.95) ring(X(b.zs * cs[0]), Y(b.zs * cs[1]), 8, C.blue, 2.5);
        if (m > 0) { seg(46, 150, X(p.z * cs[0] * m), Y(p.z * cs[1] * m), C.warm, 3.5); dot(X(p.z * cs[0] * m), Y(p.z * cs[1] * m), C.warm, 5); }
        text('expected z* (from map)', 30, 288, C.blue, 'left', 13, true); text('measured z (from LiDAR)', 30, 308, C.warm, 'left', 13, true);
      } else B.forEach((q) => { const r = (q.deg * Math.PI) / 180; seg(46, 150, X(p.z * Math.cos(r)), Y(p.z * Math.sin(r)), C.warm, 3); });
      dot(46, 150, C.blue, 14); seg(46, 150, 64, 150, C.ink, 4);
      // bell curve of error
      const M = Math.max(4 * p.s, 1.2 * Math.max(...B.map((q) => Math.abs(q.e)))), E = (e) => 520 + (e / M) * 100, V = (v) => 140 - v * 92;
      seg(415, 140, 625, 140, C.ink, 1.5); seg(520, 140, 520, 44, C.line, 1, [3, 3]); text('error 0', 520, 156, C.mute, 'center', 12); text('score', 420, 52, C.mute, 'left', 12);
      g.strokeStyle = C.good; g.lineWidth = 2.5; g.beginPath(); for (let n = -50; n <= 50; n++) { const e = (n / 50) * M, y = V(Math.exp((-e * e) / (2 * p.s * p.s))); n > -50 ? g.lineTo(E(e), y) : g.moveTo(E(e), y); } g.stroke();
      if (i < 3 && f > 0.6) { const q = part(f, 0.6, 0.85), y = lerp(140, V(b.L), q); seg(E(b.e), 140, E(b.e), y, C.bad, 2.5); dot(E(b.e), y, C.bad, 6); text(fx(lerp(0, b.L, q), 4), E(b.e) - 10, y - 6, C.bad, 'right', 14, true); }
      // table
      ['beam', 'z*', 'error', 'score'].forEach((h, c) => text(h, 404 + c * 58, 186, C.mute, 'left', 12));
      B.forEach((q, r) => {
        if (r > i) return;
        const y = 206 + r * 20, on = (s) => r < i || f > s; text(deg(q.deg), 404, y, C.ink, 'left', 13);
        if (on(0.3)) text(fx(q.zs, 3), 462, y, C.blue, 'left', 13); if (on(0.55)) text(fx(q.e, 3), 520, y, C.warm, 'left', 13); if (on(0.85)) text(fx(q.L, 4), 578, y, C.bad, 'left', 13, true);
      });
      if (i === 3) { let v = 1; B.forEach((q, n) => { if (f > 0.15 + n * 0.22) v *= q.L; }); rect(408, 284, 220, 14, C.line); rect(408, 284, 220 * v, 14, C.bad); text(`combined = ${fx(v, 4)}`, 408, 320, C.bad, 'left', 17, true); }
    },
    practice() {
      const d = +(3 + Math.random() * 3).toFixed(2), params = { d, z: +(d + (Math.random() - 0.7) * 0.1).toFixed(2), a: pick([8, 10, 12]), s: pick([0.1, 0.15, 0.2]) }, B = beams(params);
      return {
        params, text: `Flat wall at x = ${params.d} m. Beams at −${params.a}°, 0°, +${params.a}° all read ${params.z} m. σ = ${params.s} m. Find the values.`,
        fields: [{ label: 'z* of a side beam (m)', ans: B[0].zs, tol: 0.003 }, { label: 'Score of the middle beam', ans: B[1].L, tol: 0.01 }, { label: 'Score of a side beam', ans: B[0].L, tol: 0.012 }, { label: 'Combined likelihood', ans: B[0].L ** 2 * B[1].L, tol: 0.012 }],
        work: B.slice(0, 2).map((b) => `${b.deg ? 'Side' : 'Middle'}: z* = ${fx(b.zs, 4)}, e = ${fx(b.e, 4)}, score ${fx(b.L, 4)}.`).concat(`Combined = ${fx(B[0].L, 4)}² × ${fx(B[1].L, 4)} = ${fx(B[0].L ** 2 * B[1].L, 4)}.`),
      };
    },
  };

  /* Q3a: drift, and the four labels */
  const AXES = [['Environment', ['static', 'dynamic']], ['Robots', ['single', 'multiple']], ['Start', ['local', 'global']], ['Control', ['passive', 'active']]];
  LABS.q3a = {
    title: 'Watch: drift grows, LiDAR pulls it back',
    steps: [
      [4, () => 'The robot starts at the dock, x = 0, and knows it. So we never search the whole aisle. We only keep track: POSITION TRACKING (local).'],
      [7, () => 'Top lane: encoders only. Say the wheels over-count by 10%. After 40 real metres the robot believes 44 m: 4 m off, which is 8 plants. The hill is its belief, and it gets wider.'],
      [7, () => 'Bottom lane: same slip, but every 10 m it checks the LiDAR range to the tank (x = 60 − range). The belief snaps back and becomes narrow again. Predict, correct, repeat: a Bayes filter.'],
      [3, () => 'Label 1. Only the robot moves. Aisle, pillar and tank stay put: STATIC environment.'],
      [3, () => 'Label 2. One robot: SINGLE.'],
      [3, () => 'Label 3. Start pose known: LOCAL. (Unknown start would be global.)'],
      [4, () => 'Label 4. Localization only watches the sensors. It does not steer the robot to see better: PASSIVE. Full answer: static, single, local, passive.'],
    ],
    show(p, i, f) {
      const X = (m) => 36 + m * 9.5, lanes = [[104, 1], [222, 2]];
      lanes.forEach(([y, k]) => {
        if (k > Math.max(i, 1) && i < 3) return;
        const q = i < k ? 0 : i === k ? part(f, 0.02, 0.95) : 1, x = 40 * q, since = k === 1 ? x : x < 1 ? x : x % 10 || (q === 1 ? 0 : 0), belief = x + 0.1 * since, sd = 0.5 + since * (k === 1 ? 0.06 : 0.09);
        seg(X(0), y, X(60), y, C.line, 2); rect(X(0) - 20, y - 22, 16, 22, C.soil); tank(X(60), y - 34, 18, 34, 'tank'); rect(X(20) - 3, y - 12, 6, 12, C.mute);
        for (let m = 2; m < 60; m += 2) dot(X(m), y + 6, C.good, 2);
        g.fillStyle = C.bad; g.beginPath(); g.moveTo(X(belief - 4 * sd), y); for (let n = -40; n <= 40; n++) { const u = n / 10; g.lineTo(X(belief + u * sd), y - Math.min(58, 40 / (0.35 + sd * 0.65)) * Math.exp((-u * u) / 2)); } faded(0.45, () => g.fill());
        bot(X(x), y, { s: 0.8, roll: x }); seg(X(belief), y, X(belief), y - 64, C.bad, 2); text(`believes ${fx(belief, 1)}`, X(belief) + (belief > 32 ? -5 : 5), y - 56, C.bad, belief > 32 ? 'right' : 'left', 12, true); text(`real ${fx(x, 1)}`, X(x), y + 20, C.blue, 'center', 12, true);
        if (k === 2 && i >= 2 && x > 5 && (since < 1.4 || q === 1)) seg(X(x) + 14, y - 30, X(60), y - 30, C.warm, 2.5);
        text(k === 1 ? 'encoders only' : 'encoders + LiDAR', X(60), y - 54, k === 1 ? C.bad : C.good, 'right', 13, true);
      });
      AXES.forEach(([name, opts], k) => {
        const on = i >= k + 3, x = 84 + k * 157, now = i === k + 3;
        faded(on ? 1 : 0.35, () => { box(x - 72, 256, 144, 70, now ? C.warm : C.line, null, 8, now ? 3 : 1.5); text(name, x, 273, C.ink, 'center', 12, true); opts.forEach((o, n) => pill(o, x - 34 + n * 68, 302, n ? C.mute : C.good, on && !n)); });
      });
    },
    practice() {
      const q = pick([
        ['One delivery robot is switched on at an unknown spot in a busy mall. It only listens to its sensors while it follows its route.', [1, 0, 1, 0], 'People move, one robot, unknown start, localization does not steer.'],
        ['One vacuum robot is picked up and put in another room of an empty house. It turns on purpose to find a corner it can recognise.', [0, 0, 1, 1], 'Nothing else moves, one robot, pose lost (kidnapped, so global), it moves in order to localize.'],
        ['Six robots start from known chargers in a crowded hospital and share their poses. Localization only watches.', [1, 1, 0, 0], 'People move, many robots, known start, no steering by localization.'],
        ['Two robots inspect an empty tunnel from known starts. Each takes small detours just to see markers better.', [0, 1, 0, 1], 'Nothing else moves, two robots, known start, detours are made for localization.'],
        ['One robot mows an empty field at night from its known dock. Localization just runs in the background.', [0, 0, 0, 0], 'The same four labels as the exam question.'],
      ]);
      return { text: q[0], fields: AXES.map(([name, opts], k) => ({ label: name, options: opts, ans: opts[q[1][k]] })), work: [q[2], `Answer: ${AXES.map(([, o], k) => o[q[1][k]]).join(', ')}.`] };
    },
  };

  /* Q3b: choose the cell size */
  LABS.q3b = {
    title: 'Watch: how small should the cells be?',
    params: { c: 0.25, L: 60, tol: 0.25 },
    controls: [['c', 'Cell size (m)', [0.1, 0.25, 0.5, 1]]],
    hint: 'Change the cell size, then press Play. 0.5 m uses up the whole ±0.25 m. 0.1 m is safer but needs 600 cells.',
    steps: [
      [3, (p) => `Cut the aisle into cells of ${p.c} m. We zoom in on 2 metres of it.`],
      [7, (p) => `The robot drives. Grid localization can only answer "cell centre", so the answer (red) jumps from centre to centre while the robot moves smoothly.`],
      [5, (p) => `Worst case: the robot stands right at a cell edge. Rounding error = half a cell = ${p.c} / 2 = ${fx(p.c / 2, 3)} m.`],
      [6, (p) => `Budget: ±${p.tol} m. Rounding alone uses ${fx(p.c / 2, 3)} m. ` + (p.c / 2 < p.tol - 1e-9 ? `${fx(p.tol - p.c / 2, 3)} m is left for noise and slip. Good.` : p.c / 2 > p.tol + 1e-9 ? 'Over budget. Too coarse!' : 'Nothing is left for noise or slip. Too coarse!')],
      [5, (p) => `Cost: ${p.L} / ${p.c} = ${Math.round(p.L / p.c)} cells to update each step. In one dimension that is ${p.L / p.c <= 1000 ? 'tiny, so the computer does it easily' : 'still fine'}. Two deciding factors: accuracy and computation.`],
    ],
    show(p, i, f) {
      const X = (m) => 32 + (m - 10) * 288, gy = 138, c = p.c, n = Math.round(2 / c), cut = i ? 1 : part(f, 0, 0.9);
      const x = i === 1 ? 10.02 + part(f, 0.02, 0.95) * 1.55 : i === 0 ? 10.02 : 11.0001, cell = Math.floor((x - 10) / c + 1e-6), mid = 10 + (cell + 0.5) * c;
      for (let k = 0; k <= n; k++) if (k / n <= cut + 1e-9) seg(X(10 + k * c), gy, X(10 + k * c), gy + 40, C.ink, 1);
      seg(X(10), gy, X(12), gy, C.ink, 2); seg(X(10), gy + 40, X(10 + 2 * cut), gy + 40, C.ink, 1);
      if (i >= 1) { rect(X(10 + cell * c), gy + 1, c * 288, 38, `color-mix(in srgb, ${C.bad} 28%, ${C.paper})`); dot(X(mid), gy + 20, C.bad, 6); text(`answer: ${fx(mid, 3)} m`, X(mid), gy + 58, C.bad, 'center', 13, true); }
      if (i >= 2) { faded(0.35, () => rect(X(11 - p.tol), 20, p.tol * 2 * 288, 20, C.good)); text(`allowed: ±${p.tol} m`, X(11), 34, C.ink, 'center', 13, true); }
      bot(X(x), gy, { s: 1.35, roll: x }); text(`real ${fx(x)} m`, X(x) - 42, gy - 42, C.blue, 'right', 13, true);
      if (i >= 1) { seg(X(x), gy + 20, X(mid), gy + 20, C.bad, 3.5); text(`error now ${fx(Math.abs(mid - x), 3)} m`, 620, 70, C.bad, 'right', 13, true); }
      if (i >= 3) {
        const q = i === 3 ? part(f, 0, 0.7) : 1, full = 560, max = Math.max(p.tol, c / 2), used = (c / 2 / max) * full, bad = c / 2 >= p.tol - 1e-9;
        rect(40, 228, (p.tol / max) * full, 22, `color-mix(in srgb, ${C.good} 30%, ${C.paper})`); rect(40, 228, used * q, 22, bad ? C.bad : C.warm);
        text(`rounding uses ${fx(c / 2, 3)} of ${p.tol} m`, 48, 244, C.ink, 'left', 13, true); text(bad ? '✗ no margin' : '✓ margin left', 600, 222, bad ? C.bad : C.good, 'right', 14, true);
      }
      if (i === 4) {
        const N = Math.round(p.L / c), q = Math.floor(part(f, 0, 0.9) * N), cols = 100, w = 5.6;
        for (let k = 0; k < q && k < 1000; k++) rect(40 + (k % cols) * w, 262 + Math.floor(k / cols) * 6, w - 1.2, 4.6, C.blue);
        text(`${q} cells`, 600, 335, C.blue, 'right', 14, true);
      }
    },
    practice() {
      const params = { L: pick([20, 40, 50, 80]), c: pick([0.1, 0.2, 0.25, 0.5]), tol: pick([0.1, 0.15, 0.2, 0.25, 0.3]) }, ok = params.c / 2 < params.tol - 1e-9;
      return {
        params, text: `Aisle ${params.L} m, cells of ${params.c} m, required accuracy ±${params.tol} m.`,
        fields: [{ label: 'Number of cells', ans: params.L / params.c, tol: 0.5 }, { label: 'Worst rounding error (m)', ans: params.c / 2, tol: 0.0006 }, { label: 'Any margin left for noise?', options: ['yes', 'no'], ans: ok ? 'yes' : 'no' }],
        work: [`Cells = ${params.L} / ${params.c} = ${Math.round(params.L / params.c)}.`, `Worst error = ${params.c} / 2 = ${fx(params.c / 2, 3)} m. Compare with ${params.tol}: ${ok ? 'some margin is left' : 'nothing is left, choose smaller cells'}.`],
      };
    },
  };

  /* Q4: particle filter */
  const P4 = { x: [4, 9, 15], move: 5, slip: 0.5, z: 6, mark: 20, r: [0.35, 0.62, 0.91] };
  const pf = (p) => {
    const x = p.x.map((v) => v + p.move + p.slip), ze = x.map((v) => Math.abs(p.mark - v)), d = ze.map((v) => Math.abs(p.z - v)), w = d.map((v) => 1 / (1 + 0.5 * v)), tot = sum(w), n = w.map((v) => v / tot);
    const cum = [n[0], n[0] + n[1], 1], sel = p.r.map((v) => cum.findIndex((c) => v <= c));
    return { x, ze, d, w, tot, n, cum, sel, est: sum(sel.map((k) => x[k])) / 3, mean: sum(n.map((v, k) => v * x[k])) };
  };
  const tone = () => [C.blue, C.warm, C.pink];
  const newPF = () => {
    for (;;) {
      const x = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 3).sort((a, b) => a - b);
      const p = { ...P4, x, move: pick([3, 4, 5]), slip: pick([0.2, 0.5]), z: pick([4, 5, 6, 7, 8]), r: [0, 0, 0].map(() => +(0.03 + Math.random() * 0.94).toFixed(2)) }, q = pf(p);
      if (x[1] - x[0] > 2 && x[2] - x[1] > 2 && p.r.every((v) => q.cum.every((c) => Math.abs(v - c) > 0.02))) return p;
    }
  };
  const wf = (p, q) => q.n.map((v, k) => `${fx(v, 4)} × ${fx(q.x[k], 1)}`).join(' + ');
  LABS.q4a = {
    title: 'Watch: three guesses, one sensor reading, one answer',
    params: P4,
    steps: [
      [5, (p) => `1. MOVE. Each robot is one guess (particle) of where the real one is. Add ${p.move} m of driving and ${p.slip} m of slip to every guess: ${p.x.map((v, k) => `${v} → ${fx(pf(p).x[k], 1)}`).join(', ')}.`],
      [5, (p) => `2. EXPECT. Ask each guess: if you were right, how far is the pillar at ${p.mark}? Answers: ${pf(p).ze.map((v) => fx(v, 1)).join(', ')} m.`],
      [6, (p) => `3. WEIGH. The real reading is ${p.z} m. Weight = 1 / (1 + 0.5 × gap). Small gap, big weight: ${pf(p).w.map((v) => fx(v, 4)).join(', ')}. Watch the robots grow and shrink.`],
      [5, (p) => `4. NORMALISE. Divide by the total ${fx(pf(p).tot, 4)}: ${pf(p).n.map((v) => fx(v, 4)).join(', ')}. Now they fill a strip from 0 to 1. That strip is the roulette wheel, rolled flat.`],
      [8, (p) => `5. SPIN. Drop each random number on the strip. ${p.r.map((v, k) => `${v} lands in P${pf(p).sel[k] + 1}`).join(', ')}.`],
      [6, (p) => { const q = pf(p); return `6. ESTIMATE. New guesses: ${q.sel.map((k) => fx(q.x[k], 1)).join(', ')}. Average = ${fx(q.est, 2)} m. That is the robot’s answer.`; }],
    ],
    show(p, i, f) {
      const q = pf(p), col = tone(), X = (m) => 34 + m * 22.4, gy = [56, 104, 152], mv = i ? 1 : part(f, 0.05, 0.9);
      gy.forEach((y) => seg(X(0), y, X(26), y, C.line, 1.5)); rect(X(p.mark) - 5, 14, 10, 142, C.mute); text(`pillar ${p.mark}`, X(p.mark), 168, C.ink, 'center', 12);
      const last = i === 5 ? part(f, 0, 0.5) : 0;
      p.x.forEach((v, k) => {
        const x = lerp(v, q.x[k], mv), size = i < 2 ? 0.8 : lerp(0.8, 0.45 + 0.75 * q.w[k] / Math.max(...q.w), i === 2 ? part(f, 0.5, 0.95) : 1), keep = q.sel.includes(k);
        if (i === 1) { const e = lerp(x, p.mark, part(f, 0.05 + k * 0.25, 0.3 + k * 0.25)); seg(X(x), gy[k] - 30, X(e), gy[k] - 30, col[k], 2.5); }
        if (i === 2) { const way = q.x[k] <= p.mark ? 1 : -1, e = x + way * p.z; seg(X(x), gy[k] - 30, X(lerp(x, e, part(f, 0, 0.35))), gy[k] - 30, C.good, 3); if (f > 0.35) seg(X(e), gy[k] - 30, X(p.mark), gy[k] - 30, C.bad, 3, [4, 3]); }
        if (i < 5) { bot(X(x), gy[k], { s: size, color: col[k], roll: x }); text(`P${k + 1}`, 16, gy[k] - 8, col[k], 'center', 13, true); }
        else faded(1 - last * (keep ? 1 : 0.9), () => bot(X(x), gy[k], { s: size, color: col[k] }));
      });
      if (i === 2) text(`green: real reading ${p.z} m.  red: gap`, 320, 12, C.ink, 'center', 12);
      if (i === 5) {
        faded(last, () => q.sel.forEach((k, n) => bot(X(q.x[k]), gy[n], { s: 0.8, color: col[k] })));
        if (f > 0.55) { const e = X(q.est); seg(e, 10, e, 160, C.good, 3); pill(`average ${fx(q.est, 2)} m`, e < 90 ? 90 : e, 12, C.good); }
      }
      // working, one column per step
      const head = ['', 'new x', 'expects', 'gap', 'weight', 'share', 'running total'], cx = [34, 70, 140, 216, 282, 362, 440], need = [0, 0, 1, 2, 2, 3, 3];
      head.forEach((h, c) => i >= need[c] && text(h, cx[c], 190, C.mute, 'left', 12));
      q.x.forEach((v, k) => {
        const y = 208 + k * 18, row = [`P${k + 1}`, fx(v, 1), fx(q.ze[k], 1), fx(q.d[k], 1), fx(q.w[k], 4), fx(q.n[k], 4), fx(q.cum[k], 4)];
        row.forEach((s, c) => (i > need[c] || (i === need[c] && (c === 0 || f > (c === 3 ? 0.35 : 0.3 + k * 0.2)))) && text(s, cx[c], y, c === 0 ? col[k] : C.ink, 'left', 13, c === 0 || need[c] === i));
      });
      if (i >= 3) {
        const L = 40, S = 560, q3 = i === 3 ? part(f, 0.2, 0.9) : 1; let a = 0;
        q.n.forEach((v, k) => { const w = Math.min(v, Math.max(0, q3 - a)) * S; rect(L + a * S, 292, w, 24, col[k]); if (w > 30) text(`P${k + 1}`, L + a * S + w / 2, 309, '#fff', 'center', 13, true); a += v; });
        text('0', L, 332, C.mute, 'center', 12); text('1', L + S, 332, C.mute, 'center', 12);
        if (i >= 4) p.r.forEach((v, k) => {
          const t = i === 4 ? part(f, k * 0.32, k * 0.32 + 0.26) : 1; if (t <= 0) return;
          const wob = i === 4 ? Math.sin(t * 18) * (1 - t) * 0.3 : 0, x = L + clamp(v + wob) * S, y = lerp(268, 290, t);
          g.fillStyle = C.ink; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y - 11); g.lineTo(x + 6, y - 11); g.fill();
          text(String(v), x, y - 15, C.ink, 'center', 13, true); if (t === 1) text(`→P${q.sel[k] + 1}`, x, 332, col[q.sel[k]], 'center', 13, true);
        });
      }
    },
    practice() {
      const params = newPF(), q = pf(params);
      return {
        params, text: `Particles at ${params.x.join(', ')}. Robot drives ${params.move} m with +${params.slip} m slip, then reads ${params.z} m to the pillar at 20. P = 1 / (1 + 0.5 × gap). r = ${params.r.join(', ')}.`,
        fields: [...q.n.map((v, k) => ({ label: `Normalised weight P${k + 1}`, ans: v, tol: 0.006 })), ...params.r.map((v, k) => ({ label: `r = ${v} picks`, options: ['P1', 'P2', 'P3'], ans: `P${q.sel[k] + 1}` })), { label: 'Position estimate (m)', ans: q.est, tol: 0.06 }],
        work: q.x.map((v, k) => `P${k + 1}: x' = ${fx(v, 1)}, expects ${fx(q.ze[k], 1)}, gap ${fx(q.d[k], 1)}, weight ${fx(q.w[k], 4)}, normalised ${fx(q.n[k], 4)}, running total ${fx(q.cum[k], 4)}.`).concat(`Picked: ${q.sel.map((k) => 'P' + (k + 1)).join(', ')}. Average ${fx(q.est, 2)} m.`),
      };
    },
  };

  const cloud = (() => { const r = rng(41); return Array.from({ length: 70 }, () => [gauss(r), r()]); })();
  LABS.q4b = {
    title: 'Watch: weighted mean is a balance point',
    params: P4,
    steps: [
      [6, (p) => { const q = pf(p); return `Hang each particle on a plank. Bigger weight, bigger block. The plank balances at the weighted mean: ${wf(p, q)} = ${fx(q.mean)} m.`; }],
      [6, (p) => { const q = pf(p); return `After resampling every copy counts the same (1/3 each): ${q.sel.map((k) => fx(q.x[k], 1)).join(', ')}. The balance point is now ${fx(q.est)} m.`; }],
      [5, (p) => { const q = pf(p); return `Gap: ${fx(Math.abs(q.est - q.mean))} m. Both use the same guesses, but resampling picks by chance, and 3 draws are very few. With hundreds of particles the two come close. We still resample, to put particles where the robot probably is.`; }],
      [8, () => 'What if there is no LiDAR? Top: particles only move, so each step adds noise and the cloud keeps spreading. Bottom: LiDAR weighs and resamples after each move, so the cloud stays tight. (Illustration.)'],
    ],
    show(p, i, f) {
      const q = pf(p), col = tone(), X = (m) => 34 + m * 22.4;
      if (i < 3) {
        const now = i ? q.est : q.mean, from = i ? q.mean : sum(q.x) / 3, at = i === 2 ? q.est : lerp(from, now, part(f, 0.35, 0.85)), tilt = clamp((now - at) * 0.035, -0.12, 0.12), px = X(at), py = 190;
        g.save(); g.translate(px, py); g.rotate(tilt); g.translate(-px, -py);
        rect(X(0), py - 4, X(26) - X(0), 8, C.soil);
        const stack = {};
        (i ? q.sel : [0, 1, 2]).forEach((k) => {
          const w = i ? 1 / 3 : q.n[k], s = 28 + w * 72, h = (stack[k] || 0), y = py - 4 - h, drop = i < 2 ? (1 - part(f, 0, 0.3)) * -60 : 0; stack[k] = h + s * 0.62 + 2;
          box(X(q.x[k]) - s / 2, y - s * 0.62 + drop, s, s * 0.62, C.ink, col[k], 5); text(fx(w, 2), X(q.x[k]), y - s * 0.31 + 5 + drop, '#fff', 'center', 13, true);
          if (!h) bot(X(q.x[k]), y - (i ? q.sel.filter((v) => v === k).length : 1) * (s * 0.62 + 2) + drop, { s: 0.7, color: col[k] });
        });
        g.restore();
        g.fillStyle = C.ink; g.beginPath(); g.moveTo(px, py + 5); g.lineTo(px - 15, py + 34); g.lineTo(px + 15, py + 34); g.fill();
        for (let m = 0; m <= 25; m += 5) text(m + ' m', X(m), 250, C.mute, 'center', 12); seg(X(0), 234, X(26), 234, C.line, 1.5);
        text(`balance at ${fx(at)} m`, clamp(px, 90, 550), 276, C.ink, 'center', 15, true);
        if (i >= 1) { seg(X(q.mean), 226, X(q.mean), 242, C.good, 3); text('before', X(q.mean), 222, C.good, 'center', 12, true); }
        if (i === 2) { const t = part(f, 0, 0.5); seg(X(q.mean), 296, lerp(X(q.mean), X(q.est), t), 296, C.bad, 4); text(`gap ${fx(Math.abs(q.est - q.mean))} m`, (X(q.mean) + X(q.est)) / 2, 318, C.bad, 'center', 15, true); }
        return;
      }
      const T = part(f, 0, 0.97) * 5, x = 1 + T * 8;
      [[120, 0], [270, 1]].forEach(([y, lidar]) => {
        const U = (m) => 30 + m * 11.6, since = T - Math.floor(T), sd = lidar ? 0.5 + 0.7 * (T >= 5 ? 0 : since) : 0.3 + 2.1 * Math.sqrt(T);
        seg(30, y, 610, y, C.line, 2); rect(U(49), y - 50, 14, 50, C.water); cloud.forEach(([n, h]) => faded(0.6, () => dot(U(clamp(x + n * sd, 0, 50)), y - 52 - h * 26, lidar ? C.good : C.bad, 3.5)));
        if (lidar && since < 0.25 && T > 0.9) seg(U(x) + 12, y - 33, U(49), y - 33, C.warm, 3);
        bot(U(x), y, { s: 0.9, roll: x }); text(lidar ? 'with LiDAR: cloud stays tight' : 'no LiDAR: cloud spreads', 34, y + 20, lidar ? C.good : C.bad, 'left', 14, true); text(`typical spread ±${fx(sd, 1)} m`, 610, y + 20, C.ink, 'right', 13);
      });
    },
    practice() {
      const params = newPF(), q = pf(params), n = q.n.map((v) => +v.toFixed(4)), mean = sum(n.map((v, k) => v * q.x[k]));
      return {
        params, text: `After the move the particles are at ${q.x.map((v) => fx(v, 1)).join(', ')} with normalised weights ${n.map((v) => fx(v, 4)).join(', ')}. Resampling picked ${q.sel.map((k) => 'P' + (k + 1)).join(', ')}.`,
        fields: [{ label: 'Weighted mean (m)', ans: mean, tol: 0.03 }, { label: 'Mean after resampling (m)', ans: q.est, tol: 0.03 }, { label: 'No LiDAR: the spread', options: ['grows', 'stays the same', 'shrinks'], ans: 'grows' }],
        work: [`Weighted: ${wf(params, q)} = ${fx(mean)} m.`, `Resampled: (${q.sel.map((k) => fx(q.x[k], 1)).join(' + ')}) / 3 = ${fx(q.est)} m.`, 'Without LiDAR there are only motion updates, so uncertainty grows.'],
      };
    },
  };

  /* ---------- player and practice box ---------- */
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
  const button = (txt, fn, cls = '') => { const b = el('button', 'rl-btn ' + cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const readColors = () => {
    const css = getComputedStyle(document.documentElement);
    Object.assign(C, { ink: css.getPropertyValue('--ink').trim(), paper: css.getPropertyValue('--paper').trim(), mute: '#5c735c', line: '#a9bda9', blue: '#2563b8', warm: '#b9570b', good: '#2c7d32', bad: '#c62f2f', pink: '#a8327a', water: '#4a9fd0', soil: '#8a6a48' });
  };

  function mount(host) {
    const lab = LABS[host.dataset.rlab];
    if (!lab) return;
    let params = { ...lab.params }, at = -1, f = 0, raf = 0, last = 0, speed = 1, seen = -2;
    const canvas = el('canvas'), ctx = canvas.getContext('2d'), say = el('p', 'rl-say'), dots = el('div', 'rl-dots'), stage = el('div', 'rl-stage'), bar = el('div', 'rl-bar');
    canvas.width = W * 2; canvas.height = H * 2; ctx.scale(2, 2);
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', lab.title + '. Each step is described in the text below.');
    say.setAttribute('aria-live', 'polite'); stage.append(canvas);

    const draw = () => {
      g = ctx; readColors(); g.clearRect(0, 0, W, H); g.globalAlpha = 1; g.lineCap = 'round';
      lab.show(params, Math.max(at, 0), at < 0 ? 0 : f);
      if (seen !== at) { seen = at; say.textContent = at < 0 ? 'Press Play, or go one step at a time.' : lab.steps[at][1](params); [...dots.children].forEach((d, k) => { d.classList.toggle('on', k <= at); k === at ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); }); }
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = at >= lab.steps.length - 1 && f >= 1 ? '↻ Play again' : '▶ Play'; };
    // one = stop at the end of this step
    const run = (one) => {
      cancelAnimationFrame(raf); last = 0; play.textContent = '❚❚ Pause';
      let held = 0;
      const frame = (now) => {
        const dt = last ? Math.min((now - last) / 1000, 0.1) * speed : 0; last = now;
        const secs = lab.steps[at][0];
        if (f < 1) f = calm.matches ? 1 : Math.min(1, f + dt / (secs * 0.62)); else held += dt;
        draw();
        // hold the finished picture long enough to read the caption
        if (f >= 1 && (one || (at === lab.steps.length - 1))) return stop();
        if (f >= 1 && held > Math.max(secs * 0.38, lab.steps[at][1](params).length / 32)) { at++; f = 0; held = 0; }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const go = (k, one = true) => { at = clamp(k, 0, lab.steps.length - 1); f = 0; seen = -2; run(one); };
    const play = button('▶ Play', () => { if (raf) return stop(); if (at < 0 || (at === lab.steps.length - 1 && f >= 1)) go(0, false); else run(false); }, 'main');
    lab.steps.forEach((s, k) => { const d = button(String(k + 1), () => go(k)); d.className = 'rl-dot'; d.setAttribute('aria-label', `Step ${k + 1}`); dots.append(d); });
    const pace = el('select'); [['Slow', 0.5], ['Normal speed', 1], ['Fast', 2]].forEach(([n, v]) => pace.append(new Option(n, v, v === 1, v === 1))); pace.setAttribute('aria-label', 'Speed'); pace.addEventListener('change', () => (speed = +pace.value));
    bar.append(play, button('‹ Back', () => go(at - 1)), button('Next step ›', () => go(at + 1)), dots, pace);

    const mode = el('p', 'rl-mode'), back = button('Back to exam numbers', () => load(lab.params, false));
    const pickers = {};
    const load = (next, mine) => { stop(); params = { ...next }; at = -1; f = 0; seen = -2; mode.replaceChildren(); if (mine) mode.append(el('span', '', 'Showing your practice numbers. '), back); Object.entries(pickers).forEach(([id, s]) => { if (![...s.options].some((o) => +o.value === params[id])) s.append(new Option(params[id], params[id])); s.value = params[id]; }); stop(); draw(); };
    host.append(el('p', 'rl-title', lab.title));
    (lab.controls || []).forEach(([id, label, opts]) => {
      const s = el('select'), l = el('label', 'rl-pick', label + ' '); opts.forEach((o) => s.append(new Option(o, o))); s.value = params[id]; pickers[id] = s;
      s.addEventListener('change', () => { params[id] = +s.value; go(0, false); }); l.append(s); host.append(l);
    });
    host.append(stage, el('p', 'rl-swipe', '← Swipe the picture sideways, or turn the phone →'), bar, mode, say); if (lab.hint) host.append(el('p', 'rl-hint', lab.hint));

    /* practice */
    const box = el('div', 'rl-practice'), body = el('form', 'rl-form'), score = el('span', 'rl-score');
    let right = 0, tried = 0;
    const fresh = () => {
      const q = lab.practice(); let counted = false;
      const grid = el('div', 'rl-fields'), result = el('p', 'rl-result'), work = el('ul', 'rl-work'); work.hidden = true; result.setAttribute('role', 'status');
      const rows = q.fields.map((fd) => {
        const l = el('label', '', fd.label), mark = el('b', 'rl-mark'); let input;
        if (fd.options) { input = el('select'); input.append(new Option('choose…', '')); fd.options.forEach((o) => input.append(new Option(o, o))); } else { input = el('input'); input.type = 'text'; input.inputMode = 'decimal'; input.autocomplete = 'off'; input.placeholder = 'your answer'; }
        l.append(mark, input); grid.append(l);
        return { fd, input, mark };
      });
      const reveal = () => { work.hidden = false; };
      body.replaceChildren(el('p', 'rl-q', q.text), grid, result, work);
      body.onsubmit = (e) => {
        e.preventDefault(); let ok = 0;
        if (rows.some((r) => !r.input.value.trim())) { result.textContent = 'Fill every box first. A guess is fine.'; return; }
        rows.forEach(({ fd, input, mark }) => {
          const v = input.value.trim(), good = fd.options ? v === fd.ans : Math.abs(parseFloat(v.replace('−', '-').replace(',', '.')) - fd.ans) <= fd.tol; if (good) ok++;
          mark.textContent = good ? ' ✓' : ' ✗'; mark.className = 'rl-mark ' + (good ? 'good' : 'bad');
        });
        if (!counted) { counted = true; tried++; if (ok === rows.length) right++; score.textContent = `First-try score: ${right} / ${tried}`; }
        result.textContent = ok === rows.length ? 'All correct!' : `${ok} of ${rows.length} correct. Fix the ✗ ones, or look at the working.`;
      };
      const check = el('button', 'rl-btn main', 'Check'), acts = el('div', 'rl-bar'); check.type = 'submit';
      acts.append(check, button('Show working', () => { work.replaceChildren(...q.work.map((t) => el('li', '', t))); reveal(); }));
      if (q.params) acts.append(button('▶ Watch it solved', () => { load(q.params, true); go(0, false); host.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); }));
      acts.append(button('New question', fresh));
      body.append(acts);
    };
    const head = el('p', 'rl-title', 'Now you try '); head.append(score); box.append(head, body); host.append(box);
    fresh(); load(lab.params || {}, false);
    // do not keep animating off screen
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && raf) stop(); }).observe(stage);
  }
  document.querySelectorAll('[data-rlab]').forEach(mount);
  // a jump link opens the closed box it points to
  const openHash = () => { const d = location.hash.startsWith('#lab-') && document.getElementById(location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView(); } };
  addEventListener('hashchange', openHash); openHash();
  window.__rlab = { LABS, pf, beams, P2, P4, frame(ctx, k, i, f, p) { g = ctx; readColors(); g.lineCap = 'round'; LABS[k].show(p || LABS[k].params, i, f); } }; // for checks
})();
