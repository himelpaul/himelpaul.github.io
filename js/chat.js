// Design and code © 2026 Himel Paul, himelpaul.github.io. All rights reserved. See LICENSE.
// Projects: one short sample chat on the mental health card. It plays by itself.
// Every line is written here. No model runs on this page.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const chat = document.getElementById('chat');
  // The visitor's line, then the answer
  const CHAT = [
    [...chat.children].map((b) => b.textContent),
    ['Everything I haven’t finished', 'Let’s pick three for tomorrow.'],
    ['Okay, that feels lighter', 'I’m glad. Rest well tonight.'],
  ];
  const EASE = 'cubic-bezier(.3, .9, .3, 1)';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let turn = 0;

  // Make a change, and let every bubble that was there glide to its new place.
  const settle = (change) => {
    const before = [...chat.children].map((b) => [b, b.offsetTop]);
    change();
    for (const [b, top] of before) {
      const by = top - b.offsetTop;
      if (by && b.isConnected) b.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 520, easing: EASE });
    }
  };
  const add = (kind, text) => {
    const b = document.createElement('b');
    b.className = kind;
    b.append(text ?? document.createElement('i'));
    settle(() => {
      chat.append(b);
      while (chat.children.length > 6) chat.firstChild.remove();
    });
    b.animate([{ opacity: 0, transform: 'translateY(22px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: EASE });
    return b;
  };
  // The three dots open out into the answer.
  const open = (b, text) => {
    const w = b.offsetWidth, h = b.offsetHeight, words = document.createElement('span');
    words.textContent = text;
    settle(() => b.replaceChildren(words));
    const W = b.offsetWidth, H = b.offsetHeight;
    words.style.width = `${words.offsetWidth + 1}px`;
    b.animate([{ width: `${w}px`, height: `${h}px` }, { width: `${W}px`, height: `${H}px` }], { duration: 520, easing: EASE }).finished.then(() => { words.style.width = ''; }, () => {});
    words.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 160, fill: 'backwards' });
  };
  async function play() {
    const mine = ++turn, on = async (ms) => { await wait(ms); return mine === turn; };
    while (mine === turn) {
      chat.replaceChildren();
      for (const [line, answer] of CHAT) {
        add('mine', line);
        if (!await on(800)) return;
        const b = add('', null);
        if (!await on(1300)) return;
        open(b, answer);
        if (!await on(2300)) return;
      }
      if (!await on(1600)) return;
      const gone = [...chat.children].map((b) => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }).finished);
      await Promise.all(gone).catch(() => {});
    }
  }
  new IntersectionObserver((es) => { if (es.at(-1).isIntersecting) play(); else turn++; }).observe(chat);
})();
