// The page is a hand of cards. Opening a section deals its cards out from the
// profile card on the left (from the buttons at the bottom, on a phone), and
// leaving it gathers them back up.
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 860px)');
  const LAND = 'cubic-bezier(.22, 1.12, .32, 1)';

  const desk = document.querySelector('.desk');
  const me = $('me');
  const hero = $('hero');
  const names = ['about', 'work', 'projects', 'education', 'contact'];
  const hands = names.map($);
  const tabs = [...document.querySelectorAll('.tabs a')];
  const bar = document.querySelector('.tabs');

  const letters = (el, tag) => {
    const out = [...el.textContent].map((ch, i) => {
      const s = document.createElement(tag);
      s.textContent = ch;
      s.style.setProperty('--i', i);
      s.setAttribute('aria-hidden', 'true');
      return s;
    });
    el.replaceChildren(...out);
    return out;
  };
  document.querySelectorAll('h2').forEach((h) => { h.setAttribute('aria-label', h.textContent); letters(h, 'span'); });
  document.querySelector('h1').setAttribute('aria-label', 'Himel Paul');
  const words = [...document.querySelectorAll('.word')];
  const nameLetters = words.flatMap((w) => letters(w, 'b'));

  // The About text lights up word by word as it is read.
  const lit = $('lit');
  const litWords = lit.textContent.trim().split(/\s+/).map((w) => Object.assign(document.createElement('span'), { textContent: w }));
  lit.replaceChildren(...litWords.flatMap((w) => [w, ' ']));

  /* ----- Landing: the profile card starts between the words of the name and
     moves to its place on the left as the page scrolls ----- */
  const slot0 = $('slot');
  let spot = null;
  const onLanding = () => names[at] === 'about';
  const photo = $('photo'), pane = me.querySelector('.front .pane'), rest0 = me.querySelector('.rest');
  let open01 = 1, flipped = false;
  // How much of the card is showing: 0 is the round photo alone, 1 is the whole card.
  const unfold = (v) => {
    if (v === open01) return;
    open01 = v;
    pane.style.opacity = v;
    rest0.style.opacity = v;
    rest0.style.transform = v < 1 ? `translateY(${(1 - v) * -26}px)` : '';
    rest0.style.visibility = v < 0.03 ? 'hidden' : '';
    me.classList.toggle('folded', v < 0.5);
  };
  let litBox = null;
  function measure() {
    me.style.transform = me.style.left = me.style.top = '';
    me.style.removeProperty('--disc');
    unfold(1);
    foot.style.opacity = '';
    if (!onLanding()) { spot = null; return; }
    const s = slot0.getBoundingClientRect(), y = scrollY;
    if (phone.matches) {
      me.style.setProperty('--disc', `${s.width}px`);
      me.style.left = `${s.left + s.width / 2 - me.offsetWidth / 2}px`;
      me.style.top = `${s.top + y - photo.offsetTop}px`;
      unfold(0);
      spot = null;
    } else {
      const d = desk.getBoundingClientRect(), k = flipped ? Math.min(1.12, (innerHeight - 130) / me.offsetHeight) : s.width / photo.offsetWidth;
      const left = s.left + s.width / 2 - me.offsetWidth / 2 * k;
      const top = flipped ? s.top + s.height / 2 - me.offsetHeight / 2 * k : s.top - photo.offsetTop * k;
      spot = { from: { x: left, y: top + y, k }, to: { x: d.left, y: parseFloat(getComputedStyle(me).top) }, run: hero.offsetHeight };
    }
    const r = lit.getBoundingClientRect();
    litBox = { top: r.top + y, h: r.height, n: -1 };
  }
  const foot = document.querySelector('.hero-foot');
  function place() {
    const at0 = scrollY;
    if (spot) {
      const t = Math.min(1, Math.max(0, at0 / spot.run));
      const e = t * t * (3 - 2 * t);
      const k = spot.from.k + (1 - spot.from.k) * e;
      const natural = Math.max(spot.to.y, spot.run + spot.to.y - at0);
      const x = (spot.from.x - spot.to.x) * (1 - e);
      const y = spot.from.y + (spot.to.y - spot.from.y) * e - natural;
      me.style.transform = t < 1 ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${k.toFixed(4)})` : '';
      unfold(Math.max(0, Math.min(1, (e - 0.74) / 0.24)));
      foot.style.opacity = Math.max(0, Math.min(1, 1 - (e - 0.08) / 0.2)).toFixed(2);
      if (t > 0.6) level();
    }
    if (onLanding() && litBox) {
      const n = Math.round(Math.max(0, Math.min(1, (innerHeight * 0.92 - litBox.top + at0) / (litBox.h + innerHeight * 0.34))) * litWords.length);
      if (n !== litBox.n) { litBox.n = n; litWords.forEach((w, q) => w.classList.toggle('on', q < n)); }
    }
  }
  let level = () => {};
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } }, { passive: true });
  addEventListener('resize', () => { measure(); place(); });

  // Carry the profile card from wherever it was to wherever it now belongs.
  const where = () => ({ r: photo.getBoundingClientRect(), open: open01 });
  function fly(was) {
    if (calm.matches || phone.matches || !was.r.width) return;
    const is = where(), box = me.getBoundingClientRect();
    const m = new DOMMatrix(getComputedStyle(me).transform);
    const o = { x: box.left - m.e, y: box.top - m.f };
    const k = was.r.width / is.r.width;
    const run = { duration: 720, easing: 'cubic-bezier(.3, 1.02, .3, 1)' };
    me.animate([
      { translate: `${was.r.left - o.x - k * (is.r.left - o.x)}px ${was.r.top - o.y - k * (is.r.top - o.y)}px`, scale: k },
      { translate: '0px 0px', scale: 1 },
    ], run);
    if (was.open !== is.open) [pane, rest0].forEach((el) => el.animate([{ opacity: was.open }, { opacity: is.open }], run));
  }
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: 0.35 });
  document.querySelectorAll('.claims, .hours, .award, .school').forEach((c) => seen.observe(c));

  const awake = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('asleep', !e.isIntersecting)));
  document.querySelectorAll('.space, .cars, .orbit, .career, .degree').forEach((c) => { c.classList.add('asleep'); awake.observe(c); });

  function greet(wait = 0) {
    if (calm.matches) return;
    words.forEach((w, n) => {
      const way = phone.matches ? [n ? 60 : -60, 0] : [(n ? -1 : 1) * Math.min(260, innerWidth * 0.16), 0];
      w.animate([{ transform: `translate(${way[0]}px, ${way[1]}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: wait, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' });
      [...w.children].forEach((b, i, all) => b.animate([{ transform: 'translateY(.34em) rotate(7deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: wait + 120 + (n ? i : all.length - 1 - i) * 70, easing: LAND, fill: 'backwards' }));
    });
    hero.querySelector('.hero-foot').animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: wait + 350, easing: LAND, fill: 'backwards' });
  }

  /* ----- Dealing ----- */
  let at = -1, turn = 0;

  const deckOrigin = () => {
    if (phone.matches) return { x: innerWidth / 2, y: innerHeight - 40 };
    const r = me.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const offset = (el, from) => {
    const r = el.getBoundingClientRect();
    return { x: from.x - (r.left + r.width / 2), y: from.y - (r.top + r.height / 2) };
  };
  const cardsOf = (hand) => [...hand.children].flatMap((c) => (c.matches('.stack') ? [...c.children] : [c]));
  const near = (el) => el.getBoundingClientRect().top < innerHeight + 40;

  function deal(hand, wait = 0) {
    hand.classList.remove('settled', 'dealt');
    if (calm.matches) return hand.classList.add('settled', 'dealt');
    const from = deckOrigin();
    const cards = cardsOf(hand);
    const moves = cards.map((c) => (near(c) ? offset(c, from) : null));
    cards.forEach((c, i) => {
      const m = moves[i];
      if (!m) return;
      const lean = (i % 2 ? 1 : -1) * (c.matches('.head') ? 3 : 7);
      c.animate([
        { transform: `translate(${m.x}px, ${m.y}px) rotate(${lean}deg) scale(.36)`, opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: 'none', opacity: 1 },
      ], { duration: 780, delay: wait + i * 70, easing: LAND, fill: 'backwards' });
    });
    void hand.offsetWidth; // so letters and dots start from their resting state
    setTimeout(() => hand.classList.add('settled'), wait + 160);
    setTimeout(() => hand.classList.add('dealt'), wait + 620 + cards.length * 60);
  }

  async function gather(hand) {
    if (calm.matches) return;
    const from = deckOrigin();
    const cards = cardsOf(hand).filter((c) => near(c) && c.getBoundingClientRect().bottom > 0);
    const moves = cards.map((c) => offset(c, from));
    const runs = cards.map((c, i) => c.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${moves[i].x}px, ${moves[i].y}px) scale(.4)`, opacity: 0 }],
      { duration: 240, delay: (cards.length - 1 - i) * 22, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' },
    ));
    await Promise.allSettled(runs.map((r) => r.finished));
    return runs;
  }

  function mark(i) {
    bar.style.setProperty('--at', i);
    tabs.forEach((t, n) => (n === i ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')));
  }

  function open(i) {
    hands.forEach((h, n) => h.classList.toggle('on', n === i));
    desk.dataset.at = hero.dataset.at = names[i];
    scrollTo(0, 0);
    measure();
    place();
  }

  async function show(i, { push = true, then } = {}) {
    mark(i);
    if (push && location.hash !== `#${names[i]}`) try { history.pushState(null, '', `#${names[i]}`); } catch {}
    const mine = ++turn;
    if (i === at) {
      scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
      then?.();
      return;
    }
    const old = hands[at];
    at = i;
    const leaving = old === hands[0];
    if (leaving && scrollY < innerHeight * 0.8 && !calm.matches) {
      words.forEach((w, n) => w.animate([{ opacity: 1 }, { transform: `translateX(${n ? 90 : -90}px)`, opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' }));
    }
    const runs = old && await gather(old);
    if (mine !== turn) { runs?.forEach((r) => r.cancel()); return; }
    const was = where();
    open(i);
    runs?.forEach((r) => r.cancel());
    words.forEach((w) => w.getAnimations().forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); }));
    fly(was);
    if (i) deal(hands[i], leaving ? 120 : 0); else greet(60);
    then?.();
  }

  document.querySelectorAll('.onward').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(names.indexOf(a.getAttribute('href').slice(1)));
  }));

  /* ----- Section buttons: tap one, or press and slide along them ----- */
  let press = null, sliding = false;
  const slot = (x) => {
    const a = tabs[0].getBoundingClientRect(), z = tabs[4].getBoundingClientRect();
    return Math.max(0, Math.min(4, (x - a.left - a.width / 2) / ((z.left - a.left) / 4)));
  };
  tabs.forEach((t, i) => t.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (e.detail === 0 || !sliding) show(i);
  }));
  bar.addEventListener('dragstart', (e) => e.preventDefault());
  bar.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) press = { x: e.clientX, id: e.pointerId }; });
  addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (!sliding && Math.abs(e.clientX - press.x) > 8) { sliding = true; bar.classList.add('sliding'); bar.setPointerCapture(e.pointerId); }
    if (!sliding) return;
    const s = slot(e.clientX);
    bar.style.setProperty('--at', s.toFixed(3));
    tabs.forEach((t, n) => (n === Math.round(s) ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')));
  });
  const release = (e) => {
    if (!press || e.pointerId !== press.id) return;
    press = null;
    if (!sliding) return;
    bar.classList.remove('sliding');
    if (e.type === 'pointercancel') mark(at); else show(Math.round(slot(e.clientX)));
    setTimeout(() => { sliding = false; }); // after the click that follows
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.target.closest('input, textarea, select, [role="group"]')) return;
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (way && names[at + way]) { e.preventDefault(); show(at + way); }
  });

  const fromHash = () => Math.max(0, names.indexOf(location.hash.slice(1)));
  addEventListener('popstate', () => show(fromHash(), { push: false }));

  /* ----- Profile card: leans toward the pointer, turns over on a tap or a drag ----- */
  const tilt = me.querySelector('.tilt');
  const front = me.querySelector('.front'), back = me.querySelector('.back');
  const buttons = [...document.querySelectorAll('[data-turn]')];
  let angle = 0, held = null;
  const facing = () => Math.round(angle / 180) % 2 === 0;
  const setAngle = (a) => { angle = a; me.style.setProperty('--turn', `${a}deg`); };
  function rest(a, focus) {
    setAngle(a);
    const f = facing();
    front.inert = !f;
    back.inert = f;
    if (focus && open01 > 0.4) (f ? buttons[0] : buttons[1]).focus({ preventScroll: true });
    me.classList.toggle('over', !f);
    if (flipped === f && onLanding()) {
      // On the landing the back is a whole card, so it needs its own size and place.
      flipped = !f;
      const was = me.getBoundingClientRect();
      if (!phone.matches && scrollY < spot?.run * 0.4) {
        const m0 = new DOMMatrix(getComputedStyle(me).transform);
        measure(); place();
        if (!calm.matches && was.width) me.animate([{ transform: m0.toString() }, { transform: getComputedStyle(me).transform }], { duration: 700, easing: 'cubic-bezier(.3, 1.1, .35, 1)' });
      }
    }
    flipped = !f;
  }
  buttons.forEach((b) => { b.hidden = false; b.addEventListener('click', () => rest(angle + 180, true)); });
  rest(0);

  /* The photo: it leans away from the pointer a little, inside its circle. */
  const img = photo.querySelector('img');
  addEventListener('portrait', (e) => {
    if (calm.matches || e.detail.mood !== 'happy') return;
    img.animate([{ transform: 'none' }, { transform: 'translateY(3%) scale(1.03)' }, { transform: 'translateY(-1%) scale(1.02)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  });

  // The name breathes: now and then a slow wave runs through its letters.
  const lift = (l, n) => { l.style.transform = n > 0.01 ? `translateY(${(-0.13 * n).toFixed(3)}em) scale(${(1 + 0.07 * n).toFixed(3)})` : ''; };
  if (!calm.matches) {
    let touched = 0;
    addEventListener('pointermove', () => { touched = performance.now(); }, { passive: true });
    setInterval(() => {
      if (document.hidden || !onLanding() || scrollY > innerHeight * 0.4 || performance.now() - touched < 3500) return;
      nameLetters.forEach((l, i) => l.animate([{ transform: 'none' }, { transform: 'translateY(-.1em)' }, { transform: 'none' }], { duration: 900, delay: i * 85, easing: 'ease-in-out' }));
    }, 5200);
  }

  // Without a mouse, a project's drawing plays when its card reaches the middle of the screen.
  if (!matchMedia('(hover: hover)').matches && !calm.matches) {
    const middle = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    document.querySelectorAll('.project').forEach((p) => middle.observe(p));
  }

  // Buttons move a little toward the pointer.
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    document.querySelectorAll('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 8}px`);
        b.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
      });
      b.addEventListener('pointerleave', () => { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); });
    });
  }

  // Cards that open something lean toward the pointer; headings thicken under it.
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    document.querySelectorAll('.project, .go, .school, .track, .award').forEach((c) => {
      c.classList.add('lean');
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), hold = c.classList.contains('open') ? 0 : Math.min(1, 380 / r.width);
        c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9 * hold}deg`);
        c.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -7 * hold}deg`);
      });
      const flat = () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
      c.addEventListener('pointerleave', flat);
      c.addEventListener('click', flat);
    });
    document.querySelectorAll('.head').forEach((head) => {
      const spans = [...head.querySelectorAll('h2 span')];
      let mid = null;
      head.addEventListener('pointerenter', () => { mid = spans.map((s) => { const b = s.getBoundingClientRect(); return b.left + b.width / 2; }); });
      head.addEventListener('pointermove', (e) => mid && spans.forEach((s, i) => { s.style.transform = `translateY(${(-0.16 * Math.max(0, 1 - Math.abs(e.clientX - mid[i]) / 80)).toFixed(3)}em)`; }));
      head.addEventListener('pointerleave', () => spans.forEach((s) => { s.style.transform = ''; }));
    });
  }

  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    let boxes = null, last = null, waiting = false;
    const settle = () => {
      tilt.style.transform = '';
      img.style.transform = '';
      if (boxes) { nameLetters.forEach((l) => lift(l, 0)); words.forEach((w) => { w.style.transform = ''; }); }
    };
    level = settle;
    const forget = () => { boxes = null; };
    addEventListener('resize', forget);
    addEventListener('scroll', forget, { passive: true });
    // Read positions once, then only write: nothing here makes the page work out its layout again.
    const update = () => {
      waiting = false;
      const { x: cx, y: cy, on } = last;
      const landing = onLanding() && scrollY < innerHeight * 0.6;
      if (held?.moved || (!landing && !on)) return settle();
      if (!boxes) {
        const r = photo.getBoundingClientRect(), mine = me.getBoundingClientRect();
        boxes = { photo: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, card: mine, letters: nameLetters.map((l) => { const b = l.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }) };
      }
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      const x = clamp((cx - boxes.photo.x) / (landing ? innerWidth / 2 : boxes.card.width / 2));
      const y = clamp((cy - boxes.photo.y) / (landing ? innerHeight / 2 : boxes.card.height / 2));
      if (landing) {
        const reach = innerWidth * 0.13;
        nameLetters.forEach((l, i) => lift(l, Math.max(0, 1 - Math.hypot(cx - boxes.letters[i].x, cy - boxes.letters[i].y) / reach)));
        words.forEach((w, n) => { w.style.transform = `translate(${(x * (n ? 8 : -8)).toFixed(1)}px, ${(y * -5).toFixed(1)}px)`; });
      }
      tilt.style.transform = `rotateX(${(-y * (landing ? 9 : 4)).toFixed(2)}deg) rotateY(${(x * (landing ? 13 : 6)).toFixed(2)}deg)`;
      img.style.transform = `translate(${(x * 2.2).toFixed(2)}%, ${Math.max(0, y * 1.6).toFixed(2)}%) scale(1.035)`;
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || (!e.clientX && !e.clientY)) return;
      last = { x: e.clientX, y: e.clientY, on: me.contains(e.target) };
      if (!waiting) { waiting = true; requestAnimationFrame(update); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', settle);
  }
  // On the landing the buttons are folded away, so a tap anywhere on the card turns it.
  me.addEventListener('click', (e) => {
    if (e.target.closest('a, button') || open01 > 0.4) return;
    rest(angle + 180);
  });
  me.addEventListener('dragstart', (e) => e.preventDefault());
  me.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) held = { x: e.clientX, id: e.pointerId, from: angle, moved: false }; });
  addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return;
    const dx = e.clientX - held.x;
    if (!held.moved && Math.abs(dx) > 8) {
      held.moved = true;
      me.classList.add('held');
      me.setPointerCapture(e.pointerId);
      getSelection()?.removeAllRanges();
    }
    if (held.moved) setAngle(held.from + dx / me.offsetWidth * 165);
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    const h = held;
    held = null;
    if (!h.moved) return;
    me.classList.remove('held');
    const by = angle - h.from;
    rest(h.from + (Math.abs(by) > 45 && e.type === 'pointerup' ? Math.sign(by) * 180 : 0));
    // The drag may have ended on a link: don't follow it.
    const stop = (c) => { c.preventDefault(); c.stopPropagation(); };
    me.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => me.removeEventListener('click', stop, { capture: true }), 60);
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  document.querySelector('.down').addEventListener('click', (e) => {
    e.preventDefault();
    scrollTo({ top: hero.offsetHeight, behavior: calm.matches ? 'auto' : 'smooth' });
  });

  /* ----- Projects: one card opens in place, the rest move over ----- */
  const projects = [...document.querySelectorAll('.project')];
  projects.forEach((p) => { p.style.setProperty('--name', `card-${p.id}`); });
  const mark2 = () => projects.forEach((p) => p.querySelector('h3 button').setAttribute('aria-expanded', p.classList.contains('open')));
  mark2();
  function openProject(p, yes = !p.classList.contains('open'), quiet = false) {
    const flip = () => { projects.forEach((q) => q.classList.toggle('open', q === p && yes)); mark2(); };
    const tidy = () => {
      const r = p.getBoundingClientRect(), top = phone.matches ? 12 : 88;
      if (yes && (r.top < top || r.top > innerHeight * 0.55)) scrollBy({ top: r.top - top, behavior: calm.matches || quiet ? 'auto' : 'smooth' });
      if (yes) p.dispatchEvent(new CustomEvent('opened'));
    };
    if (quiet || calm.matches || !document.startViewTransition) { flip(); tidy(); return; }
    root.classList.add('moving');
    const end = () => { root.classList.remove('moving'); tidy(); };
    document.startViewTransition(flip).finished.then(end, end);
  }
  projects.forEach((p) => p.querySelector('h3 button').addEventListener('click', () => openProject(p)));

  /* ----- Home: a small pile of project cards ----- */
  const pile = $('pile');
  const slips = [...pile.children];
  let order = slips.map((_, i) => i), busy = false;
  const stack = () => order.forEach((s, n) => {
    slips[s].style.setProperty('--n', n);
    slips[s].classList.toggle('first', n === 0);
    slips[s].tabIndex = n ? -1 : 0;
    n ? slips[s].setAttribute('aria-hidden', 'true') : slips[s].removeAttribute('aria-hidden');
  });
  stack();
  function nextSlip(way = 1) {
    if (busy) return;
    const top = slips[order[0]];
    const under = () => {
      order.push(order.shift());
      top.classList.remove('away', 'held');
      stack();
      top.style.removeProperty('--x');
      top.style.removeProperty('--a');
      busy = false;
    };
    if (calm.matches) return under();
    busy = true;
    top.classList.remove('held');
    top.classList.add('away');
    top.style.setProperty('--x', `${way * 112}%`);
    top.style.setProperty('--a', `${way * 9}deg`);
    setTimeout(under, 270);
  }
  $('next').hidden = false;
  $('next').addEventListener('click', () => nextSlip());
  slips.forEach((s) => {
    let grab = null, dragged = false;
    s.addEventListener('dragstart', (e) => e.preventDefault());
    s.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0 && !busy) { grab = { x: e.clientX, id: e.pointerId }; dragged = false; } });
    s.addEventListener('pointermove', (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const dx = e.clientX - grab.x;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; s.classList.add('held'); s.setPointerCapture(e.pointerId); }
      if (dragged) { s.style.setProperty('--x', `${dx}px`); s.style.setProperty('--a', `${dx / 26}deg`); }
    });
    const end = (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const dx = e.clientX - grab.x;
      grab = null;
      if (!dragged) return;
      if (Math.abs(dx) > 70 && e.type === 'pointerup') return nextSlip(Math.sign(dx));
      s.classList.remove('held');
      s.style.removeProperty('--x');
      s.style.removeProperty('--a');
    };
    s.addEventListener('pointerup', end);
    s.addEventListener('pointercancel', end);
    s.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (dragged) { dragged = false; return; }
      const p = $(s.dataset.open);
      show(2, { then: () => openProject(p, true, true) });
    });
  });

  /* ----- Dark and white ----- */
  const theme = $('theme');
  const relabel = () => {
    const dark = root.classList.contains('dark');
    theme.setAttribute('aria-label', dark ? 'Use white mode' : 'Use dark mode');
    $('tint').content = dark ? '#0b0c0e' : '#ffffff';
  };
  theme.hidden = false;
  relabel();
  theme.addEventListener('click', () => {
    const flip = () => {
      const dark = root.classList.toggle('dark');
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
      relabel();
    };
    if (!document.startViewTransition || calm.matches) return flip();
    const r = theme.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty('--tx', `${x}px`);
    root.style.setProperty('--ty', `${y}px`);
    root.style.setProperty('--tr', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    root.classList.add('swap');
    document.startViewTransition(flip).finished.finally(() => root.classList.remove('swap'));
  });

  /* ----- Dhaka time: only the digits that change roll over ----- */
  const clocks = [...document.querySelectorAll('[data-time]')];
  const dhaka = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', second: '2-digit' });
  let shown = '';
  function tick() {
    const text = dhaka.format(new Date()).replace(/\s/g, '\u00a0');
    if (text.length !== shown.length) {
      clocks.forEach((t) => t.replaceChildren(...[...text].map((c) => Object.assign(document.createElement('i'), { textContent: c }))));
    } else {
      [...text].forEach((c, i) => {
        if (c === shown[i]) return;
        for (const t of clocks) {
          t.children[i].textContent = c;
          if (!calm.matches && t.checkVisibility?.({ visibilityProperty: true, opacityProperty: true })) t.children[i].animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: LAND });
        }
      });
    }
    shown = text;
    setTimeout(tick, 1000 - Date.now() % 1000 + 5);
  }
  tick();

  /* ----- Opening: the profile card arrives, turns to its front, then deals ----- */
  try { history.scrollRestoration = 'manual'; } catch {}
  function start() {
    scrollTo(0, 0);
    const i = fromHash();
    at = i;
    open(i);
    mark(i);
    if (calm.matches) return hands[i].classList.add('settled', 'dealt');
    const turner = me.querySelector('.turner');
    const flip = (wait) => turner.animate([{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(0deg)' }], { duration: 1100, delay: wait, easing: 'cubic-bezier(.35, 1.15, .4, 1)', fill: 'backwards' });
    if (me.getClientRects().length) {
      me.animate([{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: LAND, fill: 'backwards' });
      flip(100);
    }
    if (i) deal(hands[i], 500); else greet(620);
  }
  const font = document.fonts ? document.fonts.load('650 40px "DM Sans"') : Promise.resolve();
  // Hold the first paint of the cards until the font is in, but never for long.
  desk.style.visibility = hero.style.visibility = 'hidden';
  const go = () => { desk.style.visibility = hero.style.visibility = ''; start(); };
  Promise.race([font, new Promise((r) => setTimeout(r, 900))]).then(go, go);
})();
