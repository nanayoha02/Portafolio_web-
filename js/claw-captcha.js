/* Juego de la garra (verificación visual para el formulario de contacto).
   Código original. Es un detalle de diseño: la protección real contra bots
   debe hacerse en el servidor (p. ej. Cloudflare Turnstile). */
(function () {
  const host = document.getElementById('claw-captcha');
  if (!host) return;

  const W = 320, H = 190, FLOOR = 168, TOP = 24;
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
  const msg = host.querySelector('.claw-msg');
  let prizes = [], clawY = TOP, held = null, phase = 'idle'; // idle | down | up | won

  function newPrizes() {
    prizes = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      prizes.push({
        x: 30 + (i * (W - 60)) / (n - 1) + (Math.random() * 14 - 7),
        c: COLORS[i % COLORS.length], r: 13,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.04)';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(W, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(state.x, 12); ctx.lineTo(state.x, clawY); ctx.stroke();
    // garra
    const open = phase === 'down' || phase === 'idle' ? 11 : 4;
    ctx.strokeStyle = '#F3EFEA'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(state.x - open, clawY + 16); ctx.lineTo(state.x - 4, clawY); ctx.lineTo(state.x + 4, clawY); ctx.lineTo(state.x + open, clawY + 16);
    ctx.stroke();
    prizes.forEach((p) => {
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p === held ? clawY + 24 : FLOOR - p.r, p.r, 0, 6.283); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  }

  function say(t) { msg.textContent = t; }

  function move(d) { if (!state.busy && !state.verified) { state.x = Math.max(16, Math.min(W - 16, state.x + d)); draw(); } }

  function drop() {
    if (state.busy || state.verified) return;
    state.busy = true; phase = 'down'; held = null;
    (function step() {
      if (phase === 'down') {
        clawY += 5;
        if (clawY >= FLOOR - 28) {
          held = prizes.find((p) => Math.abs(p.x - state.x) < 16) || null;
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
