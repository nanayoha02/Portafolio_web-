(function () {
  const hero = document.getElementById('inicio');
  if (!hero) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nombre animado letra a letra (el texto original queda como aria-label) */
  const h1 = hero.querySelector('.hero-name');
  if (h1 && !reduce && !h1.dataset.split) {
    const txt = h1.textContent.trim();
    h1.setAttribute('aria-label', txt);
    h1.dataset.split = '1';
    let n = 0;
    h1.innerHTML = txt.split(' ').map((w) =>
      '<span class="wd">' + [...w].map((c) => `<span class="ch" aria-hidden="true" style="--i:${n++}">${c}</span>`).join('') + '</span>').join(' ');
  }

  /* Foco de luz sobre el personaje */
  const arch = hero.querySelector('.hero-arch');
  let lastMove = 0;
  hero.addEventListener('pointermove', (e) => {
    lastMove = performance.now();
    if (!arch) return;
    const r = arch.getBoundingClientRect();
    arch.style.setProperty('--sx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
    arch.style.setProperty('--sy', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
    if (e.pointerType !== 'mouse') {
      const hr = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (((e.clientX - hr.left) / hr.width) * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', (((e.clientY - hr.top) / hr.height) * 2 - 1).toFixed(3));
    }
  }, { passive: true });

  if (reduce) return;

  /* Scroll: el personaje sube y se achica, los chips se desvanecen */
  const onScroll = () => {
    const p = Math.min(Math.max(window.scrollY / (hero.offsetHeight * 0.9), 0), 1);
    hero.style.setProperty('--sp', p.toFixed(3));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Balanceo suave cuando nadie mueve el cursor (también en celulares) */
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);
  (function idle(t) {
    if (visible && t - lastMove > 2500) {
      hero.style.setProperty('--mx', (Math.sin(t / 1800) * 0.45).toFixed(3));
      hero.style.setProperty('--my', (Math.cos(t / 2400) * 0.22).toFixed(3));
      if (arch) {
        arch.style.setProperty('--sx', (50 + Math.sin(t / 1500) * 25).toFixed(1) + '%');
        arch.style.setProperty('--sy', (35 + Math.cos(t / 2000) * 15).toFixed(1) + '%');
      }
    }
    requestAnimationFrame(idle);
  })(performance.now());
})();
