// The small working pieces inside the cards.
(() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

  // Run something once, the first time its card is properly in view.
  const firstLook = (el, fn, at = 0.5) => {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(fn, 500); } }, { threshold: at });
    io.observe(el);
  };

  /* ----- About: the same twelve pieces as an interface, a chart and a group of people ----- */
  const shapes = $('shapes'), stages = $('stages'), pieces = [];
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('i');
    p.style.setProperty('--i', i);
    shapes.append(p);
    pieces.push(p);
  }
  // left, top, width, height (all % of the box), corner radius in px, ink or not
  const UI = [[0, 0, 100, 13, 10, 1], [0, 19, 27, 81, 14, .16], [32, 19, 32, 36, 14, 1], [68, 19, 32, 36, 14, .16], [32, 61, 68, 8, 6, .16], [32, 74, 68, 8, 6, .16], [32, 87, 42, 13, 20, 1], [4, 26, 19, 5, 4, 1], [4, 37, 15, 5, 4, .3], [4, 48, 17, 5, 4, .3], [4, 59, 13, 5, 4, .3], [79, 87, 21, 13, 20, .16]];
  const BARS = [22, 34, 28, 46, 40, 58, 50, 66, 74, 62, 86, 100].map((h, i) => [i * 8.5, 100 - h, 6, h, 7, i > 8 ? 1 : .3]);
  const PEOPLE = [[50, 50, 26], [22, 38, 15], [78, 36, 17], [30, 78, 16], [72, 80, 15], [50, 14, 14], [8, 62, 10], [93, 62, 11], [16, 12, 9], [84, 9, 9], [51, 92, 9], [6, 92, 7]].map(([x, y, d], i) => [x, y, d, d, 999, i ? (i < 6 ? .55 : .2) : 1]);
  let stage = 0, auto = 0;
  function setStage(n) {
    stage = n;
    stages.style.setProperty('--at', n);
    [...stages.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    const W = shapes.clientWidth, H = shapes.clientHeight;
    if (!W) return;
    pieces.forEach((p, i) => {
      let [l, t, w, h, r, o] = [UI, BARS, PEOPLE][n][i];
      l *= W / 100; t *= H / 100; w *= W / 100; h *= H / 100;
      if (n === 2) { w = h = [UI, BARS, PEOPLE][n][i][2] * Math.min(W, H) / 100; l = Math.max(0, Math.min(W - w, l - w / 2)); t = Math.max(0, Math.min(H - h, t - h / 2)); }
      const set = { '--l': l, '--t': t, '--wd': w, '--ht': h, '--rd': r };
      for (const k in set) p.style.setProperty(k, `${set[k].toFixed(1)}px`);
      p.style.setProperty('--o', o);
    });
  }
  stages.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    clearInterval(auto);
    setStage([...stages.querySelectorAll('button')].indexOf(b));
  });
  new ResizeObserver(() => setStage(stage)).observe(shapes);
  firstLook($('shift'), () => {
    if (calm) return;
    auto = setInterval(() => { setStage((stage + 1) % 3); if (stage === 2) clearInterval(auto); }, 1500);
  }, 0.6);

  /* ----- DocPro: a hundred claims ----- */
  const dots = $('dots');
  for (let i = 0; i < 100; i++) {
    const d = document.createElement('i');
    d.style.setProperty('--i', i);
    if (i >= 93) d.className = 'open';
    dots.append(d);
  }
  if (!calm) {
    const all = [...dots.children];
    dots.addEventListener('pointermove', (e) => {
      const cols = getComputedStyle(dots).gridTemplateColumns.split(' ').length;
      const r = dots.getBoundingClientRect(), cell = r.width / cols;
      const x = (e.clientX - r.left) / cell - 0.5, y = (e.clientY - r.top) / cell - 0.5;
      all.forEach((d, i) => {
        const far = Math.hypot(i % cols - x, Math.floor(i / cols) - y);
        d.style.setProperty('--s', (1 + 0.62 * Math.max(0, 1 - far / 2.8)).toFixed(2));
      });
    });
    dots.addEventListener('pointerleave', () => all.forEach((d) => d.style.removeProperty('--s')));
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
  career.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    const card = document.querySelector(a.getAttribute('href')), stack = card.parentElement;
    // The cards stick while scrolling, so work out the place from the ones above.
    let y = stack.getBoundingClientRect().top + scrollY;
    for (const c of stack.children) { if (c === card) break; y += c.offsetHeight + 16; }
    scrollTo({ top: y - (matchMedia('(max-width: 860px)').matches ? 12 : 100), behavior: calm ? 'auto' : 'smooth' });
    if (!calm) card.animate([{ scale: 1 }, { scale: 1.012 }, { scale: 1 }], { duration: 700, delay: 420, easing: 'ease-in-out' });
  });

  /* ----- Work: compare two sources ----- */
  const compare = $('compare'), rows = [...document.querySelectorAll('#match tbody tr')];
  firstLook($('match'), () => compare.click(), 0.9);
  compare.addEventListener('click', async () => {
    if (compare.disabled) return;
    compare.disabled = true;
    rows.forEach((r) => { r.className = ''; });
    let odd = 0;
    for (const r of rows) {
      r.className = 'now-at';
      await sleep(380);
      const [a, b] = [...r.querySelectorAll('td')].map((c) => c.textContent);
      r.className = a === b ? 'same' : 'differs';
      if (a !== b) odd++;
    }
    $('match-note').textContent = `${odd} of ${rows.length} doesn’t agree, so it gets checked again. Made-up numbers.`;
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

  /* ----- Work: posting payments ----- */
  const post = $('post'), posted = $('posted'), lines = [...document.querySelectorAll('.post li')];
  const money = (n) => `$${n.toFixed(2)}`;
  firstLook(post, () => { if (!calm && !post.dataset.done) post.click(); }, 0.9);
  post.addEventListener('click', async () => {
    if (post.disabled) return;
    if (post.dataset.done) {
      delete post.dataset.done;
      lines.forEach((l) => l.classList.remove('ok'));
      posted.textContent = money(0);
      post.textContent = 'Post the payments';
      return;
    }
    post.disabled = true;
    let sum = 0;
    for (const l of lines) {
      l.classList.add('ok');
      const to = sum + parseFloat(l.querySelector('b').textContent.slice(1));
      for (let k = 1; k <= 6; k++) { posted.textContent = money(sum + (to - sum) * k / 6); await sleep(38); }
      sum = to;
    }
    post.disabled = false;
    post.dataset.done = 1;
    post.textContent = 'Start again';
  });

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

  /* ----- QuickHire: filter ----- */
  const press = (group, on) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === on));
  const jobs = [...document.querySelectorAll('#jobs li')];
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    press($('chips'), b);
    jobs.forEach((j) => {
      const out = !!b.dataset.kind && j.querySelector('em').textContent !== b.dataset.kind;
      j.classList.toggle('out', out);
      j.setAttribute('aria-hidden', out);
    });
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

  /* ----- Rexes Lab: publish a post ----- */
  $('blog').addEventListener('submit', () => {
    const text = $('title').value.trim();
    if (!text) return $('title').focus();
    const li = document.createElement('li'), b = document.createElement('b'), when = document.createElement('span');
    b.textContent = text;
    when.textContent = 'Just now';
    li.append(b, when);
    $('posts').prepend(li);
    while ($('posts').children.length > 3) $('posts').lastElementChild.remove();
    $('title').value = '';
  });

  /* ----- Chatbot: which way a message goes ----- */
  const steps = [...$('steps').children];
  let walk = 0;
  async function route(crisis) {
    const mine = ++walk;
    steps.forEach((s) => s.classList.remove('on', 'passed', 'skip-step'));
    steps[3].textContent = crisis ? 'Flags it as a crisis' : 'Replies';
    await sleep(140);
    for (let i = 0; i < 4; i++) {
      if (mine !== walk) return;
      if (crisis && i === 2) steps[i].classList.add('skip-step', 'passed');
      else steps[i].classList.add('on');
      await sleep(260);
      if (mine !== walk) return;
      if (i < 3) steps[i].classList.add('passed');
      await sleep(300);
    }
  }
  $('asks').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    press($('asks'), b);
    route(b === $('asks').lastElementChild);
  });
  $('chatbot').addEventListener('opened', () => { press($('asks'), $('asks').firstElementChild); route(false); });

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

  /* ----- Education: four years, month by month ----- */
  const year = $('year');
  const EVENTS = [[0, 'Started the degree'], [13, 'Won the robotics competition'], [33, 'Started Python and Django training'], [36, 'Finished the 80 hours'], [44, 'NASA Space Apps, and an internship at 9AM Solution'], [48, 'Finished the degree']];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function showYear() {
    const m = Number(year.value);
    year.style.setProperty('--at', `${m / 48 * 100}%`);
    const name = `${MONTHS[(m + 1) % 12]} ${2022 + Math.floor((m + 1) / 12)}`;
    $('year-text').children[0].textContent = name;
    $('year-text').children[1].textContent = EVENTS.filter((e) => e[0] <= m).at(-1)[1];
    year.setAttribute('aria-valuetext', name);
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

  /* ----- Education: the robot runs its track when the card is pointed at or opened ----- */
  const lane = $('lane'), runner = $('runner'), track = document.querySelector('.track');
  let raf = 0;
  function run() {
    if (raf || calm) return;
    const all = lane.getTotalLength();
    let t0 = 0;
    raf = requestAnimationFrame(function step(now) {
      t0 ||= now;
      const t = Math.min(1, (now - t0) / 1900);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = lane.getPointAtLength(all * eased);
      runner.setAttribute('cx', p.x);
      runner.setAttribute('cy', p.y);
      raf = t < 1 ? requestAnimationFrame(step) : 0;
    });
  }
  track.addEventListener('pointerenter', run);
  let arrived = false;
  new MutationObserver(() => {
    const here = $('education').classList.contains('settled');
    if (here && !arrived) { setTimeout(rideYears, 500); setTimeout(run, 700); }
    arrived = here;
  }).observe($('education'), { attributes: true, attributeFilter: ['class'] });

  /* ----- About: skills that float, bump into each other and can be thrown ----- */
  const pool = $('pool'), kinds = $('kinds'), used = $('used');
  const balls = [...pool.children].map((el) => ({ el, btn: el.firstElementChild, kind: Number(el.dataset.g), x: 0, y: 0, vx: 0, vy: 0, size: 1, want: 1 }));
  let kind = 0, picked = null;
  const small = matchMedia('(max-width: 620px)');
  const wish = () => balls.forEach((o) => {
    const mine = !kind || o.kind === kind;
    o.el.classList.toggle('dim', !mine);
    o.want = (small.matches ? 0.84 : 1) * (mine ? (kind ? 1.12 : 1) : 0.5) * (o === picked ? 1.22 : 1);
  });
  const sayUsed = (name, where) => {
    const b = document.createElement('strong');
    b.textContent = name;
    used.replaceChildren(b, where ? `. ${where}.` : '');
    if (!calm) used.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  };
  function pick(o) {
    picked?.btn.classList.remove('chosen');
    picked = o;
    push(o.x, o.y, 260, o);
    o.btn.classList.add('chosen');
    wish();
    sayUsed(o.btn.dataset.name, o.btn.dataset.in);
  }
  // Sends the others away from one point.
  function push(x, y, power, but) {
    if (calm) return;
    balls.forEach((o) => {
      if (o === but) return;
      const dx = o.x - x, dy = o.y - y, far = Math.hypot(dx, dy) || 1, f = power * Math.max(0, 1 - far / 260);
      o.vx += dx / far * f; o.vy += dy / far * f;
    });
  }
  let threw = false;
  pool.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && !threw) pick(balls.find((o) => o.btn === b));
    threw = false;
  });
  kinds.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    kind = [...kinds.querySelectorAll('button')].indexOf(b);
    kinds.style.setProperty('--at', kind);
    press(kinds, b);
    wish();
  });
  wish();
  if (calm) used.textContent = 'Tap one to see where I used it.';
  if (!calm) {
    pool.classList.add('afloat');
    const R0 = 45;
    let W = 0, H = 0, running = 0, last = 0, clock = 0, mouse = null, grab = null;
    const size = () => {
      const w = pool.clientWidth;
      if (!w || w === W) return;
      const first = !W, k = w / (W || w);
      pool.style.height = `${small.matches ? Math.round(Math.max(370, 184000 / w)) : 370}px`;
      W = w; H = pool.clientHeight;
      // The first time, they grow out of the middle and push each other into place.
      if (first) balls.forEach((o, i) => { const a = i * 2.4, r = Math.sqrt((i + 0.5) / balls.length); o.x = W / 2 + Math.cos(a) * r * W * 0.2; o.y = H / 2 + Math.sin(a) * r * H * 0.2; o.vx = Math.cos(a) * 260; o.vy = Math.sin(a) * 120; o.size = 0.05; o.late = i * 0.035; });
      else balls.forEach((o) => { o.x *= k; });
      wish();
    };
    new ResizeObserver(size).observe(pool);
    const step = (dt) => {
      clock += dt;
      balls.forEach((o, i) => {
        if (o.late > 0) o.late -= dt; else o.size += (o.want - o.size) * Math.min(1, dt * 6);
        if (o === grab?.o) return;
        // A slow drift of its own, and a light pull to the middle for the group being shown.
        o.vx += Math.cos(clock * 0.35 + i * 1.7) * 9 * dt;
        o.vy += Math.sin(clock * 0.42 + i * 2.3) * 9 * dt;
        if (kind && o.kind === kind) { o.vx += (W / 2 - o.x) * 0.9 * dt; o.vy += (H / 2 - o.y) * 1.3 * dt; }
        if (mouse && !grab) {
          const dx = o.x - mouse.x, dy = o.y - mouse.y, far = Math.hypot(dx, dy) || 1, r = R0 * o.size;
          if (far > r && far < r + 70) { const f = (1 - (far - r) / 70) * 240 * dt; o.vx += dx / far * f; o.vy += dy / far * f; }
          else if (far <= r) { o.vx *= 0.9; o.vy *= 0.9; }
        }
        const drag = Math.exp(-dt * 0.9);
        o.vx *= drag; o.vy *= drag;
        o.x += o.vx * dt; o.y += o.vy * dt;
      });
      for (let turns = 0; turns < 3; turns++) {
        for (let a = 0; a < balls.length; a++) for (let b = a + 1; b < balls.length; b++) {
          const p = balls[a], q = balls[b], dx = q.x - p.x, dy = q.y - p.y, far = Math.hypot(dx, dy) || 0.01, over = R0 * (p.size + q.size) - far;
          if (over <= 0) continue;
          const nx = dx / far, ny = dy / far, pin = grab?.o === p ? 0 : grab?.o === q ? 1 : 0.5;
          p.x -= nx * over * pin; p.y -= ny * over * pin;
          q.x += nx * over * (1 - pin); q.y += ny * over * (1 - pin);
          const hit = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (hit < 0) { const k = hit * 0.85; p.vx += k * nx * pin * 1.6; p.vy += k * ny * pin * 1.6; q.vx -= k * nx * (1 - pin) * 1.6; q.vy -= k * ny * (1 - pin) * 1.6; }
        }
        balls.forEach((o) => {
          const r = R0 * o.size;
          if (o.x < r) { o.x = r; o.vx = Math.abs(o.vx) * 0.7; } else if (o.x > W - r) { o.x = W - r; o.vx = -Math.abs(o.vx) * 0.7; }
          if (o.y < r) { o.y = r; o.vy = Math.abs(o.vy) * 0.7; } else if (o.y > H - r) { o.y = H - r; o.vy = -Math.abs(o.vy) * 0.7; }
        });
      }
    };
    const draw = () => balls.forEach((o) => { o.el.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px) scale(${o.size.toFixed(3)})`; });
    const frame = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      if (W) { step(dt); draw(); }
      running = requestAnimationFrame(frame);
    };
    // Runs only while it can be seen.
    new IntersectionObserver((es) => {
      const on = es.at(-1).isIntersecting;
      if (on && !running) { size(); last = performance.now(); running = requestAnimationFrame(frame); }
      if (!on) { cancelAnimationFrame(running); running = 0; }
    }).observe(pool);
    const shake = $('shake');
    shake.hidden = false;
    shake.addEventListener('click', () => {
      balls.forEach((o) => { const a = Math.random() * 6.283, f = 420 + Math.random() * 380; o.vx += Math.cos(a) * f; o.vy += Math.sin(a) * f; });
      shake.animate([0, -5, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320);
    });
    const spot = (e) => { const r = pool.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    pool.addEventListener('dragstart', (e) => e.preventDefault());
    pool.addEventListener('pointermove', (e) => {
      const at = spot(e);
      if (e.pointerType !== 'touch') mouse = at;
      if (!grab || e.pointerId !== grab.id) return;
      if (!grab.moved && Math.hypot(at.x - grab.from.x, at.y - grab.from.y) < 6) return;
      if (!grab.moved) { grab.moved = true; pool.setPointerCapture(e.pointerId); }
      const dt = Math.max(0.008, (e.timeStamp - grab.t) / 1000), nx = at.x - grab.dx, ny = at.y - grab.dy;
      grab.o.vx = grab.o.vx * 0.5 + (nx - grab.o.x) / dt * 0.5;
      grab.o.vy = grab.o.vy * 0.5 + (ny - grab.o.y) / dt * 0.5;
      grab.o.x = nx; grab.o.y = ny; grab.t = e.timeStamp;
    });
    pool.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button');
      threw = false;
      if (!b || !e.isPrimary || e.button) return;
      const o = balls.find((q) => q.btn === b), at = spot(e);
      grab = { o, id: e.pointerId, from: at, dx: at.x - o.x, dy: at.y - o.y, t: e.timeStamp, moved: false };
      o.vx = o.vy = 0;
    });
    const letGo = (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const top = Math.hypot(grab.o.vx, grab.o.vy) / 1100;
      if (top > 1) { grab.o.vx /= top; grab.o.vy /= top; }
      threw = grab.moved;
      grab = null;
      if (threw) setTimeout(() => { threw = false; }, 80);
    };
    addEventListener('pointerup', letGo);
    addEventListener('pointercancel', letGo);
    pool.addEventListener('pointerleave', () => { mouse = null; });
  }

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
  const portrait = (detail) => dispatchEvent(new CustomEvent('portrait', { detail }));

  fields.forEach((f) => {
    f.input.addEventListener('input', () => {
      if (fine(f)) f.box.classList.remove('bad');
      // The portrait reads along as you type.
      const r = f.input.getBoundingClientRect(), line = f.input.value.slice(0, f.input.selectionEnd ?? undefined).length % 48;
      portrait({ x: r.left + r.width * line / 48, y: r.top + r.height / 2 });
    });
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
      form.hidden = true;
      $('sent').hidden = false;
      $('sent').focus({ preventScroll: true });
      portrait({ mood: 'happy' });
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
