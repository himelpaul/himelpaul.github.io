// Projects: short sample chats on the mental health card. They play by themselves.
// Every line is written here. No model runs on this page.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const chat = document.getElementById('chat'), [said, answer] = chat.children;
  const CHATS = [
    [said.textContent, answer.textContent],
    ['I’m scared I’ll fail my exams', 'Let’s pick one small thing for tomorrow.'],
    ['I feel alone today', 'I’m glad you told me. Who could you call?'],
  ];
  const typing = document.createElement('i');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let turn = 0;

  const show = (bubble, ...content) => {
    bubble.replaceChildren(...content);
    bubble.style.visibility = '';
    bubble.animate([{ opacity: 0, transform: 'translateY(8px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
  };
  async function play() {
    const mine = ++turn;
    for (let n = 0; mine === turn; n = (n + 1) % CHATS.length) {
      const [question, reply] = CHATS[n];
      answer.style.visibility = 'hidden';
      show(said, question);
      await wait(450);
      if (mine !== turn) return;
      show(answer, typing);
      await wait(600);
      if (mine !== turn) return;
      show(answer, reply);
      await wait(2300);
    }
  }
  new IntersectionObserver((es) => { if (es.at(-1).isIntersecting) play(); else turn++; }).observe(chat);
})();
