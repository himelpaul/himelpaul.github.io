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
    }, { threshold: 0.35 }).observe(el.closest('.claims, .school'));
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
  // They make room for the pointer.
  if (!calm) {
    const size = (p, k) => parseFloat(p.style.getPropertyValue(k));
    shapes.addEventListener('pointermove', (e) => {
      const r = shapes.getBoundingClientRect();
      for (const p of pieces) {
        const x = size(p, '--l') + size(p, '--wd') / 2 - e.clientX + r.left, y = size(p, '--t') + size(p, '--ht') / 2 - e.clientY + r.top;
        const far = Math.hypot(x, y) || 1, push = 16 * Math.max(0, 1 - far / 130) / far;
        p.style.translate = `${(x * push).toFixed(1)}px ${(y * push).toFixed(1)}px`;
      }
    });
    shapes.addEventListener('pointerleave', () => pieces.forEach((p) => { p.style.translate = ''; }));
  }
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
    const cellAt = (e) => {
      const cols = getComputedStyle(dots).gridTemplateColumns.split(' ').length;
      const r = dots.getBoundingClientRect(), cell = r.width / cols;
      return { cols, x: (e.clientX - r.left) / cell - 0.5, y: (e.clientY - r.top) / cell - 0.5 };
    };
    dots.addEventListener('pointermove', (e) => {
      const { x, y, cols } = cellAt(e);
      all.forEach((d, i) => {
        const far = Math.hypot(i % cols - x, Math.floor(i / cols) - y);
        d.style.setProperty('--s', (1 + 0.62 * Math.max(0, 1 - far / 2.8)).toFixed(2));
      });
    });
    dots.addEventListener('pointerleave', () => all.forEach((d) => d.style.removeProperty('--s')));
    // A tap sends a wave through them.
    dots.addEventListener('click', (e) => {
      const { x, y, cols } = cellAt(e);
      all.forEach((d, i) => d.animate([{ scale: 1 }, { scale: 1.75 }, { scale: 0.8 }, { scale: 1 }], { duration: 520, delay: Math.hypot(i % cols - x, Math.floor(i / cols) - y) * 42, easing: 'ease-in-out' }));
    });
  }
  countUp($('resolved'), 93);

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

  /* ----- Work: posting payments ----- */
  const post = $('post'), posted = $('posted'), lines = [...document.querySelectorAll('.post li')];
  const money = (n) => `$${n.toFixed(2)}`;
  firstLook(post, () => { if (!calm && !post.dataset.done) post.click(); }, 0.9);
  // Each amount leaves its line and lands in the total.
  async function carry(from) {
    if (calm || !from.checkVisibility?.()) return;
    const a = from.getBoundingClientRect(), b = posted.getBoundingClientRect(), chip = Object.assign(document.createElement('span'), { className: 'flying', textContent: from.textContent });
    chip.setAttribute('aria-hidden', 'true');
    document.body.append(chip);
    const at = (r) => [r.right - chip.offsetWidth + 11, r.top + r.height / 2 - chip.offsetHeight / 2], [ax, ay] = at(a), [bx, by] = at(b);
    await chip.animate([
      { transform: `translate(${ax}px, ${ay}px) scale(.9)`, easing: 'cubic-bezier(.4, 0, .6, 1)' },
      { transform: `translate(${(ax + bx) / 2 - 64}px, ${(ay + by) / 2}px) scale(1.12)`, easing: 'cubic-bezier(.4, 0, .5, 1)' },
      { transform: `translate(${bx}px, ${by}px) scale(.9)` },
    ], { duration: 460 }).finished;
    chip.remove();
    posted.animate([{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
  }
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
      await carry(l.lastElementChild);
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

  document.querySelectorAll('.gpa text').forEach((t) => countUp(t, 5, 2));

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
