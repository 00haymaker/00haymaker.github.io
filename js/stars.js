/* =========================================================================
   STARFIELD — Subtle deep-space canvas animation
   ========================================================================= */
function initStarfield() {
  const canvas = document.querySelector('#starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let stars = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(130, Math.floor((width * height) / 14500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.25 + 0.35,
      a: Math.random() * 0.55 + 0.18,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.008 + 0.003,
      drift: Math.random() * 0.045 + 0.01,
      tint: Math.random() > 0.72 ? '186, 230, 253' : '226, 238, 255'
    }));
  }

  function draw(frame = 0) {
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      if (!reduced) {
        s.y -= s.drift;
        if (s.y < -2) {
          s.y = height + 2;
          s.x = Math.random() * width;
        }
      }
      const twinkle = reduced ? 1 : 0.65 + 0.35 * Math.sin(frame * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.tint}, ${(s.a * twinkle).toFixed(3)})`;
      ctx.fill();
    }
    if (!reduced) requestAnimationFrame(() => draw(frame + 1));
  }

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (reduced) draw(0);
  }, { passive: true });
  draw(0);
}

window.initStarfield = initStarfield;
