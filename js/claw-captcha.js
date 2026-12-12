/* Juego de la garra (verificación visual para el formulario de contacto).
   Código original. Es un detalle de diseño: la protección real contra bots
   debe hacerse en el servidor (p. ej. Cloudflare Turnstile). */
(function () {
  const host = document.getElementById('claw-captcha');
  if (!host) return;

  const W = 320, H = 200, FLOOR = 178, TOP = 22;
  const COLORS = ['#C4506B', '#E8B4C0', '#8B263E', '#F3EFEA'];
  const state = { verified: false, x: W / 2, busy: false };
  window.clawCaptcha = state;

  host.innerHTML = `
    <div class="claw-wrap">
      <p class="claw-title">Demuestra que eres humano: atrapa un premio</p>
      <canvas width="${W}" height="${H}" tabindex="0" role="img"
        aria-label="Máquina de garra. Usa las flechas izquierda y derecha para mover y espacio para soltar."></canvas>
      <div class="claw-controls">
        <button type="button" data-a="left" aria-label="Mover a la izquierda">◀</button>
        <button type="button" data-a="drop" class="claw-drop">Soltar garra</button>
        <button type="button" data-a="right" aria-label="Mover a la derecha">▶</button>
      </div>
      <p class="claw-msg" aria-live="polite">Mueve la garra y suéltala sobre un premio.</p>
    </div>`;

  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = W * 2; canvas.height = H * 2; ctx.scale(2, 2);
  const msg = host.querySelector('.claw-msg');
  let prizes = [], clawY = TOP, held = null, phase = 'idle'; // idle | down | up | won

  function newPrizes() {
    prizes = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      prizes.push({
        x: 30 + (i * (W - 60)) / (n - 1) + (Math.random() * 14 - 7),
        c: COLORS[i % COLORS.length], r: 15,
      });
    }
  }

  function ball(x, y, r, c) {
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.ellipse(x, FLOOR - 2, r * 0.9, r * 0.28, 0, 0, 6.283); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, c); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // fondo de la vitrina
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2a1820'); bg.addColorStop(1, '#14090e');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // brillo de cristal
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(90, 0); ctx.lineTo(50, H); ctx.lineTo(0, H); ctx.fill();
    // riel superior
    ctx.fillStyle = '#4a3a42'; ctx.fillRect(0, 0, W, 14);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, 0, W, 2);
    // carro + cable
    ctx.fillStyle = '#C4506B'; ctx.fillRect(state.x - 14, 4, 28, 14);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(state.x - 14, 4, 28, 3);
    ctx.strokeStyle = '#d8d0d8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(state.x, 18); ctx.lineTo(state.x, clawY); ctx.stroke();
    // cuerpo de la garra
    ctx.fillStyle = '#F3EFEA';
    ctx.beginPath(); ctx.roundRect(state.x - 11, clawY, 22, 12, 4); ctx.fill();
    // brazos (abiertos al bajar, cerrados al subir)
    const spread = (phase === 'up' || phase === 'won') ? 7 : 20;
    ctx.strokeStyle = '#F3EFEA'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [-1, 1].forEach((d) => {
      ctx.beginPath();
      ctx.moveTo(state.x + d * 8, clawY + 10);
      ctx.lineTo(state.x + d * (spread + 4), clawY + 26);
      ctx.lineTo(state.x + d * Math.max(spread - 8, 2), clawY + 40);
      ctx.stroke();
    });
    // premios
    prizes.forEach((q) => { if (q !== held) ball(q.x, FLOOR - q.r, q.r, q.c); });
    if (held) ball(state.x, clawY + 40, held.r, held.c);
    // piso
    const fl = ctx.createLinearGradient(0, FLOOR, 0, H);
    fl.addColorStop(0, '#5a4650'); fl.addColorStop(1, '#2a1c24');
    ctx.fillStyle = fl; ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(0, FLOOR, W, 1.5);
  }

  function say(t) { msg.textContent = t; }

  function move(d) { if (!state.busy && !state.verified) { state.x = Math.max(16, Math.min(W - 16, state.x + d)); draw(); } }

  function drop() {
    if (state.busy || state.verified) return;
    state.busy = true; phase = 'down'; held = null;
    (function step() {
      if (phase === 'down') {
        clawY += 5;
        if (clawY >= FLOOR - 56) {
          held = prizes.find((p) => Math.abs(p.x - state.x) < 18) || null;
          phase = 'up';
        }
      } else if (phase === 'up') {
        clawY -= 4;
        if (clawY <= TOP) {
          clawY = TOP;
          if (held) {
            state.verified = true; phase = 'won';
            say('¡Premio atrapado! Verificación completada ✓');
            host.classList.add('claw-ok');
          } else {
            phase = 'idle'; state.busy = false;
            say('Casi… intenta otra vez.');
          }
          draw(); return;
        }
      }
      draw(); requestAnimationFrame(step);
    })();
  }

  host.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      const a = b.dataset.a;
      if (a === 'left') move(-18); else if (a === 'right') move(18); else drop();
    });
  });
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-14); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); move(14); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drop(); }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !state.busy && !state.verified) {
      const r = canvas.getBoundingClientRect();
      state.x = Math.max(16, Math.min(W - 16, ((e.clientX - r.left) / r.width) * W)); draw();
    }
  });
  canvas.addEventListener('click', drop);

  state.reset = function () {
    state.verified = false; state.busy = false; phase = 'idle'; clawY = TOP; held = null;
    host.classList.remove('claw-ok'); newPrizes(); say('Mueve la garra y suéltala sobre un premio.'); draw();
  };
  newPrizes(); draw();
})();
