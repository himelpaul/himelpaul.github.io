// Design and code © 2026 Himel Paul, himelpaul.github.io. All rights reserved. See LICENSE.
// The landing: every skill floats around the name and photo. Skills used in the same job
// or project are joined by a line, and light up together when one of them is touched.
// Skills and letters can be pulled and let go. Scrolling draws the skills into the photo.
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 860px)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  const hero = $('hero'), slot = $('slot'), photo = $('photo'), list = $('skills');
  const words = [...hero.querySelectorAll('.word')].map((w) => [...w.children]);
  const letters = words.flatMap((row) => row.map((el, i) => ({ el, row, i, ox: 0, oy: 0, vx: 0, vy: 0 })));
  const nodes = [...list.querySelectorAll('button')].map((el, i) => ({
    el, i, item: el.parentElement, at: el.dataset.at?.split(' ') ?? [], deep: [1, 0.88, 1.1, 0.94][i % 4],
    tx: 0, ty: 0, hx: 0, hy: 0, x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0, size: 1, tip: 0, float: 4,
  }));
  const places = [...new Set(nodes.flatMap((n) => n.at))];
  const members = Object.fromEntries(places.map((p) => [p, nodes.filter((n) => n.at.includes(p))]));

  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
  canvas.className = 'sky';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const hub = document.createElement('span');
  hub.className = 'hub';
  hub.setAttribute('aria-hidden', 'true');
  hub.innerHTML = '<svg viewBox="0 0 48 48"><circle class="halo" cx="24" cy="24" r="22"/><circle class="core" cx="24" cy="24" r="16"/><path d="M19 17v14M29 17v14M19 24h10"/></svg>';
  list.before(hub);

  /* ----- Where everything sits -----
     The free space around the name, photo and text is filled with a grid of points. The points are
     shared out clockwise, one slice for each skill, and each skill then moves to the middle of the
     points nearest to it, a few times over. That spreads them evenly in any window. Where it is still
     tight, a skill steps to the roomiest point nearby. */
  let W = 0, H = 0, cx = 0, cy = 0, R = 0, r = 22, edges = [], tones = {}, ink = '', heroAt = null, laid = '';
  const box = (el) => {
    let x = 0, y = 0;
    for (let e = el; e && e !== hero; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  function freePoints(blocks, top, bottom, gap, step) {
    const points = [], side = phone.matches ? 6 : 26;
    for (let y = top + r; y <= bottom - r; y += step) for (let x = side + r; x <= W - side - r; x += step) {
      if (Math.hypot(x - cx, y - cy) < R + r + gap) continue;
      if (blocks.some((b) => x > b[0] - r - gap && x < b[2] + r + gap && y > b[1] - r - gap && y < b[3] + r + gap)) continue;
      points.push([x, y]);
    }
    return points;
  }
  function spread(points) {
    const centre = (n, own) => {
      if (!own.length) return;
      const x = own.reduce((t, p) => t + p[0], 0) / own.length, y = own.reduce((t, p) => t + p[1], 0) / own.length;
      let d = Infinity;
      for (const p of own) { const q = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (q < d) { d = q; [n.tx, n.ty] = p; } }
    };
    const turned = points.map((p) => ({ p, a: Math.atan2(p[1] - cy, p[0] - cx) })).sort((p, q) => p.a - q.a).map((q) => q.p);
    nodes.forEach((n, i) => centre(n, turned.slice(Math.floor(i * turned.length / nodes.length), Math.floor((i + 1) * turned.length / nodes.length))));
    for (let turn = 0; turn < 24; turn++) {
      const own = nodes.map(() => []);
      for (const p of points) {
        let best = 0, d = Infinity;
        for (const n of nodes) { const q = (n.tx - p[0]) ** 2 + (n.ty - p[1]) ** 2; if (q < d) { d = q; best = n.i; } }
        own[best].push(p);
      }
      nodes.forEach((n) => centre(n, own[n.i]));
    }
    const room = (n, x, y) => Math.min(...nodes.map((m) => (m === n ? Infinity : Math.hypot(m.tx - x, m.ty - y))));
    for (let turn = 0; turn < 12; turn++) for (const n of nodes) {
      let most = room(n, n.tx, n.ty), best = null;
      if (most > r * 2.5) continue;
      for (const p of points) if (Math.hypot(p[0] - n.tx, p[1] - n.ty) < r * 3) { const q = room(n, ...p); if (q > most) { most = q; best = p; } }
      if (best) [n.tx, n.ty] = best;
    }
  }
  // A skill's word goes below it, or to the first side where nothing covers it: not the name, the photo
  // or the text, and none of the skills and words that light up together with it.
  function nameSides(blocks) {
    const meets = ([x, y, w, h], b) => x < b[2] && x + w > b[0] && y < b[3] && y + h > b[1];
    const put = new Map();
    nodes.forEach((n) => {
      const mates = nodes.filter((m) => m !== n && m.at.some((p) => n.at.includes(p)));
      const taken = [...blocks, ...mates.flatMap((m) => [[m.tx - r * 1.2, m.ty - r * 1.2, m.tx + r * 1.2, m.ty + r * 1.2], ...(put.has(m) ? [put.get(m)] : [])])];
      const clear = (s) => s[0] > 4 && s[0] + s[2] < W - 4 && Math.hypot(clamp(cx, s[0], s[0] + s[2]) - cx, clamp(cy, s[1], s[1] + s[3]) - cy) > R + 4 && !taken.some((b) => meets(s, b));
      const w = n.el.lastElementChild.offsetWidth * 1.12, h = n.el.lastElementChild.offsetHeight * 1.12, out = r * 1.3 + 4;
      const spots = { below: [n.tx - w / 2, n.ty + out, w, h], above: [n.tx - w / 2, n.ty - out - h, w, h], right: [n.tx + out, n.ty - h / 2, w, h], left: [n.tx - out - w, n.ty - h / 2, w, h] };
      const side = Object.keys(spots).find((k) => clear(spots[k])) ?? 'below', [x, y] = spots[side];
      n.el.dataset.side = side;
      put.set(n, [x, y, x + w, y + h]);
    });
  }
  // The shortest set of lines that joins everything used in one place.
  function join() {
    const drawn = new Set();
    edges = places.flatMap((place) => {
      const [first, ...rest] = members[place], done = [first], out = [];
      while (rest.length) {
        let best = null;
        for (const a of done) for (const b of rest) { const d = Math.hypot(a.tx - b.tx, a.ty - b.ty); if (!best || d < best.d) best = { a, b, d }; }
        const [a, b] = best.a.i < best.b.i ? [best.a, best.b] : [best.b, best.a], pair = `${a.i}-${b.i}`;
        out.push({ a, b, place, bow: a.i % 2 ? 0.12 : -0.12, lit: 0, points: [], quiet: drawn.has(pair) });
        drawn.add(pair);
        done.push(best.b);
        rest.splice(rest.indexOf(best.b), 1);
      }
      return out;
    });
  }
  function layout() {
    W = hero.clientWidth; H = hero.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1), s = box(slot);
    cx = s.x + s.w / 2; cy = s.y + s.h / 2; R = s.w / 2;
    const name = words.map((row) => { const a = box(row[0]), z = box(row.at(-1)); return [a.x, a.y + a.h * 0.14, z.x + z.w, a.y + a.h * 0.86]; });
    const text = [...hero.querySelector('.hero-foot').children].map(box).filter((b) => b.w).map((b) => [b.x, b.y - 6, b.x + b.w, b.y + b.h]);
    const hair = [cx - R * 0.55, cy - R * 1.24, cx + R * 0.55, cy];
    const blocks = [...name, ...text, hair], top = phone.matches ? 8 : 92, bottom = phone.matches ? Math.min(...text.map((t) => t[1])) - 4 : Math.max(...text.map((t) => t[3]));
    // Nothing has moved, so everything already sits right.
    const key = JSON.stringify([W, H, dpr, s, blocks]);
    if (key === laid) return;
    laid = key;
    list.classList.add('laid');
    heroAt = null;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = phone.matches ? 5 : 14, step = clamp(Math.sqrt(W * H / 3200), 8, 26);
    r = 16;
    const room = Math.sqrt(freePoints(blocks, top, bottom, gap, step).length * step * step / nodes.length);
    r = phone.matches ? clamp(room * 0.34, 13, 20) : clamp(room * 0.29, 18, 25);
    hero.style.setProperty('--node', `${(r * 2).toFixed(1)}px`);
    const points = freePoints(blocks, top, bottom, gap, step);
    if (points.length) spread(points);
    nameSides(blocks);
    join();
    nodes.forEach((n) => {
      n.far = Math.hypot(n.tx - cx, n.ty - cy) / Math.hypot(W / 2, H / 2);
      // It floats as far as the room around it allows.
      n.float = clamp((Math.min(...nodes.map((m) => (m === n ? Infinity : Math.hypot(m.tx - n.tx, m.ty - n.ty)))) - r * 2.2) * 0.4, 1.5, 9);
    });
    plan();
    if (calm || reborn) nodes.forEach((n) => { n.hx = n.tx; n.hy = n.ty; });
    if (calm) still();
  }
  // Each job or project has its own colour. A group that is neither, like the AI tools, takes the one of the list.
  function paint() {
    ink = getComputedStyle(root).getPropertyValue('--ink').trim();
    tones = Object.fromEntries(places.map((p) => [p, getComputedStyle($(p) ?? list).getPropertyValue('--tone').trim()]));
    nodes.forEach((n) => { if (n.el.classList.contains('on')) n.el.style.setProperty('--tone', tones[lit]); });
    if (calm && W) still();
  }

  /* ----- What is lit ----- */
  let lit = null, near = null, asked = null, askedUntil = 0;
  function light(place, node) {
    if (place === lit && node === near) return;
    lit = place; near = node;
    nodes.forEach((n) => {
      const on = !!place && n.at.includes(place);
      n.el.classList.toggle('on', on);
      n.item.classList.toggle('front', n === node);
      n.el.classList.toggle('near', n === node);
      if (on) n.el.style.setProperty('--tone', tones[place]);
    });
  }
  // Touching a skill lights one place it was used in. Touching it again moves on to the next.
  function ask(n) {
    asked = { n, place: n.at[(n.at.indexOf(lit) + 1) % n.at.length] ?? null, x: n.x, y: n.y };
    askedUntil = clock + 6;
    if (calm) { light(asked.place, n); still(); }
  }
  function under(x, y) {
    let node = null, d = r + 34;
    for (const n of nodes) { const q = Math.hypot(n.x - x, n.y - y) - (n === near ? 8 : 0); if (q < d) { d = q; node = n; } }
    if (node) {
      if (node.at.includes(lit)) return [lit, node];
      const next = (p) => Math.min(...members[p].map((m) => (m === node ? Infinity : Math.hypot(m.x - x, m.y - y))));
      return [[...node.at].sort((p, q) => next(p) - next(q))[0] ?? null, node];
    }
    let place = null;
    d = 46;
    for (const e of edges) for (const p of e.points) { const q = Math.hypot(p[0] - x, p[1] - y) - (e.place === lit ? 14 : 0); if (q < d) { d = q; place = e.place; } }
    return [place, null];
  }

  /* ----- The picture ----- */
  const at = { x: 0, y: 0, vx: 0, vy: 0 }, look = { x: 0, y: 0 }, rings = [];
  let clock = 0, last = 0, going = 0, born = 0, reborn = true, soft = 0, stop = 0, stopAt = 0, pointer = null, pointerAt = -9, held = null;

  // A ring runs out through the dots and nudges what it passes.
  function ring(x, y, power = 1) {
    rings.push({ x, y, t: clock, power });
    if (rings.length > 4) rings.shift();
    nodes.forEach((n) => {
      const dx = n.x - x, dy = n.y - y, far = Math.hypot(dx, dy) || 1, f = 340 * power * Math.max(0, 1 - far / 380);
      n.vx += dx / far * f; n.vy += dy / far * f;
    });
  }
  function dots() {
    const step = 22, reach = 132, wide = rings.length > 0;
    const x0 = wide ? 0 : Math.max(0, at.x - reach), x1 = wide ? W : Math.min(W, at.x + reach), y0 = wide ? 0 : Math.max(0, at.y - reach), y1 = wide ? H : Math.min(H, at.y + reach);
    pen.fillStyle = ink;
    for (let y = Math.ceil(y0 / step) * step; y < y1; y += step) for (let x = Math.ceil(x0 / step) * step; x < x1; x += step) {
      const dx = x - at.x, dy = y - at.y, far = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - far / reach);
      let a = k * k * 0.6, px = x + dx / far * k * 7, py = y + dy / far * k * 7;
      for (const q of rings) {
        const age = clock - q.t, d = Math.hypot(x - q.x, y - q.y) || 1, edge = Math.max(0, 1 - Math.abs(d - age * 560) / 70) * Math.max(0, 1 - age / 1.5);
        if (edge) { a = Math.max(a, edge * 0.45 * q.power); px += (x - q.x) / d * edge * 7; py += (y - q.y) / d * edge * 7; }
      }
      if (a < 0.02) continue;
      pen.globalAlpha = a;
      pen.beginPath(); pen.arc(px, py, 1.25, 0, 7); pen.fill();
    }
  }
  function curve(e) {
    const { a, b } = e, mx = (a.x + b.x) / 2 - (b.y - a.y) * e.bow, my = (a.y + b.y) / 2 + (b.x - a.x) * e.bow;
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      e.points[i] = [u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y];
    }
  }
  function trace(points, part) {
    const end = part * 16, n = Math.floor(end), rest = end - n;
    pen.beginPath();
    pen.moveTo(...points[0]);
    for (let i = 1; i <= n; i++) pen.lineTo(...points[i]);
    if (rest > 0.01) pen.lineTo(points[n][0] + (points[n + 1][0] - points[n][0]) * rest, points[n][1] + (points[n + 1][1] - points[n][1]) * rest);
    pen.stroke();
  }
  let blank = false;
  function draw(show = 1) {
    if (show <= 0 && blank) return; // already empty, and out of the picture
    pen.clearRect(0, 0, W, H);
    blank = show <= 0;
    canvas.style.visibility = blank ? 'hidden' : '';
    if (blank) return;
    if (!calm) dots();
    pen.lineCap = 'round';
    pen.setLineDash([1, 7]);
    pen.strokeStyle = ink;
    pen.lineWidth = 1.2;
    pen.globalAlpha = 0.17 * show;
    // All the faint lines in one stroke, since drawing dashes is slow.
    pen.beginPath();
    for (const e of edges) if (!e.quiet) e.points.forEach((p, i) => (i ? pen.lineTo(p[0], p[1]) : pen.moveTo(p[0], p[1])));
    pen.stroke();
    pen.setLineDash([]);
    pen.lineWidth = 2.2;
    for (const e of edges) {
      if (e.lit < 0.01) continue;
      pen.strokeStyle = pen.fillStyle = tones[e.place];
      pen.globalAlpha = Math.min(1, e.lit * 1.3) * show;
      trace(e.points, smooth(e.lit));
      if (calm || e.lit < 1) continue;
      const t = (clock * 0.42 + e.a.i * 0.19) % 1 * 16, i = Math.floor(t), p = e.points[i], q = e.points[i + 1];
      pen.globalAlpha = Math.sin(t / 16 * Math.PI) * show;
      pen.beginPath(); pen.arc(p[0] + (q[0] - p[0]) * (t - i), p[1] + (q[1] - p[1]) * (t - i), 3.4, 0, 7); pen.fill();
    }
    pen.globalAlpha = 1;
  }
  const put = (n, scale) => {
    n.el.style.transform = `translate(${(n.x - r).toFixed(1)}px, ${(n.y - r).toFixed(1)}px) rotate(${n.tip.toFixed(3)}rad) scale(${scale.toFixed(3)})`;
  };

  // With less motion asked for: the same picture, holding still.
  function still() {
    nodes.forEach((n) => { n.x = n.hx; n.y = n.hy; put(n, n.deep); });
    edges.forEach((e) => { curve(e); e.lit = e.place === lit ? 1 : 0; });
    draw();
  }

  const arrive = (t) => { const u = clamp(t) - 1; return 1 + 2 * u * u * u + u * u; };
  const settle = (o, tx, ty, pull, drag, dt) => {
    o.vx += (tx - o.ox) * pull * dt; o.vy += (ty - o.oy) * pull * dt;
    const k = Math.exp(-dt * drag);
    o.vx *= k; o.vy *= k;
    o.ox += o.vx * dt; o.oy += o.vy * dt;
  };
  function moveLetters(dt) {
    for (const l of letters) {
      const pull = held?.row === l.row ? 0.42 ** Math.abs(l.i - held.i) : 0;
      if (!pull && Math.abs(l.ox) + Math.abs(l.oy) + Math.abs(l.vx) + Math.abs(l.vy) < 0.4) {
        if (l.moved) { l.el.style.translate = l.el.style.rotate = ''; l.ox = l.oy = l.vx = l.vy = 0; l.moved = false; }
        continue;
      }
      settle(l, pull ? held.dx * pull : 0, pull ? held.dy * pull : 0, 150, pull ? 14 : 5.5, dt);
      l.moved = true;
      l.el.style.translate = `${l.ox.toFixed(1)}px ${l.oy.toFixed(1)}px`;
      l.el.style.rotate = `${clamp(l.ox * 0.09, -14, 14).toFixed(2)}deg`;
    }
  }
  /* ----- Into the photo -----
     Scrolling draws the skills into the photo. The nearest go first, each on a small curve, and they shrink as they
     reach it. Every skill's way is worked out once for a window size and handed to the browser, which then moves it
     with the scroll by itself. The button floats at its place, and the list item around it flies. Where the browser
     can't do that, frame() moves the items along the same way. */
  let flights = [], tied = false, sure = false;
  // The part of the scroll in which a skill flies.
  const leaves = (n) => n.far * 0.45 / 1.9, lands = (n) => (n.far * 0.45 + 0.6) / 1.9;
  // Where the photo is on the landing when the page has scrolled `t` of it. js/cards.js knows its way. On a phone it stays.
  const home = (t) => { const p = hero.route?.(t); return p ? { x: p.x, y: p.y + t * H } : { x: cx, y: cy }; };
  function flight(n, t, to = home(t)) {
    const g = smooth(clamp((t - leaves(n)) / (lands(n) - leaves(n)))), side = Math.sin(g * Math.PI) * 46 * (n.i % 2 ? 1 : -1);
    const dx = to.x - n.tx, dy = to.y - n.ty, far = Math.hypot(dx, dy) || 1;
    return { x: dx * g - dy / far * side, y: dy * g + dx / far * side, size: 1 - g ** 3 };
  }
  const flown = (f) => `translate(${f.x.toFixed(2)}px, ${f.y.toFixed(2)}px) scale(${f.size.toFixed(4)})`;
  function plan() {
    flights.forEach((f) => f.cancel());
    flights = [];
    nodes.forEach((n) => { n.item.style.transformOrigin = `${n.tx.toFixed(1)}px ${n.ty.toFixed(1)}px`; n.item.style.transform = ''; });
    tied = !calm && hero.tied;
    if (!tied) return;
    const steps = 128, ways = Array.from({ length: steps + 1 }, (_, i) => home(i / steps));
    try {
      const timeline = new ScrollTimeline({ source: document.scrollingElement, axis: 'block' });
      for (const n of nodes) {
        // Only the steps in which it moves: before them it waits, and after them it is in the photo.
        const from = Math.floor(leaves(n) * steps), to = Math.min(steps, Math.ceil(lands(n) * steps)), frames = [];
        for (let i = from; i <= to; i++) frames.push({ transform: flown(flight(n, i / steps, ways[i])), offset: i / steps });
        if (from) frames.unshift({ ...frames[0], offset: 0 });
        if (to < steps) frames.push({ ...frames.at(-1), offset: 1 });
        flights.push(n.item.animate(frames, { timeline, rangeStart: '0px', rangeEnd: `${H}px`, fill: 'both' }));
      }
    } catch { hero.tied = false; plan(); }
  }
  hero.addEventListener('route', () => { if (laid && hero.clientWidth === W && hero.clientHeight === H) plan(); });
  // If the browser has the feature but the skills don't move with it, frame() takes over.
  function check(gone) {
    const n = nodes.reduce((a, b) => (b.far < a.far ? b : a)), f = flight(n, Math.min(gone, lands(n))); // once it has landed it stays
    if (Math.hypot(f.x, f.y) < 60) return;
    sure = true;
    const m = new DOMMatrix(getComputedStyle(n.item).transform);
    if (Math.hypot(m.e - f.x, m.f - f.y) > 40) { hero.tied = false; plan(); }
  }
  function moveSkills(dt, gone) {
    const slide = Math.min(1, dt * 6), to = home(gone);
    if (tied && !sure) check(gone);
    for (const n of nodes) {
      n.hx += (n.tx - n.hx) * slide; n.hy += (n.ty - n.hy) * slide;
      if (held?.n === n) settle(n, held.dx, held.dy, 420, 26, dt); else settle(n, 0, 0, 30, 3.4, dt);
      const f = flight(n, gone, to);
      if (!tied) n.item.style.transform = flown(f);
      const age = clock - born - n.far * 0.5, p = age > 0 ? arrive(age / 1.1) : 0;
      // At rest each one floats on its own slow loop, tips a little and breathes. Nearer ones move more.
      const a = clock * 0.5 + n.i * 1.9, b = clock * 0.31 + n.i * 2.7, wide = n.float * n.deep;
      n.x = cx + (n.hx - cx) * p + n.ox + (Math.cos(a) * 0.65 + Math.sin(b) * 0.35) * wide - look.x * 40 * (n.deep - 0.7);
      n.y = cy + (n.hy - cy) * p + n.oy + (Math.sin(a * 1.15) * 0.65 + Math.cos(b * 0.9) * 0.35) * wide - look.y * 30 * (n.deep - 0.7);
      const big = n === near || held?.n === n ? 1.22 : lit && n.at.includes(lit) ? 1.12 : 1;
      n.size += (big - n.size) * Math.min(1, dt * 8);
      n.tip += ((big > 1 ? 0 : Math.sin(a * 0.9 + 1) * 0.09) - n.tip) * Math.min(1, dt * 5);
      put(n, n.deep * n.size * (1 + 0.025 * Math.sin(b * 1.7)) * clamp(age / 0.4));
      // Where it is seen now, for the lines and the pointer.
      n.x = n.tx + f.x + (n.x - n.tx) * f.size; n.y = n.ty + f.y + (n.y - n.ty) * f.size;
    }
  }
  function moveHub(dt, gone) {
    const ready = clock - born > 1.7;
    let goal = [cx, cy], place = null, node = null;
    if (asked && clock > askedUntil && !list.querySelector(':focus-visible')) asked = null;
    if (held?.n) { goal = [held.n.x, held.n.y]; [place, node] = [held.n.at.includes(lit) ? lit : held.n.at[0] ?? null, held.n]; }
    else if (asked) { ({ place, n: node } = asked); goal = [node.x, node.y + (node.el.dataset.side === 'above' ? r + 30 : -r - 30)]; }
    else if (pointer && clock - pointerAt < 4) { goal = [pointer.x, pointer.y]; [place, node] = under(...goal); }
    else if (ready && places.length) {
      // Left alone, it visits one place after another.
      if (clock > stopAt) { stop = (stop + 1) % places.length; stopAt = clock + 4.4; }
      place = places[stop];
      const points = edges.find((e) => e.place === place).points;
      const clear = (p) => Math.hypot(p[0] - cx, p[1] - cy) > R + 26 && members[place].every((n) => Math.hypot(p[0] - n.x, p[1] - n.y - r - 14) > 38);
      goal = [8, 6, 10, 4, 12, 2, 14].map((i) => points[i]).find(clear) ?? points[8];
      if (Math.hypot(goal[0] - at.x, goal[1] - at.y) > 60) place = lit === place ? place : null;
    }
    const quick = pointer && !asked && clock - pointerAt < 4;
    at.vx += (goal[0] - at.x) * (quick ? 80 : 16) * dt; at.vy += (goal[1] - at.y) * (quick ? 80 : 16) * dt;
    const k = Math.exp(-dt * (quick ? 14 : 7));
    at.vx *= k; at.vy *= k;
    at.x += at.vx * dt; at.y += at.vy * dt;
    light(ready && gone < 0.2 ? place : null, ready ? node : null);
    const big = clamp((clock - born - 1.1) * 2.5) * clamp(1 - gone * 4) * (phone.matches ? 0.8 : 1);
    if (big || !hub.away) hub.style.transform = `translate(${(at.x - 24).toFixed(1)}px, ${(at.y - 24).toFixed(1)}px) scale(${big.toFixed(2)})`;
    hub.away = !big;
  }
  function frame(now) {
    going = requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000 || 0.016, 0, 0.032); // never below 0: a late frame can carry an older time than `last`
    last = now;
    if (root.classList.contains('opening')) return;
    clock += dt;
    soft += (scrollY - soft) * (1 - Math.exp(-dt * 13));
    const gone = clamp((tied ? scrollY : soft) / H);
    while (rings.length && clock - rings[0].t > 1.6) rings.shift();
    const aim = pointer && !held ? { x: (pointer.x - cx) / W, y: (pointer.y - cy) / H } : { x: 0, y: 0 };
    look.x += (aim.x - look.x) * Math.min(1, dt * 3); look.y += (aim.y - look.y) * Math.min(1, dt * 3);
    moveLetters(dt);
    moveSkills(dt, gone);
    const show = clamp(1 - gone * 4) * clamp((clock - born - 0.5) * 1.6);
    edges.forEach((e) => { if (show > 0 || !e.points.length) curve(e); e.lit = clamp(e.lit + (e.place === lit ? dt * 1.9 : -dt * 2.6)); });
    moveHub(dt, gone);
    draw(show);
    if (idle() && !held && !letters.some((l) => l.moved)) stopLoop();
  }
  // Past a quarter of the way the lines are gone, and the browser moves the skills the rest of the way by itself, so this
  // code stands aside while the page scrolls. When the scroll rests there, the skills that are still out float on.
  let seen = false, scrolling = 0;
  const idle = () => tied && scrollY >= 0.26 * H && (scrolling > 0 || scrollY >= Math.max(...nodes.map(lands)) * H);
  function startLoop() {
    if (calm || going || !seen || (!reborn && idle())) return;
    if (reborn) { born = clock + 0.4; at.x = cx; at.y = cy; at.vx = at.vy = 0; soft = 0; pointer = asked = null; light(null, null); reborn = false; }
    last = performance.now();
    going = requestAnimationFrame(frame);
  }
  function stopLoop() {
    cancelAnimationFrame(going);
    going = 0;
    light(null, null);
    edges.forEach((e) => { e.lit = 0; });
  }

  // Runs only while the landing can be seen. The skills come out of the photo each time it opens.
  new IntersectionObserver((es) => {
    seen = es.at(-1).isIntersecting;
    if (!seen) {
      stopLoop();
      if (!hero.clientWidth) reborn = true;
      return;
    }
    if (!laid || reborn) layout();
    startLoop();
  }).observe(hero);
  addEventListener('scroll', () => {
    clearTimeout(scrolling);
    scrolling = setTimeout(() => { scrolling = 0; startLoop(); }, 160);
    startLoop();
    if (held) pull(held.at); // what is being pulled stays under the pointer while the page moves
  }, { passive: true });
  new ResizeObserver(() => { if (hero.clientWidth && laid) layout(); }).observe(hero);
  document.fonts?.ready.then(() => { if (hero.clientWidth && laid) layout(); });
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['class'] });
  paint();

  /* ----- Pointer, touch and keys ----- */
  // Where the landing sits in the page is read once, so that a moving pointer never makes the page work out its layout.
  const spot = (e) => {
    if (!heroAt) { const b = hero.getBoundingClientRect(); heroAt = { x: b.left, y: b.top + scrollY }; }
    return { x: e.clientX - heroAt.x, y: e.clientY - heroAt.y + scrollY };
  };
  function pull(to) {
    if (!held.moved) return;
    const p = spot(to), q = held.start;
    held.dx = held.fx + (p.x - q.x) * held.give; held.dy = held.fy + (p.y - q.y) * held.give;
  }
  hero.addEventListener('pointermove', (e) => {
    if (held && e.pointerId === held.id) {
      held.at = { clientX: e.clientX, clientY: e.clientY };
      if (!held.moved && Math.hypot(e.clientX - held.from.clientX, e.clientY - held.from.clientY) > 6) { held.moved = true; e.target.setPointerCapture(e.pointerId); }
      pull(held.at);
    }
    if (e.pointerType === 'touch') return;
    pointer = spot(e); pointerAt = clock;
    if (asked && Math.hypot(pointer.x - asked.x, pointer.y - asked.y) > 80) asked = null;
  });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') pointer = null; });
  let pulled = false;
  hero.addEventListener('pointerdown', (e) => {
    pulled = false;
    if (calm || !e.isPrimary || e.button) return;
    const n = nodes.find((q) => q.el.contains(e.target)), l = !n && letters.find((q) => q.el === e.target), o = n || l;
    if (!o) return;
    held = { n, row: l?.row, i: l?.i, id: e.pointerId, from: { clientX: e.clientX, clientY: e.clientY }, at: { clientX: e.clientX, clientY: e.clientY }, start: spot(e), fx: o.ox, fy: o.oy, dx: o.ox, dy: o.oy, give: n ? 1 : 0.55, moved: false };
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    pulled = held.moved;
    if (pulled && e.type === 'pointerup') { const p = spot(e); ring(p.x, p.y, 0.6); }
    held = null;
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  hero.addEventListener('dragstart', (e) => e.preventDefault());
  hero.addEventListener('click', (e) => {
    if (pulled) { pulled = false; return; }
    const n = nodes.find((q) => q.el.contains(e.target));
    if (n) ask(n);
    if (calm || (!n && e.target.closest('a'))) return;
    const l = letters.find((q) => q.el === e.target);
    if (l) letters.forEach((q) => { if (q.row === l.row) q.vy -= 760 / (1 + Math.abs(q.i - l.i) * 1.4); });
    const p = spot(e);
    if (n) ring(n.x, n.y, 0.6); else ring(p.x, p.y);
  });

  // One stop for the Tab key. The arrow keys move between skills.
  const focusable = (n) => nodes.forEach((q) => { q.el.tabIndex = q === n ? 0 : -1; });
  focusable(nodes[0]);
  nodes.forEach((n) => n.el.addEventListener('focus', () => { focusable(n); if (n.el.matches(':focus-visible')) ask(n); }));
  list.addEventListener('keydown', (e) => {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!way) return;
    e.preventDefault();
    e.stopPropagation(); // or the page would change section
    nodes[(nodes.findIndex((n) => n.el === document.activeElement) + way + nodes.length) % nodes.length].el.focus();
  });
})();
