// Two superimposed travelling swells make a continuously changing waterline.
(() => {
  const paths = [...document.querySelectorAll('.wave path')];
  const water = document.querySelector('.water');
  const art = document.querySelector('.art');
  const action = document.querySelector('.demo-action');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  // Something faint occasionally surfaces below the waterline, then slips away.
  let glint, glintTimer, replayCount = 0;
  if (water && art) {
    glint = document.createElement('div');
    glint.className = 'abyss-glint';
    glint.setAttribute('aria-hidden', 'true');
    glint.innerHTML = '<span></span><span></span>';
    water.append(glint);

    const hideGlint = () => {
      clearTimeout(glintTimer);
      glintTimer = undefined;
      glint.classList.remove('is-awake');
    };
    const surfaceGlint = (xPct, yPct) => {
      if (reduced.matches || document.hidden) return;
      clearTimeout(glintTimer);
      glint.style.left = `${xPct}%`;
      glint.style.top = `${yPct}%`;
      glint.classList.add('is-awake');
      glintTimer = setTimeout(hideGlint, 2400);
    };

    art.addEventListener('pointermove', (event) => {
      if (reduced.matches || document.hidden || event.pointerType === 'touch') return;
      const rect = art.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width;
      const relY = (event.clientY - rect.top) / rect.height;
      if (glint.classList.contains('is-awake')) {
        const gx = parseFloat(glint.style.left) / 100;
        const gy = parseFloat(glint.style.top) / 100;
        if (Math.hypot(relX - gx, relY - gy) < 0.24) hideGlint();
      } else if (relY > 0.58 && !glintTimer) {
        const targetX = relX > 0.5 ? 16 + Math.random() * 18 : 66 + Math.random() * 18;
        const targetY = 70 + Math.random() * 18;
        glintTimer = setTimeout(() => {
          glintTimer = undefined;
          surfaceGlint(targetX, targetY);
        }, 700);
      }
    });
    art.addEventListener('pointerleave', hideGlint);
    action?.addEventListener('click', () => {
      replayCount += 1;
      if (replayCount >= 3 && replayCount % 2 === 1) {
        surfaceGlint(18 + Math.random() * 64, 74 + Math.random() * 14);
      }
    });
  }
  function draw(time) {
    for (let layer = 0; layer < paths.length; layer++) {
      let path = '';
      for (let x = 0; x <= 1440; x += 20) {
        const phase = time * (layer ? 0.00045 : -0.00032);
        // The SVG fills the panel: 200/400 keeps the flag split halfway down.
        const baseline = layer ? 204 : 196;
        const y = baseline + 14 * Math.sin(x / 155 + phase + layer) + 7 * Math.sin(x / 75 - phase * 1.3 + layer * 2);
        path += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)} `;
      }
      paths[layer].setAttribute('d', `${path}L1440 400 L0 400 Z`);
    }
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (reduced.matches || document.hidden) glint?.classList.remove('is-awake');
    draw(performance.now());
  }
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  update();
})();
