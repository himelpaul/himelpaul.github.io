// Design and code © 2026 Himel Paul, himelpaul.github.io. All rights reserved. See LICENSE.
// Education: a robot that follows a line. The line runs through five points, and three can be dragged.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const road = document.getElementById('road'), tape = road.querySelector('.tape'), rover = road.querySelector('.rover');
  const eyes = [...road.querySelectorAll('.eyes circle')];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const NOSE = 26, SPEED = 118; // from the middle of the robot to its sensors, and how far it drives in a second
  const points = [{ x: -0.02, y: 0.62 }, { x: 0.22, y: 0.26 }, { x: 0.5, y: 0.74 }, { x: 0.78, y: 0.28 }, { x: 1.02, y: 0.56 }];
  let W = 0, H = 0, line = [], robot = null, hurry = 0; // hurry: 1 right after a tap on the floor, then back to 0

  // A smooth curve through the points. `line` holds its height at every pixel across.
  function draw() {
    const at = points.map((p) => [p.x * W, p.y * H]);
    let d = `M${at[0]}`;
    line = [];
    for (let i = 0; i < at.length - 1; i++) {
      const [a, b] = [at[i], at[i + 1]], mid = (a[0] + b[0]) / 2;
      d += `C${mid} ${a[1]} ${mid} ${b[1]} ${b}`;
      for (let t = 0; t <= 1; t += 0.01) {
        const u = 1 - t;
        const x = u ** 3 * a[0] + 3 * u * t * mid + t ** 3 * b[0];
        const y = (u ** 3 + 3 * u * u * t) * a[1] + (3 * u * t * t + t ** 3) * b[1];
        line[Math.max(0, Math.round(x))] = y;
      }
    }
    for (let x = 0; x < line.length; x++) line[x] ??= line[x - 1] ?? at[0][1];
    tape.setAttribute('d', d);
    handles.forEach((h, i) => { h.style.transform = `translate(${at[i + 1][0]}px, ${at[i + 1][1]}px)`; });
  }
  const height = (x) => line[clamp(Math.round(x), 0, line.length - 1)];

  function stand() {
    const { x, y, turn } = robot;
    rover.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(turn * 180 / Math.PI).toFixed(1)})`);
    // The sensor over the line lights up.
    const off = (height(x + Math.cos(turn) * NOSE) - (y + Math.sin(turn) * NOSE)) / 5;
    eyes.forEach((e, i) => e.classList.toggle('on', Math.abs(i - 2 - clamp(off, -2, 2)) < 0.75));
  }
  function drive(dt) {
    hurry = Math.max(0, hurry - dt / 1.6);
    dt *= 1 + 1.8 * hurry;
    // It looks a little ahead on the line and steers toward it.
    const ahead = robot.x + 36, want = Math.atan2(height(ahead) - robot.y, 36);
    robot.turn += clamp(want - robot.turn, -4.2 * dt, 4.2 * dt);
    robot.x += Math.cos(robot.turn) * SPEED * dt;
    robot.y += Math.sin(robot.turn) * SPEED * dt;
    if (robot.x > W + 44) robot = { x: -44, y: height(0), turn: 0 };
  }

  const handles = points.slice(1, -1).map((p, i) => {
    const h = Object.assign(document.createElement('button'), { type: 'button' });
    const move = (y) => { p.y = clamp(y, 0.2, 0.8); draw(); if (calm) { robot.y = height(robot.x); stand(); } };
    h.setAttribute('aria-label', `Bend the line at point ${i + 1} of 3, with the up and down arrow keys`);
    h.addEventListener('pointerdown', (e) => { if (e.isPrimary && !e.button) h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', (e) => { if (h.hasPointerCapture(e.pointerId)) move((e.clientY - road.getBoundingClientRect().top) / H); });
    h.addEventListener('keydown', (e) => {
      const way = { ArrowUp: -0.08, ArrowDown: 0.08 }[e.key];
      if (way) { e.preventDefault(); move(p.y + way); }
    });
    return h;
  });
  road.append(...handles);

  new ResizeObserver(() => {
    if (!road.clientWidth) return;
    W = road.clientWidth;
    H = road.clientHeight;
    draw();
    robot ??= { x: calm ? W / 2 : -44, y: height(calm ? W / 2 : 0), turn: 0 };
    stand();
  }).observe(road);

  if (calm) return;
  road.addEventListener('click', (e) => { if (!e.target.closest('button')) hurry = 1; });
  let going = 0, last = 0;
  const frame = (now) => {
    drive(Math.min(0.032, (now - last) / 1000));
    last = now;
    stand();
    going = requestAnimationFrame(frame);
  };
  new IntersectionObserver((es) => {
    cancelAnimationFrame(going);
    if (!es.at(-1).isIntersecting) return;
    last = performance.now();
    going = requestAnimationFrame(frame);
  }).observe(road);
})();
