// Design and code © 2026 Himel Paul, himelpaul.github.io. All rights reserved. See LICENSE.
// The small working pieces inside the cards.
(() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // Run something once, the first time its card is properly in view.
  const firstLook = (el, fn, at = 0.5) => {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(fn, 500); } }, { threshold: at });
    io.observe(el);
  };

  // Counts up once, when its card comes into view.
  const countUp = (el, to, places = 0) => {
    if (calm) return;
    new IntersectionObserver((es, io) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      let t0 = 0;
      requestAnimationFrame(function step(now) {
        t0 ||= now;
        const t = Math.min(1, (now - t0) / 1300);
        el.textContent = (to * (1 - Math.pow(1 - t, 3))).toFixed(places);
        if (t < 1) requestAnimationFrame(step);
      });
    }, { threshold: 0.35 }).observe(el.closest('.school'));
  };

  /* ----- About: one page on a plate. Its picture is cut into slices that rise as data, then its tiles stand up as people, and all of it stays ----- */
  {
  const WIDE = 1.24; // half the plate's width; half its depth is 1
  const STEPS = (() => {
    // Each block: its middle on the plate, half its width and depth, its left and right corners, height, how strong its colour is, how much of each of the three colours, and how much of a person it is
    const flat = (x0, y0, x1, y1, tint, left = .08, right = left) => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: (x1 - x0) / 2, d: (y1 - y0) / 2, left, right, h: .05, tint, c0: 1, c1: 0, c2: 0, person: 0 });
    const line = flat(-1.02, .08, .3, .25, .3, .08), button = flat(.54, .08, 1.02, .25, 1, .08);
    const slice = (k) => flat(-1.02 + k * .408 - (k ? .012 : 0), -.8, -1.02 + (k + 1) * .408, -.09, .88, k ? 0 : .1, k === 4 ? .1 : 0), tile = (k) => flat(-1.02 + k * .72, .42, -.42 + k * .72, .8, .42);
    const bar = (k) => ({ x: -.816 + k * .408, y: -.45, w: .135, d: .135, left: .04, right: .04, h: [.32, .54, .44, .76, 1.02][k], tint: 1, c0: 0, c1: 1, c2: 0, person: 0 });
    const person = (k) => ({ x: -.72 + k * .72, y: .61, w: .165, d: .165, left: .165, right: .165, h: .26, tint: 1, c0: 0, c1: 0, c2: 1, person: 1 });
    const five = [0, 1, 2, 3, 4], three = [0, 1, 2];
    return [
      { turn: -9, tilt: 20, lift: .01, size: 1.1, blocks: [...five.map(slice), line, button, ...three.map(tile)] },
      { turn: 30, tilt: 55, lift: .2, size: 1, blocks: [...five.map(bar), line, button, ...three.map(tile)] },
      { turn: -30, tilt: 55, lift: .24, size: 1, blocks: [...five.map(bar), line, button, ...three.map(person)] },
    ];
  })();
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
  // The same, going a little past the end and settling back: for what rises
  const spring = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-5.5 * t) * Math.cos(6.5 * t) * (1 - t ** 3));
  const between = (a, b, t) => a + (b - a) * t;
  // The scene part of the way from one to another. The view turns in one sweep, and the blocks follow one after another.
  const blend = (a, b, t) => {
    const s = {}, e = ease(t);
    for (const k of ['turn', 'tilt', 'lift', 'size']) s[k] = between(a[k], b[k], e);
    s.size *= 1 - Math.sin(Math.PI * e) * .05;
    s.blocks = a.blocks.map((p, i) => {
      const own = t * 1.62 - (i < 5 ? i : i < 7 ? 0 : i - 6) * .115, f = ease(own * 1.25), g = spring(own - .12), q = {};
      for (const k in p) q[k] = between(p[k], b.blocks[i][k], k === 'h' ? g : f);
      q.h = Math.max(.02, q.h);
      return q;
    });
    return s;
  };
  const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // Draw the scene. time only moves what never stands still: the data breathes, and the people hop in turn.
  const paint = (c, W, H, s, look, time = 0) => {
    const css = (rgb, o = 1) => `rgb(${rgb.map(Math.round).join(' ')} / ${o})`;
    const u = Math.min(W / 3.06, H / 2.16) * s.size, t = s.turn * Math.PI / 180, k = s.tilt * Math.PI / 180;
    const [ca, sa, ck, sk] = [Math.cos(t), Math.sin(t), Math.cos(k), Math.sin(k)];
    const put = (x, y, z) => [W / 2 + (x * ca - y * sa) * u, H / 2 + ((x * sa + y * ca) * ck - z * sk + s.lift) * u];
    // The outline of a block on the plate: rounded corners, each point with the way it faces
    const outline = (x, y, w, d, left, right, n = 12) => [[1, 1, 0, right], [-1, 1, 90, left], [-1, -1, 180, left], [1, -1, 270, right]].flatMap(([i, j, from, corner]) => Array.from({ length: n + 1 }, (_, q) => {
      const g = (from + q * 90 / n) * Math.PI / 180, r = Math.min(corner, w, d);
      return [x + i * (w - r) + Math.cos(g) * r, y + j * (d - r) + Math.sin(g) * r, Math.cos(g), Math.sin(g)];
    }));
    const trace = (points) => { c.beginPath(); points.forEach(([x, y], q) => (q ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    // open: the sides that lie against a neighbour, so they have no wall
    const solid = (ring, z0, z1, side, face, open = [false, false]) => {
      ring.forEach((p, q) => {
        const n = ring[(q + 1) % ring.length], nx = (p[2] + n[2]) / 2, ny = (p[3] + n[3]) / 2, front = nx * sa + ny * ca, across = nx * ca - ny * sa;
        if (front <= 0 || (open[0] && nx < -.9) || (open[1] && nx > .9)) return;
        c.fillStyle = c.strokeStyle = css(mix(side, look.shade, Math.max(0, .16 + across * .2)));
        trace([put(p[0], p[1], z0), put(n[0], n[1], z0), put(n[0], n[1], z1), put(p[0], p[1], z1)]);
        c.fill();
        c.stroke();
      });
      trace(ring.map((p) => put(p[0], p[1], z1)));
      c.fillStyle = css(face);
      c.fill();
    };
    const ball = (x, y, rx, ry, base) => {
      const g = c.createRadialGradient(x - rx * .35, y - ry * .42, rx * .1, x, y, Math.max(rx, ry));
      g.addColorStop(0, css(mix(base, look.light, .4)));
      g.addColorStop(.55, css(mix(base, look.light, .08)));
      g.addColorStop(1, css(mix(base, look.shade, .2)));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 7);
      c.fill();
    };
    c.lineWidth = .5;
    c.lineJoin = 'round';
    // The plate and its shadow
    const plate = outline(0, 0, WIDE, 1, .2, .2);
    c.save();
    c.shadowColor = css(look.dark, look.depth);
    c.shadowBlur = u * .26 * look.dpr;
    c.shadowOffsetY = u * .13 * look.dpr;
    c.fillStyle = css(look.plate);
    trace(plate.map((p) => put(p[0], p[1], -.09)));
    c.fill();
    c.restore();
    solid(plate, -.09, 0, look.edge, look.plate);
    const order = s.blocks.map((b, i) => {
      const beat = ((time / 3000 - (i - 7) * .13) % 1 + 1) % 1, own = b.person ** 6;
      return {
        ...b, h: b.h * (1 + Math.sin(time / 620 - i * 1.1) * .055 * b.c1), hop: beat < .2 ? Math.sin(beat / .2 * Math.PI) * .15 * own : 0, ripple: (beat - .19) / .4, own,
        ring: outline(b.x, b.y, b.w, b.d, b.left, b.right), far: b.x * sa + b.y * ca, base: mix(look.plate, look.tones[0].map((v, q) => v * b.c0 + look.tones[1][q] * b.c1 + look.tones[2][q] * b.c2), b.tint),
      };
    }).sort((a, b) => a.far - b.far);
    // On the plate: soft shadows, all falling to the right, and a ring where someone lands
    c.save();
    trace(plate.map((p) => put(p[0], p[1], 0)));
    c.clip();
    c.fillStyle = css(look.dark, look.cast);
    for (const b of order) {
      const far = (b.h + b.hop - .05) * .5;
      if (far > .01) for (let q = 1; q <= 14; q++) { trace(b.ring.map((p) => put(p[0] + ca * far * q / 14, p[1] - sa * far * q / 14, 0))); c.fill(); }
      if (b.own > .5 && b.ripple > 0 && b.ripple < 1) {
        const r = b.w * (1 + (1 - (1 - b.ripple) ** 3) * 1.1);
        trace(outline(b.x, b.y, r, r, r, r).map((p) => put(p[0], p[1], 0)));
        c.lineWidth = 2;
        c.strokeStyle = css(b.base, (1 - b.ripple) * .6);
        c.stroke();
        c.lineWidth = .5;
      }
    }
    c.restore();
    for (const b of order) {
      solid(b.ring, b.hop, b.hop + b.h, b.base, mix(b.base, look.light, .16 * (1 - b.person)), [!b.left, !b.right]);
      if (b.person > .4) {
        // Round shoulders, then the head
        const g = (b.person - .4) / .6, r = b.w * u, top = b.hop + b.h;
        ball(...put(b.x, b.y, top), r, r * Math.hypot(ck, sk * g), b.base);
        ball(...put(b.x, b.y, top + (b.w + .11) * g), .15 * u * g, .15 * u * g, b.base);
      }
    }
  };
  const shapes = $('shapes'), stages = $('stages'), shiftCard = $('shift'), shiftSay = $('shift-say');
  const ROLES = [['Frontend Developer Intern', '9AM Solution', '--c3'], ['Data Optimizer', 'Technonext Software', '--c1'], ['Client Success Executive', 'DocPro Health Inc.', '--c2']];
  const sheet = document.createElement('canvas'), pen = sheet.getContext('2d'), EDGE = [26, 18];
  shapes.append(sheet);
  let look = null, stage = 0, now = STEPS[0], from = null, begun = 0, seen = false, frame = 0;
  const setLook = () => {
    const css = getComputedStyle(document.documentElement), hex = (k) => [1, 3, 5].map((i) => parseInt(css.getPropertyValue(k).trim().slice(i, i + 2), 16));
    const dark = document.documentElement.classList.contains('dark');
    look = {
      dpr: Math.min(2, devicePixelRatio || 1), plate: dark ? [42, 46, 51] : hex('--raised'), edge: dark ? [31, 34, 38] : [217, 220, 225], shade: dark ? [0, 0, 0] : hex('--ink'), light: [255, 255, 255],
      dark: dark ? [0, 0, 0] : [20, 30, 50], depth: dark ? 0.5 : 0.2, cast: dark ? 0.05 : 0.018, tones: ['--c3', '--c1', '--c2'].map(hex),
    };
  };
  const show = (time = 0) => {
    const W = shapes.clientWidth, H = shapes.clientHeight;
    if (!W) return;
    // A slow sway, and a lean towards the pointer
    lean.x += (lean.toX - lean.x) * .08;
    lean.y += (lean.toY - lean.y) * .08;
    const s = calm ? now : { ...now, turn: now.turn + Math.sin(time / 1500) * 3 + lean.x * 12, tilt: now.tilt + Math.sin(time / 2100) * 1.5 - lean.y * 6 };
    pen.setTransform(look.dpr, 0, 0, look.dpr, 0, 0);
    pen.clearRect(0, 0, W + 2 * EDGE[0], H + 2 * EDGE[1]);
    pen.translate(...EDGE);
    paint(pen, W, H, s, look, calm ? 0 : time);
  };
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };
  shiftCard.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = shiftCard.getBoundingClientRect();
    lean.toX = (e.clientX - r.left) / r.width * 2 - 1;
    lean.toY = (e.clientY - r.top) / r.height * 2 - 1;
  });
  shiftCard.addEventListener('pointerleave', () => { lean.toX = lean.toY = 0; });
  const QUICK = 1.05, MOVE = 1900 / QUICK;
  const run = (time) => {
    frame = seen ? requestAnimationFrame(run) : 0;
    if (from) {
      begun ||= time;
      const t = Math.min(1, (time - begun) / MOVE);
      now = blend(from, STEPS[stage], t);
      if (t === 1) from = null;
    }
    show(time * QUICK);
  };
  const setStage = (n) => {
    const moved = n !== stage;
    stage = n;
    stages.style.setProperty('--at', n);
    shiftCard.style.setProperty('--tone', `var(${ROLES[n][2]})`);
    [...stages.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    if (calm) { now = STEPS[n]; show(); } else if (moved) { from = now; begun = 0; }
    const [role, where] = shiftSay.children;
    if (role.textContent === ROLES[n][0]) return;
    role.textContent = ROLES[n][0];
    where.textContent = ROLES[n][1];
    if (!calm) shiftSay.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  };
  // While in view it plays by itself, with the longest look at the whole picture. After three rounds it rests there.
  const REST = [2400, 3900, 6400].map((ms) => ms / QUICK);
  let next = 0, rounds = 0, filling = null, held = calm;
  const play = () => {
    clearTimeout(next);
    filling?.cancel();
    if (held || !seen) return;
    if (stage === 2 && ++rounds === 3) { held = true; return; }
    filling = stages.querySelector('.seg-fill b').animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: REST[stage] });
    next = setTimeout(() => { setStage((stage + 1) % 3); play(); }, REST[stage]);
  };
  stages.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    held = true;
    play();
    shiftSay.setAttribute('aria-live', 'polite');
    setStage([...stages.querySelectorAll('button')].indexOf(b));
  });
  setLook();
  setStage(calm ? 2 : 0);
  new ResizeObserver(() => {
    sheet.width = (shapes.clientWidth + 2 * EDGE[0]) * look.dpr;
    sheet.height = (shapes.clientHeight + 2 * EDGE[1]) * look.dpr;
    show(performance.now() * QUICK);
  }).observe(shapes);
  new MutationObserver(() => { setLook(); show(performance.now() * QUICK); }).observe(document.documentElement, { attributeFilter: ['class'] });
  new IntersectionObserver((es) => {
    const was = seen;
    seen = es.at(-1).isIntersecting;
    if (seen === was) return;
    if (seen && !calm && !frame) frame = requestAnimationFrame(run);
    play();
  }, { threshold: 0.4 }).observe(shiftCard);
  }

  /* ----- Work: how long, counted to this month ----- */
  const today = new Date(), career = $('career');
  const since = (y, m) => (today.getFullYear() - y) * 12 + today.getMonth() + 1 - m + 1;
  const total = Math.max(9, since(2025, 10));
  career.style.setProperty('--months', total);
  career.querySelector('li').style.setProperty('--to', total);
  document.querySelectorAll('[data-long]').forEach((el) => {
    const [y, m] = el.dataset.long.split('-').map(Number), n = since(y, m), years = Math.floor(n / 12);
    const parts = [years && `${years} year${years > 1 ? 's' : ''}`, n % 12 && `${n % 12} month${n % 12 > 1 ? 's' : ''}`].filter(Boolean);
    el.textContent = `${parts.join(' ')} so far`;
  });

  /* ----- Work: move along the three jobs month by month ----- */
  const jobs = [...career.querySelectorAll('li')], rail = career.querySelector('.track-line');
  const scrub = Object.assign(document.createElement('div'), { className: 'scrub', innerHTML: '<b></b>' });
  scrub.setAttribute('aria-hidden', 'true');
  career.append(scrub);
  career.addEventListener('pointermove', (e) => {
    const r = rail.getBoundingClientRect(), c = career.getBoundingClientRect(), part = (e.clientX - r.left) / r.width;
    const on = part >= 0 && part <= 1, m = Math.min(total - 0.01, part * total);
    career.classList.toggle('scrubbing', on);
    jobs.forEach((j) => j.classList.toggle('running', on && m >= Number(j.style.getPropertyValue('--from')) && m < Number(j.style.getPropertyValue('--to'))));
    if (!on) return;
    const k = 9 + Math.floor(m);
    scrub.style.setProperty('--x', `${(e.clientX - c.left).toFixed(1)}px`);
    scrub.style.setProperty('--lean', part.toFixed(3));
    scrub.firstElementChild.textContent = `${MONTHS[k % 12]} ${2025 + Math.floor(k / 12)}`;
  });
  const unscrub = () => { career.classList.remove('scrubbing'); jobs.forEach((j) => j.classList.remove('running')); };
  career.addEventListener('pointerleave', unscrub);
  career.addEventListener('pointercancel', unscrub);

  document.querySelectorAll('.chipline').forEach((l) => [...l.children].forEach((c, i) => c.style.setProperty('--i', i)));

  /* ----- Work: compare two sources ----- */
  const compare = $('compare'), rows = [...document.querySelectorAll('#match tbody tr')];
  firstLook($('match'), () => compare.click(), 0.9);
  compare.addEventListener('click', async () => {
    if (compare.disabled) return;
    compare.disabled = true;
    rows.forEach((r) => { r.className = ''; const b = r.lastElementChild; b.textContent = b.dataset.was ?? b.textContent; });
    let odd = 0;
    for (const r of rows) {
      r.className = 'now-at';
      await sleep(380);
      const [a, b] = [...r.querySelectorAll('td')].map((c) => c.textContent);
      r.className = a === b ? 'same' : 'differs';
      if (a !== b) odd++;
    }
    $('match-note').textContent = `${odd} of ${rows.length} doesn’t agree, so it gets checked again. Made-up numbers.`;
    await sleep(900);
    // The odd one is checked, and put right.
    for (const r of rows.filter((q) => q.className === 'differs')) {
      const [a, b] = r.querySelectorAll('td'), was = b.textContent;
      if (!calm) r.animate([0, -6, 6, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 420);
      await sleep(420);
      b.textContent = a.textContent;
      r.className = 'same';
      b.dataset.was = was;
      if (!calm) b.animate([{ transform: 'translateY(-80%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22, 1.3, .36, 1)' });
    }
    $('match-note').textContent = 'Checked and put right. Now both sources agree. Made-up numbers.';
    compare.disabled = false;
  });

  /* ----- Work: cars ----- */
  const STATES = ['Available', 'Booked', 'In service'], cars = $('cars');
  const tally = () => {
    const n = [...cars.querySelectorAll('button')].filter((b) => b.dataset.s === '0').length;
    $('tally').textContent = `${n} of 3 ready to go`;
  };
  cars.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    b.dataset.s = (Number(b.dataset.s) + 1) % 3;
    b.textContent = STATES[b.dataset.s];
    tally();
  });
  tally();
  firstLook(cars, async () => {
    for (const i of [0, 1, 2]) { if (!calm) cars.querySelectorAll('button')[i].click(); await sleep(700); }
  }, 0.9);

  /* ----- Rolecall: send a notice and watch the names come in ----- */
  const people = [['Nadia', 'Billing'], ['Tanvir', 'Support'], ['Mitu', 'Managers'], ['Rafi', 'Billing'], ['Shila', 'Support']];
  const send = $('send'), signed = $('signed'), roles = $('roles');
  let sending = 0;
  const chosen = () => [...roles.querySelectorAll('[aria-pressed="true"]')].map((b) => b.dataset.role);
  roles.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    sending++;
    signed.replaceChildren();
    send.disabled = !chosen().length;
  });
  send.addEventListener('click', async () => {
    const mine = ++sending, to = chosen();
    const rows = people.filter((p) => to.includes(p[1])).slice(0, 4).map(([name]) => {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
      li.className = 'wait';
      b.textContent = name;
      s.textContent = 'Not read yet';
      li.append(b, s);
      return li;
    });
    signed.replaceChildren(...rows);
    for (const li of [...rows].sort((a, b) => a.textContent.length % 3 - b.textContent.length % 3)) {
      await sleep(620);
      if (mine !== sending) return;
      li.classList.remove('wait');
      li.querySelector('span').textContent = 'Read';
    }
  });

  /* ----- Foodie vs Foodpanda -----
     From the study: rider pay per hour is 100 + 20 per order,
     plus Tk 8 of overhead on each delivery. */
  const cost = (perHour) => (100 + 20 * perHour) / perHour + 8;
  const drops = $('drops');
  const THEM = Math.round(cost(4));
  const WIDEST = cost(1);
  function showCost() {
    const d = Number(drops.value);
    const us = Math.round(cost(d));
    const gap = us - THEM;
    drops.style.setProperty('--at', `${((d - 1) / 3.5) * 100}%`);
    $('drops-out').textContent = d.toFixed(1);
    $('cost-us').textContent = `Tk ${us}`;
    $('bar-us').style.width = `${(us / WIDEST) * 74}%`;
    $('bar-them').style.width = `${(THEM / WIDEST) * 74}%`;
    $('verdict').textContent =
      gap > 0 ? `Each delivery costs Foodie Tk ${gap} more.`
      : gap < 0 ? `Each delivery costs Foodie Tk ${-gap} less.`
      : 'The two cost the same.';
  }
  drops.addEventListener('input', showCost);
  showCost();

  // Two riders, each as fast as the orders they finish.
  const RIDER = '<svg viewBox="0 0 38 22"><rect x="1" y="1" width="11" height="9" rx="2"/><path d="M4 12.5h13c.5 3 1.5 4 4 4h1.5c1.5 0 2.2-.8 2.6-2L28 3.5M28.5 3.5H24M26.6 9l4.2 8"/><circle cx="8.5" cy="17.5" r="3.4"/><circle cx="31" cy="17.5" r="3.4"/></svg>';
  const race = Object.assign(document.createElement('div'), { className: 'race', innerHTML: `<i class="us">${RIDER}</i><i class="them">${RIDER}</i>` });
  race.setAttribute('aria-hidden', 'true');
  drops.after(race);
  if (!calm) {
    const ride = [...race.children].map((l) => l.firstElementChild.animate([{ left: '-44px' }, { left: '100%' }], { duration: 9600, iterations: Infinity }));
    const pace = () => { ride[0].updatePlaybackRate(Number(drops.value)); ride[1].updatePlaybackRate(4); };
    drops.addEventListener('input', pace);
    pace();
    new IntersectionObserver((es) => { const on = es.at(-1).isIntersecting; ride.forEach((r) => (on ? r.play() : r.pause())); }).observe(race);
  }

  /* ----- QuickHire: filter ----- */
  const press = (group, on) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === on));
  const listings = [...document.querySelectorAll('#jobs li')];
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    press($('chips'), b);
    listings.forEach((j) => {
      const out = !!b.dataset.kind && j.querySelector('em').firstChild.data !== b.dataset.kind;
      j.classList.toggle('out', out);
      j.setAttribute('aria-hidden', out);
    });
  });

  const soonest = $('soonest');
  soonest.addEventListener('click', () => {
    const on = soonest.getAttribute('aria-pressed') !== 'true';
    soonest.setAttribute('aria-pressed', on);
    $('jobs').append(...(on ? [...listings].sort((a, b) => a.dataset.days - b.dataset.days) : listings));
  });

  /* ----- MyMed: which shops have it, nearest first ----- */
  const shops = [...$('shops').children];
  const stock = (b) => {
    press($('meds'), b);
    const has = b.dataset.in.split(' ');
    shops.forEach((s, i) => { const out = !has.includes(String(i)); s.classList.toggle('out', out); s.setAttribute('aria-hidden', out); });
  };
  $('meds').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) stock(b); });
  stock($('meds').firstElementChild);

  /* ----- Risk predictor: two hundred trees vote ----- */
  const trees = $('trees');
  trees.append(...Array.from({ length: 200 }, () => document.createElement('i')));
  let ballot = 0;
  async function vote() {
    const mine = ++ballot, lean = 0.25 + Math.random() * 0.5, tally = { yes: 0, no: 0 };
    const all = [...trees.children];
    all.forEach((t) => { t.className = ''; });
    $('ayes').textContent = $('nays').textContent = 0;
    await sleep(200);
    for (let i = 0; i < all.length; i += 8) {
      if (mine !== ballot) return;
      for (const t of all.slice(i, i + 8)) { const v = Math.random() < lean ? 'yes' : 'no'; t.className = v; tally[v]++; }
      $('ayes').textContent = tally.yes;
      $('nays').textContent = tally.no;
      await sleep(42);
    }
  }
  $('vote').addEventListener('click', vote);
  $('forest').addEventListener('opened', vote);

  /* ----- Rexes Lab: what a stored password looks like ----- */
  async function showHash() {
    const typed = $('secret').value;
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(typed));
    if (typed !== $('secret').value) return;
    $('hashed').textContent = typed && [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  $('secret').addEventListener('input', showHash);
  showHash();

  /* ----- CipherX: the same three passes as cipher.cpp ----- */
  const swap = (text) => [...text].map((c) => {
    const lower = c.toLowerCase();
    if (lower < 'a' || lower > 'z' || lower.length > 1) return c;
    const symbol = String.fromCharCode(33 + lower.charCodeAt(0) - 97);
    return c === lower ? symbol : c + symbol;
  }).join('');
  const shift = (text, key) => [...text].map((c, i) =>
    String.fromCharCode(c.charCodeAt(0) + key.charCodeAt(i % key.length) - 97)).join('');
  function reorder(text) {
    const cols = Math.ceil(text.length / 3);
    let out = '';
    for (let j = 0; j < cols; j++) {
      for (let i = 0; i < 3; i++) out += text[i * cols + j] ?? ' ';
    }
    return out;
  }
  function showCipher() {
    const text = $('plain').value.replace(/[^\x20-\x7e]/g, '');
    const key = $('key').value.toLowerCase().replace(/[^a-z]/g, '') || 'a';
    const one = swap(text), two = shift(one, key), three = reorder(two);
    [one, two, three].forEach((s, i) => { $(`pass-${i + 1}`).textContent = s; });
  }
  $('plain').addEventListener('input', showCipher);
  $('key').addEventListener('input', showCipher);
  showCipher();
  document.querySelectorAll('form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

  const mini = $('mini-text'), word = mini.textContent, code = shift(swap(word), 'robot');
  let spell = 0;
  async function type(to) {
    const mine = ++spell;
    for (let i = 0; i < word.length; i++) {
      await sleep(55);
      if (mine !== spell) return;
      mini.textContent = to.slice(0, i + 1) + mini.textContent.slice(i + 1);
    }
  }
  $('cipher').addEventListener('pointerenter', () => type(code));
  $('cipher').addEventListener('pointerleave', () => type(word));
  $('cipher').addEventListener('live', (e) => type(e.detail ? code : word));

  /* ----- Education: four years, month by month ----- */
  const year = $('year');
  const EVENTS = [[0, 'Started the degree'], [13, 'Won the robotics competition'], [33, 'Started Python and Django training'], [36, 'Finished the 80 hours'], [44, 'NASA Space Apps, and an internship at 9AM Solution'], [48, 'Finished the degree']];
  function showYear() {
    const m = Number(year.value);
    year.style.setProperty('--at', `${m / 48 * 100}%`);
    // The month belongs to what happened, not to where the slider stands between two of them.
    const [at, what] = EVENTS.filter((e) => e[0] <= m).at(-1);
    const name = `${MONTHS[(at + 1) % 12]} ${2022 + Math.floor((at + 1) / 12)}`;
    $('year-text').children[0].textContent = name;
    $('year-text').children[1].textContent = what;
    year.setAttribute('aria-valuetext', `${name}, ${what}`);
  }
  year.addEventListener('input', showYear);
  showYear();
  let ride = 0;
  function rideYears() {
    if (calm) return;
    cancelAnimationFrame(ride);
    let t0 = 0;
    ride = requestAnimationFrame(function step(now) {
      t0 ||= now;
      const t = Math.min(1, (now - t0) / 2600);
      year.value = Math.round(48 * (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
      showYear();
      if (t < 1) ride = requestAnimationFrame(step);
    });
  }
  year.addEventListener('pointerdown', () => cancelAnimationFrame(ride));
  year.addEventListener('keydown', () => cancelAnimationFrame(ride));

  // The cap is thrown when it is tapped, and when the years are dragged to the end.
  const scatter = (el) => {
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.4;
    for (let i = 0; i < 26; i++) {
      const b = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, f = 90 + Math.random() * 130, dx = Math.cos(a) * f, dy = Math.sin(a) * f;
      b.className = 'bit';
      b.style.cssText = `left:${x}px;top:${y}px;background:var(--${['c1', 'c2', 'c3', 'ink'][i % 4]})`;
      if (i % 3 === 0) b.style.borderRadius = '50%';
      document.body.append(b);
      b.animate([
        { transform: 'translate(0, 0) rotate(0deg) scale(.3)', opacity: 1, easing: 'cubic-bezier(.1, .7, .4, 1)' },
        { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 300}deg) scale(1)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(.5, 0, .9, .6)' },
        { transform: `translate(${dx * 1.5}px, ${dy + 260}px) rotate(${Math.random() * 720}deg) scale(.8)`, opacity: 0 },
      ], { duration: 1300 + Math.random() * 500 }).finished.finally(() => b.remove());
    }
  };
  const cap = document.querySelector('.cap'), hat = cap.querySelector('.hat');
  const toss = () => {
    if (calm) return;
    hat.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -34px', rotate: '-24deg', offset: 0.4 }, { translate: '0 3px', rotate: '4deg', offset: 0.8 }, { translate: '0 0', rotate: '0deg' }], { duration: 900, easing: 'cubic-bezier(.3, .8, .4, 1)' });
    scatter(cap);
  };
  cap.addEventListener('click', toss);
  let before = Number(year.value);
  year.addEventListener('input', () => { const now = Number(year.value); if (now === 48 && before < 48) toss(); before = now; });
  year.addEventListener('pointerdown', () => { before = Number(year.value); });

  document.querySelectorAll('.gpa .num').forEach((t) => countUp(t, 5, 2));

  const ticks = $('ticks');
  for (let i = 0; i < 80; i++) {
    const t = document.createElement('i');
    t.style.setProperty('--i', i);
    ticks.append(t);
  }
  ticks.addEventListener('pointermove', (e) => {
    const r = ticks.getBoundingClientRect(), at = (e.clientX - r.left) / r.width * 80;
    [...ticks.children].forEach((t, i) => t.style.setProperty('--h', Math.max(0, 1 - Math.abs(i - at) / 9).toFixed(2)));
  });
  ticks.addEventListener('pointerleave', () => [...ticks.children].forEach((t) => t.style.removeProperty('--h')));

  let arrived = false;
  new MutationObserver(() => {
    const here = $('education').classList.contains('settled');
    if (here && !arrived) setTimeout(rideYears, 500);
    arrived = here;
  }).observe($('education'), { attributes: true, attributeFilter: ['class'] });

  /* ----- Contact: the squares on the GitHub card ----- */
  const squares = document.querySelector('.squares svg');
  for (let i = 0; i < 40; i++) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x: (i % 10) * 12, y: Math.floor(i / 10) * 14 + 1, width: 9, height: 10, rx: 3 }).forEach(([k, v]) => r.setAttribute(k, v));
    if ([3, 7, 9, 12, 14, 15, 18, 21, 25, 26, 28, 30, 34, 37, 38].includes(i)) { r.classList.add('sq'); r.style.setProperty('--i', i % 10); }
    squares.append(r);
  }

  /* ----- Contact: write to me -----
     "Sent" shows only when the mail service has confirmed it took the message. */
  const form = $('write'), said = $('said'), sendIt = form.querySelector('.send');
  const fields = [...form.querySelectorAll('.field')].map((f) => ({ box: f, input: f.querySelector('input, textarea') }));
  const PROBLEMS = { name: 'Add your name.', email: 'Check your email address, so I can reply.', message: 'Write a message first.' };
  const fine = ({ input }) => input.value.trim() !== '' && input.checkValidity();

  fields.forEach((f) => {
    f.input.addEventListener('input', () => { const ok = fine(f); f.box.classList.toggle('filled', ok); if (ok) f.box.classList.remove('bad'); });
  });
  function tell(text, message) {
    said.replaceChildren(text);
    said.classList.toggle('wrong', !!text);
    if (!message) return;
    const a = document.createElement('a');
    a.href = `mailto:himelpaul23@gmail.com?subject=${encodeURIComponent(`Message from ${message.name}`)}&body=${encodeURIComponent(message.message)}`;
    a.textContent = 'Open it in your email app';
    said.append(' ', a);
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.classList.contains('busy')) return;
    const wrong = fields.filter((f) => !fine(f));
    fields.forEach((f) => { const bad = wrong.includes(f); f.box.classList.toggle('bad', bad); f.input.setAttribute('aria-invalid', bad); });
    if (wrong.length) {
      tell(PROBLEMS[wrong[0].input.name]);
      wrong[0].input.focus();
      if (!calm) wrong.forEach((f) => f.box.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380));
      return;
    }
    const message = Object.fromEntries(fields.map((f) => [f.input.name, f.input.value.trim()]));
    if ('preview' in form.dataset) return tell('This is a preview, so nothing was sent.', message);
    if (!form.dataset.key || form.elements.company.value) return tell('This form isn’t switched on yet, so nothing was sent.', message);
    tell('');
    form.classList.add('busy');
    sendIt.querySelector('span').textContent = 'Sending';
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: form.dataset.key, subject: `Message from ${message.name}`, from_name: 'Portfolio', ...message }),
        signal: stop.signal,
      });
      const answer = await res.json().catch(() => ({}));
      if (!res.ok || answer.success !== true) return tell('That didn’t go through. Your message is still here, so you can try again.', message);
      $('sent-to').textContent = `Sent. Thanks, ${message.name.split(/\s+/)[0]}.`;
      $('sent-at').textContent = message.email;
      form.reset();
      fields.forEach((f) => f.box.classList.remove('filled'));
      form.hidden = true;
      $('sent').hidden = false;
      $('sent').focus({ preventScroll: true });
      dispatchEvent(new Event('sent'));
    } catch {
      tell(stop.signal.aborted ? 'I can’t tell whether that reached me. To be sure, use email instead.' : 'That didn’t go through. Check your connection and try again.', message);
    } finally {
      clearTimeout(timer);
      form.classList.remove('busy');
      sendIt.querySelector('span').textContent = 'Send';
    }
  });
  $('again').addEventListener('click', () => { $('sent').hidden = true; form.hidden = false; fields[0].input.focus(); });

  /* ----- Contact: your time and mine ----- */
  const hour = $('hour');
  const clockText = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
  function showHour() {
    const m = Number(hour.value) * 30, ahead = 360 + new Date().getTimezoneOffset(), mine = m + ahead;
    const day = mine < 0 ? ', the day before' : mine >= 1440 ? ', the next day' : '';
    hour.style.setProperty('--at', `${m / 1410 * 100}%`);
    const part = (mine + 1440) % 1440 / 1440, high = -Math.cos(part * 2 * Math.PI);
    $('heaven').style.setProperty('--day', part.toFixed(4));
    $('heaven').style.setProperty('--dark', Math.max(0, Math.min(1, 0.5 - high * 2.2)).toFixed(3));
    $('mine').textContent = `${clockText((mine + 1440) % 1440)} for me${day}`;
    $('yours').textContent = ahead ? `when it’s ${clockText(m)} for you` : 'and for you. We share a time zone';
    hour.setAttribute('aria-valuetext', clockText(m));
  }
  const nowHour = new Date();
  hour.value = nowHour.getHours() * 2 + (nowHour.getMinutes() >= 30 ? 1 : 0);
  hour.addEventListener('input', showHour);
  showHour();

  /* ----- Education: a certificate opens out of its small picture ----- */
  const viewer = $('viewer'), large = viewer.querySelector('img');
  let from = null;
  const grow = (back) => {
    if (calm || !from) return Promise.resolve();
    const a = from.getBoundingClientRect(), b = large.getBoundingClientRect();
    const small = { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` };
    return large.animate(back ? [{ transform: 'none' }, small] : [small, { transform: 'none' }], { duration: back ? 300 : 480, easing: 'cubic-bezier(.25, 1.05, .35, 1)' }).finished;
  };
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', async () => {
    const card = b.closest('.card');
    from = card.querySelector('.shot img');
    const alt = b.dataset.view === 'nasa' ? 'Galactic Problem Solver certificate, 2025 NASA International Space Apps Challenge, given to Himel Paul' : 'Certificate for 80 hours of Python (Django) training under the EDGE Project, given to Himel Paul';
    large.width = from.width; large.height = from.height;
    large.src = from.currentSrc || from.src;
    large.alt = alt;
    viewer.showModal();
    grow();
    const full = new Image();
    full.src = `assets/certificate-${b.dataset.view}.webp`;
    full.decode().then(() => { if (viewer.open && large.alt === alt) large.src = full.src; }, () => {});
  }));
  const shut = async () => { if (!viewer.open) return; await grow(true); viewer.close(); };
  viewer.addEventListener('click', shut);
  viewer.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });

  // A certificate turns toward the pointer.
  if (!calm && matchMedia('(hover: hover)').matches) document.querySelectorAll('.shot').forEach((s) => {
    const pic = s.querySelector('img');
    s.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      pic.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(y * -12).toFixed(1)}deg) scale(1.03)`;
    });
    s.addEventListener('pointerleave', () => { pic.style.transform = ''; });
  });

  /* ----- Education: say hello in two languages ----- */
  const tongue = $('tongue'), greetIn = () => tongue.classList.toggle('en');
  tongue.addEventListener('click', greetIn);
  tongue.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') greetIn(); });
  firstLook(tongue, () => { if (!calm) setTimeout(greetIn, 600); }, 0.7);

  /* ----- Contact: copy ----- */
  const copy = $('copy'), label = copy.querySelector('span');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('himelpaul23@gmail.com');
        copy.classList.add('done');
        label.textContent = 'Copied';
      } catch {
        label.textContent = 'Couldn’t copy';
      }
      setTimeout(() => { copy.classList.remove('done'); label.textContent = 'Copy email'; }, 2200);
    });
  }
})();
