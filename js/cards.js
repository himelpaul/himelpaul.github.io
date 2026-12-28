// Design and code © 2026 Himel Paul, himelpaul.github.io. All rights reserved. See LICENSE.

// If this page runs anywhere but its own address, make sure the line at the bottom credits the
// design, with a link here. Nothing is sent, blocked or redirected. It stays off on this computer
// and network. If the site moves to a new address, add that address to `own`.
(() => {
  const own = ['himelpaul.github.io', 'himelpaul-github-io.translate.goog'];
  const here = location.hostname.replace(/\.$/, '');
  if (!here || own.includes(here) || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)|\.local(host)?$/.test(here)) return;
  const line = document.querySelector('.owner') || document.createElement('p'), link = document.createElement('a');
  line.className = 'owner';
  link.href = 'https://himelpaul.github.io/';
  link.textContent = 'Himel';
  line.replaceChildren('Design by ', link, '. All rights reserved.');
  if (!line.isConnected) (document.getElementById('deck') || document.body).append(line);
})();

// The page is a hand of cards. Opening a section deals its cards out from the
// profile card on the left (from the buttons at the bottom, on a phone), and
// leaving it gathers them back up.
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 860px)');
  const mouse = matchMedia('(hover: hover)').matches && !calm.matches;
  const LAND = 'cubic-bezier(.22, 1.12, .32, 1)';

  const desk = document.querySelector('.desk');
  const me = $('me');
  const hero = $('hero');
  const names = ['about', 'work', 'projects', 'education', 'contact'];
  const hands = names.map($);
  const tabs = [...document.querySelectorAll('.tabs a')];
  const bar = document.querySelector('.tabs'), strip = document.querySelector('.bar');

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
  const texts = [...rest0.children];
  // How much of the card is showing: 0 is the round photo alone, 1 is the whole card. `ready` keeps the
  // text drawn while it can't be seen. It can't be reached until it shows.
  const unfold = (v, ready = false) => {
    open01 = v;
    rest0.style.visibility = !ready && v < 0.03 ? 'hidden' : '';
    rest0.inert = ready && v < 0.03;
    me.classList.toggle('folded', v < 0.5);
  };
  const clear = () => [me, pane, ...texts].forEach((el) => { el.style.transform = el.style.opacity = ''; });
  let litBox = null;
  function measure() {
    ride(false);
    steps = null;
    clear();
    me.style.left = me.style.top = me.style.width = '';
    me.classList.remove('loose');
    hero.route = null;
    me.style.removeProperty('--disc');
    unfold(1);
    if (!phone.matches) me.style.setProperty('--h', `${me.offsetHeight}px`); // so the stylesheet can centre it
    foot.style.opacity = '';
    if (!onLanding()) { spot = null; return; }
    const s = slot0.getBoundingClientRect(), y = scrollY;
    if (phone.matches) {
      me.style.setProperty('--disc', `${s.width}px`);
      me.style.left = `${s.left + s.width / 2 - me.offsetWidth / 2}px`;
      me.style.top = `${s.top + y - photo.offsetTop}px`;
      unfold(0);
      pane.style.opacity = 0;
      spot = null;
    } else {
      const d = desk.getBoundingClientRect(), k = flipped ? Math.min(1.12, (innerHeight - 130) / me.offsetHeight) : s.width / photo.offsetWidth;
      const left = s.left + s.width / 2 - me.offsetWidth / 2 * k;
      const top = flipped ? s.top + s.height / 2 - me.offsetHeight / 2 * k : s.top - photo.offsetTop * k;
      spot = { from: { x: left, y: top + y, k }, to: { x: d.left, y: parseFloat(getComputedStyle(me).top) }, run: hero.offsetHeight, wide: me.offsetWidth, mid: photo.offsetTop + photo.offsetHeight / 2 };
      // Past the landing the card stands still either way, fixed or sticky, until the page nears its end. It changes over
      // well inside that stretch, so a fast scroll back up never meets it on the change.
      const still = desk.offsetHeight - parseFloat(getComputedStyle(desk).paddingBottom) - me.offsetHeight - spot.to.y;
      pane.style.transformOrigin = `50% ${spot.mid}px`; // the card opens out from the photo
      spot.change = spot.run + Math.max(0, Math.min(innerHeight * 0.6, still / 2));
    }
    const r = lit.getBoundingClientRect();
    litBox = { top: r.top + y, h: r.height, n: -1 };
    // Where the photo is in the window when `t` of the landing has scrolled by, for js/landing.js.
    if (spot) hero.route = (t) => { const p = pose(t); return { x: spot.to.x + p.px, y: spot.to.y + p.py }; };
    hero.dispatchEvent(new Event('route'));
  }
  const foot = document.querySelector('.hero-foot');
  // The card on its way, from 0 (the photo on the landing) to 1 (the card at its place on the left). It stays upright,
  // goes along a slight arc and settles at the end. The photo swells as the skills land in it (js/landing.js).
  // Then the card opens out from the photo, and its lines follow one after another.
  const part = (t, from, to) => { const u = Math.min(1, Math.max(0, (t - from) / (to - from))); return u * u * (3 - 2 * u); };
  const bump = (t, from, to) => Math.sin(Math.min(1, Math.max(0, (t - from) / (to - from))) * Math.PI) ** 2;
  const pose = (t) => {
    const lively = calm.matches ? 0 : 1, e = part(t, 0, 0.94), settle = lively * bump(t, 0.84, 1);
    const k = (spot.from.k + (1 - spot.from.k) * e) * (1 + 0.018 * settle);
    // The middle of the photo.
    const cx = spot.wide / 2, cy = spot.mid, k0 = spot.from.k;
    // The photo swells as the skills land in it. The rest of the card can't be seen until that is over, so the whole
    // card swells, and the photo needs no layer of its own.
    const swell = flipped ? 1 : 1 + lively * (0.05 * bump(t, 0.28, 0.62) + 0.014 * bump(t, 0.32, 0.56) * Math.sin(Math.max(0, t - 0.32) / 0.24 * 5 * Math.PI) ** 2), size = k * swell;
    const px = cx + (spot.from.x - spot.to.x + (k0 - 1) * cx) * (1 - e) - 7 * settle;
    const py = cy + (spot.from.y - spot.to.y + (k0 - 1) * cy) * (1 - e) - lively * 24 * Math.sin(Math.PI * e);
    return {
      px, py, k: size, x: px - size * cx, y: py - size * cy, open: part(t, 0.62, 0.86), foot: Math.max(0, 1 - Math.max(0, e - 0.08) / 0.2),
      line: (i) => (lively ? part(t, 0.64 + i * 0.032, 0.79 + i * 0.032) : part(t, 0.62, 0.86)),
    };
  };
  const moving = [
    [me, (p) => ({ transform: `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) scale(${p.k.toFixed(5)})` })],
    [pane, (p) => ({ opacity: p.open.toFixed(3), transform: `scale(${(0.9 + 0.1 * p.open).toFixed(4)})` })],
    ...texts.map((el, i) => [el, (p) => ({ opacity: p.line(i).toFixed(3), transform: `translateY(${((1 - p.line(i)) * -22).toFixed(2)}px)` })]),
    [foot, (p) => ({ opacity: p.foot.toFixed(3) })],
  ];
  const draw = (p, t) => {
    unfold(p.open);
    if (t >= 1) { clear(); foot.style.opacity = 0; } else for (const [el, look] of moving) Object.assign(el.style, look(p));
  };

  // Where the browser can tie an animation to the scroll, it moves the card by itself: each part is drawn once,
  // and then follows the scroll at every frame the screen can show, however busy this page's code is.
  // Elsewhere, or if the browser turns out not to follow, place() draws each step as before.
  let driven = 'ScrollTimeline' in window && 'rangeStart' in Animation.prototype, proved = false, rides = [], rode = 0, steps = null;
  // The steps of every part along the way, worked out once for a window size. Where a part stands still, the steps in between are left out.
  function plan() {
    const poses = Array.from({ length: 129 }, (_, i) => pose(i / 128));
    return moving.map(([el, look]) => {
      const all = poses.map((p, i) => ({ ...look(p), offset: i / 128 })), same = (a, b) => a.transform === b.transform && a.opacity === b.opacity;
      return [el, all.filter((f, i) => !i || i === 128 || !same(f, all[i - 1]) || !same(f, all[i + 1]))];
    });
  }
  function ride(on) {
    if (on === rides.length > 0) return;
    if (!on) { rides.forEach((a) => a.cancel()); rides = []; return; }
    steps ??= plan();
    try {
      const timeline = new ScrollTimeline({ source: document.scrollingElement, axis: 'block' });
      for (const [el, frames] of steps) rides.push(el.animate(frames, { timeline, rangeStart: '0px', rangeEnd: `${spot.run}px`, fill: 'both' }));
      rode = scrollY;
    } catch { untie(); }
  }
  function untie() {
    driven = hero.tied = false;
    ride(false);
    hero.dispatchEvent(new Event('route'));
  }
  hero.tied = driven; // js/landing.js goes by this
  // Is the card where the scroll says it should be? If not, the code takes over.
  function follows(t, room) {
    if (me.getAnimations().length > 1) return true; // it is also turning or flying in just now
    const m = new DOMMatrix(getComputedStyle(me).transform), p = pose(t);
    if (Math.hypot(m.e - p.x, m.f - p.y) <= room) return true;
    untie();
    return false;
  }

  // Without that, `soft` follows the scroll a moment behind it, so the card glides even when a mouse wheel jumps.
  let soft = 0, was0 = 0;
  function place() {
    const at0 = scrollY, up = at0 < was0;
    was0 = at0;
    strip.classList.toggle('clear', onLanding() && at0 < 4); // the landing fills the whole window
    if (spot) {
      if (driven) soft = at0;
      const t = Math.min(1, Math.max(0, soft / spot.run)), p = pose(t);
      // On its way the card is fixed to the window, so scrolling itself never moves it and nothing has to
      // be corrected in each frame. It goes back into the page a little after it has arrived.
      const loose = t < 1 || at0 < spot.change;
      if (loose !== me.classList.contains('loose')) {
        me.classList.toggle('loose', loose);
        me.style.left = loose ? `${spot.to.x}px` : '';
        me.style.width = loose ? `${spot.wide}px` : '';
      }
      if (driven && !proved && rides.length && Math.abs(at0 - rode) > spot.run * 0.25) proved = follows(t, 60);
      // Once it has arrived it needs no animation, until the page comes back up towards it.
      if (driven && (at0 < spot.run || ((up || rides.length) && at0 < spot.run + innerHeight * 0.25))) {
        if (!rides.length) { draw(p, t); ride(true); }
        unfold(p.open, true);
      } else {
        ride(false);
        draw(p, t);
      }
      if (t > 0.6) level();
    }
    if (onLanding() && litBox) {
      const n = Math.round(Math.max(0, Math.min(1, (innerHeight * 0.92 - litBox.top + at0) / (litBox.h + innerHeight * 0.34))) * litWords.length);
      if (n !== litBox.n) { litBox.n = n; litWords.forEach((w, q) => w.classList.toggle('on', q < n)); }
    }
  }
  let level = () => {};
  let gliding = 0, before = 0;
  function glide(now) {
    const gap = scrollY - soft, dt = Math.max(0, Math.min(0.05, (now - before) / 1000)); // never below 0: a late frame can carry an older time than `before`
    before = now;
    soft = calm.matches || driven || Math.abs(gap) < 0.5 ? scrollY : soft + gap * (1 - Math.exp(-dt * 13));
    place();
    gliding = soft === scrollY ? 0 : requestAnimationFrame(glide);
  }
  addEventListener('scroll', () => { if (!gliding) { before = performance.now(); gliding = requestAnimationFrame(glide); } }, { passive: true });
  addEventListener('resize', () => { measure(); place(); });
  // Once the page rests with the card at its place, it is drawn afresh at its own size, so the photo and the text are
  // sharp. On the way it stays as it is: drawing it again at every pause of a mouse wheel cost more than the move itself.
  let quiet = 0;
  addEventListener('scroll', () => {
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      if (!rides.length) return;
      const t = Math.min(1, Math.max(0, scrollY / spot.run));
      if (!follows(t, 3)) return place();
      if (t < 1) return;
      ride(false);
      draw(pose(t), t);
    }, 160);
  }, { passive: true });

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
    if (was.open !== is.open) [pane, ...texts].forEach((el) => el.animate([{ opacity: was.open }, { opacity: is.open }], run));
  }
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: 0.35 });
  document.querySelectorAll('.hours, .award, .school, .chipline').forEach((c) => seen.observe(c));

  const awake = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('asleep', !e.isIntersecting)));
  document.querySelectorAll('.space, .cars, .orbit, .career, .degree').forEach((c) => { c.classList.add('asleep'); awake.observe(c); });

  function greet(wait = 0) {
    hands[0].classList.add('settled', 'dealt'); // so its heading shows
    if (calm.matches) return;
    words.forEach((w, n) => {
      const way = phone.matches ? [n ? 60 : -60, 0] : [(n ? -1 : 1) * Math.min(260, innerWidth * 0.16), 0];
      w.animate([{ transform: `translate(${way[0]}px, ${way[1]}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: wait, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' });
      [...w.children].forEach((b, i, all) => b.animate([{ transform: 'translateY(.34em) rotate(7deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: wait + 120 + (n ? i : all.length - 1 - i) * 70, easing: LAND, fill: 'backwards' }));
    });
    hero.querySelector('.hero-foot').animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: wait + 350, easing: LAND, fill: 'backwards' });
  }

  /* ----- Work: the job cards stack. Each one stays while the next slides over it, and the last
     one arrives together with the button to Projects. All three get the height of the tallest, so
     that each covers the one before. Where that doesn't fit the window, the cards just scroll. ----- */
  const stack = document.querySelector('.stack'), pile = [...stack.querySelectorAll('article')], after = stack.querySelector('.onward');
  let size = '';
  function fit() {
    if (!stack.clientWidth) return;
    const now = `${stack.clientWidth} ${root.clientHeight}`;
    if (now !== size) { size = now; stack.classList.remove('stacked'); stack.style.removeProperty('--tall'); }
    const css = getComputedStyle(root), tall = Math.max(...pile.map((c) => c.offsetHeight));
    const need = parseFloat(css.getPropertyValue('--top')) + parseFloat(css.getPropertyValue('--low')) + tall + after.offsetHeight + 32;
    stack.style.setProperty('--tall', `${tall}px`);
    stack.classList.toggle('stacked', !phone.matches && need <= root.clientHeight);
  }
  const fitting = new ResizeObserver(fit);
  pile.forEach((c) => fitting.observe(c));
  addEventListener('resize', fit);
  // Tabbing to something on a covered card brings that card back.
  stack.addEventListener('focusin', (e) => {
    const card = e.target.closest('.stack > *');
    if (!e.target.matches(':focus-visible')) return;
    const next = pile[pile.indexOf(card) + 1];
    if (next && next.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom) scrollTo({ top: topFor(card), behavior: 'instant' });
  });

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
  const cardsOf = (hand) => [...hand.children].flatMap((c) => (c.matches('.stack') ? [...pile, after] : [c]));
  const near = (el) => el.getBoundingClientRect().top < innerHeight + 40;

  // Cards further down wait unseen, and come up once when the page reaches them.
  const arrive = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    arrive.unobserve(target);
    target.classList.remove('late');
    target.animate([{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 640, easing: 'cubic-bezier(.2, .8, .3, 1)' });
  }), { rootMargin: '0px 0px -5% 0px' });
  function hold(cards) {
    cards.forEach((c) => {
      const late = !near(c) && !stack.contains(c);
      c.classList.toggle('late', late);
      if (late) arrive.observe(c); else arrive.unobserve(c);
    });
  }

  function deal(hand, wait = 0) {
    hand.classList.remove('settled', 'dealt');
    if (calm.matches) return hand.classList.add('settled', 'dealt');
    hold(cardsOf(hand));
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
    soft = 0;
    measure();
    place();
  }

  async function show(i, { push = true } = {}) {
    mark(i);
    if (push && location.hash !== `#${names[i]}`) try { history.pushState(null, '', `#${names[i]}`); } catch {}
    const mine = ++turn;
    if (i === at) {
      scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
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
    if (i) deal(hands[i], leaving ? 120 : 0); else { hold(cardsOf(hands[0])); greet(60); }
  }

  document.querySelectorAll('.onward').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(names.indexOf(a.getAttribute('href').slice(1)));
  }));

  // Where the page has to be for a card to stand at the top. This reads the card's place in the
  // layout, not where it is drawn. A job card may be held in place, so its own place is counted
  // from the cards before it.
  const topFor = (card) => {
    let y = -parseFloat(getComputedStyle(card).scrollMarginTop);
    const n = pile.indexOf(card);
    if (n > -1) {
      const gap = parseFloat(getComputedStyle(stack).rowGap);
      for (const c of pile.slice(0, n)) y += c.offsetHeight + gap;
      card = stack;
    }
    for (let o = card; o; o = o.offsetParent) y += o.offsetTop;
    return y;
  };
  $('deck').addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]:not(.onward)');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    scrollTo({ top: topFor(document.querySelector(a.hash)), behavior: calm.matches ? 'auto' : 'smooth' });
  });

  /* ----- Section buttons: tap one, or press and slide along them ----- */
  let press = null, sliding = false;
  const slot = (x) => {
    const b = bar.getBoundingClientRect();
    return Math.max(0, Math.min(4, (x - b.left) / b.width * 5 - 0.5));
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
      if (spot) {
        const m0 = new DOMMatrix(getComputedStyle(me).transform);
        measure(); place();
        if (!calm.matches && was.width) me.animate([{ transform: m0.toString() }, { transform: getComputedStyle(me).transform }], { duration: 700, easing: 'cubic-bezier(.3, 1.1, .35, 1)' });
      }
    }
    flipped = !f;
  }
  buttons.forEach((b) => { b.hidden = false; b.addEventListener('click', () => rest(angle + 180, true)); });
  rest(0);

  // The photo nods when a message has been sent.
  const img = photo.querySelector('img');
  addEventListener('sent', () => {
    if (calm.matches) return;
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

  // The drawings on the cards in view play by themselves, one after another.
  if (!calm.matches) {
    const drawn = [...document.querySelectorAll('.project, .go')], inView = new Set();
    let playing = null;
    const look = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target))), { threshold: 0.6 });
    drawn.forEach((c) => look.observe(c));
    const play = (c, on) => { c.classList.toggle('live', on); c.dispatchEvent(new CustomEvent('live', { detail: on })); };
    setInterval(() => {
      const next = drawn.filter((c) => inView.has(c) && !c.classList.contains('open') && !c.matches(':hover'));
      if (playing) play(playing, false);
      playing = next[(next.indexOf(playing) + 1) % next.length] ?? null;
      if (playing) play(playing, true);
    }, 1500);
  }

  // Buttons move a little toward the pointer.
  if (mouse) {
    document.querySelectorAll('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 8}px`);
        b.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
      });
      b.addEventListener('pointerleave', () => { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); });
    });

    // The light on a card follows the pointer.
    $('deck').addEventListener('pointermove', (e) => {
      const c = e.target.closest('.card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--px', `${(e.clientX - r.left).toFixed()}px`);
      c.style.setProperty('--py', `${(e.clientY - r.top).toFixed()}px`);
    }, { passive: true });

    // Cards that open something lean toward the pointer; headings rise under it.
    document.querySelectorAll('.project, .go, .award, .tongue').forEach((c) => {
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

  // On the landing the photo and name follow the pointer a little. Elsewhere only the card does.
  if (mouse) {
    let letterAt = null, last = null, waiting = false, raised = false;
    const settle = () => {
      tilt.style.transform = '';
      img.style.transform = '';
      if (raised) { nameLetters.forEach((l) => lift(l, 0)); words.forEach((w) => { w.style.transform = ''; }); raised = false; }
    };
    level = settle;
    const forget = () => { letterAt = null; };
    addEventListener('resize', forget);
    document.fonts?.ready.then(forget);
    // Where a letter belongs in the page, whatever is moving it just now.
    const placeOf = (el) => {
      let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
      for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      return { x, y };
    };
    const middle = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
    // Browsers also send a move when the page scrolls under a still mouse. So where things are is worked out, not read:
    // reading it in the middle of a scroll makes the page do its layout again in every frame.
    const update = () => {
      waiting = false;
      const { x: cx, y: cy, on } = last;
      const landing = onLanding() && scrollY < innerHeight * 0.6;
      if (held?.moved || (!landing && !on)) return settle();
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      const eye = landing && hero.route ? hero.route(Math.min(1, scrollY / spot.run)) : middle(photo);
      const x = clamp((cx - eye.x) / (landing ? innerWidth / 2 : me.offsetWidth / 2)), y = clamp((cy - eye.y) / (landing ? innerHeight / 2 : me.offsetHeight / 2));
      if (landing) {
        raised = true;
        letterAt ??= nameLetters.map(placeOf);
        const reach = innerWidth * 0.13;
        nameLetters.forEach((l, i) => lift(l, Math.max(0, 1 - Math.hypot(cx - letterAt[i].x, cy + scrollY - letterAt[i].y) / reach)));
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
  function openProject(p) {
    const yes = !p.classList.contains('open');
    const flip = () => { projects.forEach((q) => q.classList.toggle('open', q === p && yes)); mark2(); };
    const tidy = () => {
      const top = topFor(p), below = top - scrollY;
      if (yes && (below < 0 || below > innerHeight * 0.45)) scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
      if (yes) p.dispatchEvent(new CustomEvent('opened'));
    };
    if (calm.matches || !document.startViewTransition) { flip(); tidy(); return; }
    root.classList.add('moving');
    const end = () => { root.classList.remove('moving'); tidy(); };
    document.startViewTransition(flip).finished.then(end, end);
  }
  projects.forEach((p) => p.querySelector('h3 button').addEventListener('click', () => openProject(p)));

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

  /* ----- The time: Dhaka in full, and the other cities with their weekday where it differs ----- */
  const clocks = document.querySelectorAll('[data-time]'), dates = document.querySelectorAll('[data-date]');
  const clock = (timeZone, more) => {
    const format = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', ...more });
    return (now) => Object.fromEntries(format.formatToParts(now).map((p) => [p.type, p.value]));
  };
  const dhaka = clock('Asia/Dhaka', { second: '2-digit' });
  const cities = [...document.querySelectorAll('[data-zone]')].map((el) => ({ el, read: clock(el.dataset.zone) }));
  // Contact: the visitor's own time beside mine. The city is the one their device's time zone is named after.
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  const RENAMED = { Calcutta: 'Kolkata', Katmandu: 'Kathmandu', Dacca: 'Dhaka', Saigon: 'Ho Chi Minh City', Rangoon: 'Yangon', Kiev: 'Kyiv' };
  const last = zone.split('/').at(-1).replaceAll('_', ' ');
  const city = zone.includes('/') && !zone.startsWith('Etc/') ? `${RENAMED[last] ?? last} time` : 'Your device’s time';
  const own = clock(undefined, { second: '2-digit' });
  const apart = (now) => {
    const m = 360 + now.getTimezoneOffset(), h = Math.floor(Math.abs(m) / 60), rest = Math.abs(m) % 60;
    if (!m) return 'same time as you';
    const long = [h && `${h} hour${h > 1 ? 's' : ''}`, rest && `${rest} minutes`].filter(Boolean).join(' ');
    return `${long} ${m > 0 ? 'ahead of' : 'behind'} you`;
  };
  const say = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const mine = document.querySelector('[data-clock]'), digits = ['hm', 'half', 'sec'].map((k) => me.querySelector(`[data-${k}]`));
  function tick() {
    const now = new Date(), here = dhaka(now), yours = own(now);
    say(digits[0], `${here.hour}:${here.minute}`);
    say(digits[1], here.dayPeriod);
    say(digits[2], here.second);
    me.style.setProperty('--sec', Number(here.second) + 1);
    say(mine, `${here.hour}:${here.minute}:${here.second}\u00a0${here.dayPeriod}`);
    say($('you-time'), `${yours.hour}:${yours.minute}:${yours.second}\u00a0${yours.dayPeriod}`);
    say($('you-where'), `${city}, ${yours.weekday}`);
    say($('ahead'), `${apart(now)}, ${here.weekday}`);
    clocks.forEach((t) => { t.textContent = `${here.hour}:${here.minute}:${here.second}\u00a0${here.dayPeriod}`; });
    dates.forEach((d) => { d.textContent = `${here.weekday}, ${here.day} ${here.month} ${here.year}`; });
    cities.forEach(({ el, read }) => {
      const there = read(now);
      el.textContent = `${there.hour}:${there.minute}\u00a0${there.dayPeriod}${there.weekday === here.weekday ? '' : `, ${there.weekday}`}`;
    });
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
    if (i) deal(hands[i], 500); else { hold(cardsOf(hands[0])); greet(620); }
  }
  // The page stays hidden (see .opening in the stylesheet) until the font and the photo are in, but never for long.
  const font = document.fonts ? document.fonts.load('650 40px "DM Sans"') : null;
  const go = () => { root.classList.remove('opening'); start(); };
  Promise.race([Promise.allSettled([font, img.decode?.()]), new Promise((r) => setTimeout(r, 1200))]).then(go);
})();
