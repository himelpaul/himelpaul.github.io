// Design and code © 2026 Himel Paul, himelpaul.github.io. All rights reserved. See LICENSE.
// About: “How I work”, as four short drawn stories. Each one plays by itself while it is on screen,
// and a tap starts it again. The drawings in index.html stand finished, so this file only says how
// each part gets there: a list of [milliseconds, look, easing to the next]. PACE speeds all of it up.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const OUT = 'cubic-bezier(.2, .8, .2, 1)', SPRING = 'cubic-bezier(.3, 1.5, .5, 1)', SWING = 'ease-in-out', PACE = 1.45 * 1.1;
  const at = (x, y, more = '') => ({ transform: `translate(${x}px, ${y}px) ${more}` });
  const GONE = { transform: 'scale(0)' }, HOME = { transform: 'none' };

  // The usual ways to arrive.
  const pop = (ms) => [[ms, GONE, SPRING], [ms + 480, HOME]];
  const draw = (ms, time = 500) => [[ms, { strokeDashoffset: 1, opacity: 0 }], [ms + 1, { strokeDashoffset: 1, opacity: 1 }, SWING], [ms + time, { strokeDashoffset: 0, opacity: 1 }]];
  const show = (ms, from = 0, to = 1) => [[ms, { opacity: from }], [ms + 350, { opacity: to }]];

  function story(id, length, tell) {
    const svg = document.getElementById(id), runs = [];
    const play = (part, steps) => {
      const frames = steps.map(([ms, look, easing = 'linear']) => ({ ...look, easing, offset: ms / length }));
      if (frames[0].offset > 0) frames.unshift({ ...frames[0], offset: 0, easing: 'linear' });
      if (frames.at(-1).offset < 1) frames.push({ ...frames.at(-1), offset: 1 });
      const run = part.animate(frames, { duration: length, iterations: Infinity });
      run.playbackRate = PACE;
      run.pause();
      runs.push(run);
    };
    // The whole drawing fades out before it starts again, so nothing is seen jumping back.
    play(svg, [[0, { opacity: 0 }], [300, { opacity: 1 }], [length - 450, { opacity: 1 }], [length - 50, { opacity: 0 }]]);
    tell((name) => [...svg.querySelectorAll(`.${name}`)], play);
    new IntersectionObserver((es) => { const on = es.at(-1).isIntersecting; runs.forEach((r) => (on ? r.play() : r.pause())); }, { threshold: 0.2 }).observe(svg);
    svg.closest('.card').addEventListener('click', () => runs.forEach((r) => { r.currentTime = 0; }));
  }

  /* ----- Find the real problem: from what people see, back through the whys, to the cause ----- */
  story('trace', 11000, (all, play) => {
    const [alarm] = all('alarm'), [glass] = all('glass'), [cause] = all('cause'), [path] = all('path');
    play(alarm, [[200, GONE, SPRING], [700, HOME], [800, at(-4, 0)], [880, at(4, 0)], [960, at(-3, 0)], [1040, HOME]]);
    all('why').forEach((w, i) => play(w, pop([1200, 4200, 7100][i])));
    all('edge').forEach((e, i) => play(e, draw([1500, 1600, 1700, 4500, 4600, 4700, 7400][i])));
    all('maybe').forEach((m, i) => {
      const [born, seen, right] = [[1800, 2700, 0], [1900, 3150, 0], [2000, 3700, 1], [4800, 6500, 1], [4900, 6000, 0], [5000, 5500, 0]][i];
      play(m, pop(born));
      const [face, mark] = m.children;
      play(mark, right ? pop(seen) : draw(seen, 250));
      if (!right) play(face, show(seen + 150, 1, 0.45));
    });
    // The glass is small while it looks around, and opens up over the cause.
    const look = (x, y) => at(x - 456, y - 140, 'scale(.62)');
    play(glass, [
      [2100, { ...look(200, 60), opacity: 0 }, OUT], [2400, { ...look(200, 60), opacity: 1 }], [2700, { ...look(200, 60), opacity: 1 }, SWING],
      [3000, { ...look(200, 140), opacity: 1 }], [3200, { ...look(200, 140), opacity: 1 }, SWING], [3500, { ...look(200, 220), opacity: 1 }], [4900, { ...look(200, 220), opacity: 1 }, SWING],
      [5300, { ...look(315, 240), opacity: 1 }], [5550, { ...look(315, 240), opacity: 1 }, SWING], [5850, { ...look(315, 170), opacity: 1 }], [6050, { ...look(315, 170), opacity: 1 }, SWING],
      [6350, { ...look(315, 100), opacity: 1 }], [7500, { ...look(315, 100), opacity: 1 }, SWING], [8100, { ...HOME, opacity: 1 }],
    ]);
    play(cause, [[7800, GONE, SPRING], [8400, HOME], [8600, HOME, SWING], [8800, { transform: 'scale(1.14)' }, SWING], [9000, HOME]]);
    play(path, draw(8700, 1000));
  });

  /* ----- Make it clear: everyone’s notes pile up, then turn into one plan ----- */
  story('plan', 10500, (all, play) => {
    const [core] = all('core'), [board] = all('board');
    all('person').forEach((p, i) => play(p, pop(300 + i * 160)));
    play(core, [[500, at(-140, 90, 'scale(0)'), SPRING], [1000, at(-140, 90, 'scale(1.7)')], [4700, at(-140, 90, 'scale(1.7)'), SWING], [5400, HOME]]);
    // Where each note starts, where it lands in the pile, and the line of the plan it belongs to.
    const NOTES = [[0, 148, 76, -13, 0], [1, 214, 104, 11, 1], [2, 150, 170, 9, 2], [0, 216, 176, -10, 3], [2, 178, 214, 14, 1], [1, 182, 128, -18, 0]];
    const landed = [];
    all('note').forEach((n, i) => {
      const [who, x, y, tilt, line] = NOTES[i], put = 1300 + i * 380, take = 5300 + line * 420 + (i > 3 ? 160 : 0), rowY = 96 + line * 42;
      const pile = at(x - 319, y - rowY, `rotate(${tilt}deg)`);
      landed[line] = take + 480;
      play(n, [
        [put, { ...at(44 - 319, 62 + who * 78 - rowY, 'scale(0)'), opacity: 1 }, OUT], [put + 620, { ...pile, opacity: 1 }],
        [take, { ...pile, opacity: 1 }, SWING], [take + 480, { ...at(0, 0, 'scale(.5)'), opacity: 1 }], [take + 560, { ...at(0, 0, 'scale(.5)'), opacity: 0 }],
      ]);
    });
    play(board, [[4500, { ...at(30, 0), opacity: 0 }, OUT], [5100, { ...HOME, opacity: 1 }]]);
    all('heading').forEach((h) => play(h, draw(5200, 450)));
    all('chip').forEach((c, i) => play(c, pop(landed[i] - 60)));
    all('text').forEach((t, i) => play(t, draw(landed[i] + 80)));
    all('agreed').forEach((t, i) => play(t, pop(7900 + i * 180)));
    all('nod').forEach((n, i) => play(n, pop(8900 + i * 160)));
  });

  /* ----- Decide what comes first: every idea is weighed, and the list makes room for it ----- */
  story('order', 11500, (all, play) => {
    const [needle] = all('needle'), [plate] = all('plate');
    // In the order they are weighed: the reading, and the place in the list after each weighing.
    const IDEAS = [[-62, [0, 1, 2, 3]], [66, [, 0, 0, 0]], [-18, [, , 1, 2]], [38, [, , , 1]]];
    const top = (n) => 22 + n * 58, START = 700, EACH = 2000;
    const swing = [], sink = [];
    all('idea').forEach((el, i) => {
      const [reading, places] = IDEAS[i], begin = START + i * EACH, last = places[3];
      const from = at(-354, top(i) - top(last)), scale = at(-175, 78 - top(last)), slot = (n) => at(0, top(n) - top(last));
      const steps = [[100 + i * 130, { ...at(-354, top(i) - top(last), 'scale(.4)'), opacity: 0 }, SPRING], [550 + i * 130, { ...from, opacity: 1 }], [begin, { ...from, opacity: 1 }, SWING], [begin + 500, { ...scale, opacity: 1 }], [begin + 1300, { ...scale, opacity: 1 }, SWING], [begin + 1800, { ...slot(places[i]), opacity: 1 }]];
      for (let n = i + 1; n < 4; n++) {
        const moved = START + n * EACH + 1250;
        steps.push([moved, { ...slot(places[n - 1]), opacity: 1 }, SWING], [moved + 450, { ...slot(places[n]), opacity: 1 }]);
      }
      play(el, steps);
      swing.push([begin + 480, { transform: 'rotate(-90deg)' }, SPRING], [begin + 950, { transform: `rotate(${reading}deg)` }], [begin + 1350, { transform: `rotate(${reading}deg)` }, OUT], [begin + 1700, { transform: 'rotate(-90deg)' }]);
      sink.push([begin + 420, HOME, OUT], [begin + 560, at(0, 7), SPRING], [begin + 900, at(0, 3)], [begin + 1300, at(0, 3), OUT], [begin + 1500, HOME]);
    });
    play(needle, swing);
    play(plate, sink);
    all('place').forEach((p, i) => play(p, pop(START + 4 * EACH + [450, 0, 300, 150][i])));
    play(all('chosen')[0], draw(START + 4 * EACH + 700, 800));
  });

  /* ----- Test and improve: three rounds, and more people get through each time ----- */
  story('round', 11500, (all, play) => {
    const ROUND = 3300, START = 500, THROUGH = [2, 4, 6], when = (n) => START + n * ROUND;
    play(all('app')[0], pop(150));
    // What is new in each version.
    all('new').forEach((part, i) => play(part, pop(when([0, 0, 1, 2][i]) + 100)));
    play(all('plain')[0], show(when(2), 1, 0));
    all('version').forEach((v, n) => play(v, [
      ...(n ? [[when(n), { ...at(0, 8), opacity: 0 }, OUT], [when(n) + 350, { ...HOME, opacity: 1 }]] : [[0, { ...HOME, opacity: 1 }]]),
      ...(n < 2 ? [[when(n + 1), { ...HOME, opacity: 1 }], [when(n + 1) + 200, { ...at(0, -8), opacity: 0 }]] : []),
    ]));
    all('visitor').forEach((v, i) => play(v, THROUGH.flatMap((through, n) => {
      const go = when(n) + 600 + i * 150, gate = go + 450, lane = (i - 2.5) * 9;
      return [
        [go, { ...at(-86, lane), opacity: 0 }], [go + 80, { ...at(-80, lane), opacity: 1 }, SWING], [gate, { ...at(0, lane), opacity: 1 }, i < through ? OUT : 'ease-in'],
        i < through ? [gate + 420, { ...at(58, lane * 0.6), opacity: 1 }] : [gate + 420, { ...at(8, 84), opacity: 0.5 }],
        i < through ? [gate + 520, { ...at(66, lane * 0.6), opacity: 0 }] : [gate + 560, { ...at(8, 88), opacity: 0 }],
      ];
    })));
    all('column').forEach((b, n) => play(b, [[when(n) + 1500, { transform: 'scaleY(0)' }, OUT], [when(n) + 2300, HOME]]));
    all('trend').forEach((t, n) => play(t, draw(when(n + 1) + 1900, 450)));
    all('point').forEach((p, n) => play(p, pop(when(n) + 2150)));
    play(all('again')[0], [0, 1].flatMap((n) => [[when(n) + 2500, { strokeDashoffset: 1.2, opacity: 1 }, SWING], [when(n) + 3250, { strokeDashoffset: 0, opacity: 1 }], [when(n) + 3251, { strokeDashoffset: 0, opacity: 0 }], [when(n) + 3252, { strokeDashoffset: 1.2, opacity: 0 }]]));
    play(all('win')[0], pop(when(2) + 2700));
  });
})();
