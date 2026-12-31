// Videos: play while on screen, stop when asked to. With reduced motion they keep the normal controls.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const [PAUSE, PLAY] = document.documentElement.lang === 'it' ? ['Pausa', 'Riprendi'] : ['Pause', 'Play'];
  const see = new IntersectionObserver(es => { for (const e of es) {
    const v = e.target; if (e.isIntersecting && !v.held) v.play().catch(() => {}); else v.pause();
  } }, { threshold: .35 });
  for (const v of document.querySelectorAll('video')) {
    v.controls = false;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = PAUSE; v.after(b);
    const flip = () => { v.held = !v.paused; v.held ? v.pause() : v.play().catch(() => {});
      b.textContent = v.held ? PLAY : PAUSE; v.parentElement.classList.toggle('off', v.held); };
    b.addEventListener('click', flip); v.addEventListener('click', flip); see.observe(v);
  }
}
