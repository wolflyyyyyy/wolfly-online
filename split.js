const intro = document.querySelector('#intro');
const alias = document.querySelector('#alias');
const home = document.querySelector('#about');
const header = document.querySelector('.mast');
const journal = document.querySelector('#moments');
const nav = document.querySelectorAll('nav a[href^="#"]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const word = document.querySelector('.wordmark');
const runner = document.querySelector('.runner');
const welcome = intro.querySelector('.salute span');
const punctuation = intro.querySelector('.salute b');
const greeting = welcome.textContent;
alias.disabled = false;
alias.onclick = () => {
  const working = intro.classList.toggle('on-duty');
  alias.setAttribute('aria-pressed', String(working));
  alias.setAttribute('aria-label', working ? '下班，换回 Wolfly' : '上班，切换到飞书头像');
  alias.querySelector('.hint span').textContent = working ? '点我下班' : '点我上班';
  welcome.textContent = working ? '上班时，可以 call me 沿宏' : greeting;
  punctuation.textContent = working ? '。' : '！';
  if (!working && !reduced.matches) {
    for (const animation of runner.getAnimations()) animation.currentTime = 0;
  }
};

function syncView() {
  const threshold = header.offsetHeight + innerHeight * .32;
  const here = journal.getBoundingClientRect().top <= threshold ? '#moments'
    : home.getBoundingClientRect().top <= threshold ? '#about' : '#top';
  header.classList.toggle('raised', scrollY > 5);
  if (header.dataset.section !== here) {
    header.dataset.section = here;
    for (const link of nav) {
      if (link.hash === here) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, scrollY / intro.offsetHeight));
  word.style.transform = 'translateY(' + progress * 11 + '%) scale(' + (1 - .18 * progress) + ')';
}
window.addEventListener('scroll', syncView, { passive: true });
window.addEventListener('resize', syncView);
reduced.addEventListener('change', syncView);
syncView();

const desktop = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
const reset = () => { delete home.dataset.side };

function show(link) {
  if (desktop.matches && link && home.dataset.side !== link.id) {
    home.dataset.side = link.id;
  }
}

// Only deliberate movement expands a panel. The slanted hit region grows
// with it, so a pointer near the divider doesn't alternate between sides.
home.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') show(event.target.closest('a'));
});
home.addEventListener('pointerleave', reset);
home.addEventListener('focusin', event => {
  if (event.target.matches('a:focus-visible')) show(event.target);
});
home.addEventListener('focusout', reset);
desktop.addEventListener('change', reset);

// Browser back may rebuild a local file instead of restoring its DOM.
home.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link?.hasAttribute('href') && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    history.replaceState({ door: link.id }, '');
  }
});
window.addEventListener('pageshow', event => {
  reset();
  if (event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
    const last = document.getElementById(history.state?.door);
    last?.focus({ preventScroll: true });
    if (last?.matches(':focus-visible')) show(last);
  }
});
