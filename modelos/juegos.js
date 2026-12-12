// =====================================================
//  Juegos para las invitaciones InvitaYa.
//  Se configuran en window.DATOS.juegos:
//    raspa:   { texto, detalle, color }          → raspa y descubre
//    memoria: { fichas: ['🎈','🎂',...] }         → encuentra los pares
//    trivia:  { sobre, preguntas: [{ p, opciones:[...], ok: índice }] }
//  En el HTML: <div data-juego="raspa"></div>, etc.
// =====================================================
(function () {
  var D = window.DATOS || {};
  var J = D.juegos || {};

  // ---------- Estilos comunes ----------
  var css = document.createElement('style');
  css.textContent = [
    '.jg-raspa{position:relative;width:100%;max-width:320px;height:180px;margin:6px auto 0;border-radius:20px;overflow:hidden;touch-action:none;user-select:none}',
    '.jg-raspa .premio{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px;background:#fff}',
    '.jg-raspa .premio b{font-size:34px;line-height:1.1}',
    '.jg-raspa canvas{position:absolute;inset:0;width:100%;height:100%;cursor:pointer}',
    '.jg-ayuda{font-size:13px;opacity:.75;margin:8px 0 0}',
    '.jg-mem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:340px;margin:8px auto 0}',
    '.jg-mem button{aspect-ratio:1;border:0;border-radius:14px;font-size:30px;cursor:pointer;transition:transform .25s,background .25s;font-family:inherit}',
    '.jg-mem button.tapada{color:transparent}',
    '.jg-mem button.par{transform:scale(.92);opacity:.7}',
    '.jg-estado{font-weight:700;margin:10px 0 0;min-height:1.4em}',
    '.jg-trivia{text-align:left;max-width:380px;margin:6px auto 0}',
    '.jg-trivia .preg{font-weight:700;font-size:17px;margin:0 0 10px}',
    '.jg-trivia .ops{display:flex;flex-direction:column;gap:8px}',
    '.jg-trivia .ops button{min-height:48px;border-radius:14px;font:inherit;font-weight:600;text-align:left;padding:10px 14px;cursor:pointer}',
    '.jg-trivia .barra{height:6px;border-radius:3px;background:rgba(127,127,127,.25);margin-bottom:14px;overflow:hidden}',
    '.jg-trivia .barra i{display:block;height:100%;width:0;transition:width .3s}',
    '.jg-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:24px;border:0;font:inherit;font-weight:700;cursor:pointer;margin-top:12px;text-decoration:none}',
    '.jg-confeti{position:fixed;top:-12px;width:10px;height:14px;z-index:60;pointer-events:none;animation:jgcae linear forwards}',
    '@keyframes jgcae{to{transform:translateY(105vh) rotate(720deg)}}'
  ].join('');
  document.head.appendChild(css);

  var acento = D.colorJuego || '#EE4266';

  function confeti() {
    var cols = ['#EE4266', '#FFD23F', '#3BCEAC', '#540D6E', '#0EAD69', '#E9C46A'];
    for (var i = 0; i < 60; i++) {
      var c = document.createElement('i');
      c.className = 'jg-confeti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cols[i % cols.length];
      c.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
      c.style.animationDelay = Math.random() * .5 + 's';
      document.body.appendChild(c);
      setTimeout(function (x) { return function () { x.remove(); }; }(c), 4200);
    }
  }
  window.InvitaConfeti = confeti;

  // ---------- 1. Raspa y descubre ----------
  document.querySelectorAll('[data-juego="raspa"]').forEach(function (cont) {
    var R = J.raspa; if (!R) { cont.closest('[data-bloque]') ? cont.closest('[data-bloque]').remove() : cont.remove(); return; }
    cont.innerHTML = '<div class="jg-raspa"><div class="premio"><b></b><span></span></div><canvas aria-label="Raspa con el dedo para descubrir la sorpresa"></canvas></div><p class="jg-ayuda">Raspa con tu dedo</p>';
    cont.querySelector('.premio b').textContent = R.texto || '';
    cont.querySelector('.premio b').style.color = R.color || acento;
    cont.querySelector('.premio span').textContent = R.detalle || '';
    var cv = cont.querySelector('canvas'), ctx = cv.getContext('2d'), listo = false, raspando = false;
    function pintar() {
      var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1;
      cv.width = r.width * k; cv.height = r.height * k; ctx.scale(k, k);
      var g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, '#C9CCD1'); g.addColorStop(.5, '#EEF0F2'); g.addColorStop(1, '#AEB2B8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      ctx.fillStyle = '#6B7078'; ctx.font = '700 18px system-ui,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('★ RASPA AQUÍ ★', r.width / 2, r.height / 2 + 6);
      ctx.globalCompositeOperation = 'destination-out';
    }
    pintar();
    function punto(e) {
      var r = cv.getBoundingClientRect();
      ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, Math.PI * 2); ctx.fill();
    }
    function revisar() {
      if (listo) return;
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data, vacio = 0, n = 0;
      for (var i = 3; i < d.length; i += 64) { n++; if (d[i] === 0) vacio++; }
      if (vacio / n > .5) {
        listo = true; cv.style.transition = 'opacity .5s'; cv.style.opacity = 0;
        setTimeout(function () { cv.remove(); }, 500);
        cont.querySelector('.jg-ayuda').textContent = '¡Descubierto!';
        confeti();
      }
    }
    cv.addEventListener('pointerdown', function (e) { raspando = true; cv.setPointerCapture(e.pointerId); punto(e); });
    cv.addEventListener('pointermove', function (e) { if (raspando) punto(e); });
    cv.addEventListener('pointerup', function () { raspando = false; revisar(); });
    cv.addEventListener('pointercancel', function () { raspando = false; });
  });

  // ---------- 2. Memoria (encuentra los pares) ----------
  document.querySelectorAll('[data-juego="memoria"]').forEach(function (cont) {
    var M = J.memoria; if (!M) { cont.closest('[data-bloque]') ? cont.closest('[data-bloque]').remove() : cont.remove(); return; }
    var fichas = (M.fichas || ['🎈', '🎂', '🎁', '🍭', '⭐', '🎉']).slice(0, 6);
    var mazo, abiertas, pares, jugadas, bloqueo;
    cont.innerHTML = '<div class="jg-mem"></div><p class="jg-estado" aria-live="polite"></p>';
    var grid = cont.querySelector('.jg-mem'), est = cont.querySelector('.jg-estado');
    function iniciar() {
      mazo = fichas.concat(fichas).sort(function () { return Math.random() - .5; });
      abiertas = []; pares = 0; jugadas = 0; bloqueo = false; grid.innerHTML = '';
      est.textContent = 'Encuentra los ' + fichas.length + ' pares';
      mazo.forEach(function (f, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tapada'; b.textContent = f;
        b.setAttribute('aria-label', 'Ficha ' + (i + 1));
        b.style.background = acento;
        b.addEventListener('click', function () { voltear(b); });
        grid.appendChild(b);
      });
    }
    function voltear(b) {
      if (bloqueo || !b.classList.contains('tapada')) return;
      b.classList.remove('tapada'); b.style.background = '#fff'; b.style.boxShadow = 'inset 0 0 0 2px ' + acento;
      abiertas.push(b);
      if (abiertas.length < 2) return;
      jugadas++;
      var a = abiertas[0], c = abiertas[1]; abiertas = [];
      if (a.textContent === c.textContent) {
        a.classList.add('par'); c.classList.add('par'); pares++;
        if (pares === fichas.length) {
          est.textContent = '¡Ganaste en ' + jugadas + ' jugadas! 🎉';
          var otra = document.createElement('button');
          otra.type = 'button'; otra.className = 'jg-btn'; otra.textContent = 'Jugar otra vez';
          otra.style.background = acento; otra.style.color = '#fff';
          otra.addEventListener('click', function () { otra.remove(); iniciar(); });
          est.after(otra);
          confeti();
        } else est.textContent = '¡Bien! Te faltan ' + (fichas.length - pares);
      } else {
        bloqueo = true;
        setTimeout(function () {
          [a, c].forEach(function (x) { x.classList.add('tapada'); x.style.background = acento; x.style.boxShadow = 'none'; });
          bloqueo = false;
        }, 750);
      }
    }
    iniciar();
  });

  // ---------- 3. Trivia "¿Cuánto me conoces?" ----------
  document.querySelectorAll('[data-juego="trivia"]').forEach(function (cont) {
    var T = J.trivia; if (!T || !T.preguntas || !T.preguntas.length) { cont.closest('[data-bloque]') ? cont.closest('[data-bloque]').remove() : cont.remove(); return; }
    var i = 0, puntos = 0;
    cont.innerHTML = '<div class="jg-trivia"><div class="barra"><i></i></div><p class="preg"></p><div class="ops"></div></div>';
    var barra = cont.querySelector('.barra i'), preg = cont.querySelector('.preg'), ops = cont.querySelector('.ops');
    barra.style.background = acento;
    function mostrar() {
      var q = T.preguntas[i];
      barra.style.width = (i / T.preguntas.length * 100) + '%';
      preg.textContent = (i + 1) + '/' + T.preguntas.length + ' · ' + q.p;
      ops.innerHTML = '';
      q.opciones.forEach(function (o, k) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = o;
        b.style.cssText = 'background:transparent;color:inherit;border:2px solid ' + acento;
        b.addEventListener('click', function () { responder(k, b); });
        ops.appendChild(b);
      });
    }
    function responder(k, b) {
      var q = T.preguntas[i], btns = ops.querySelectorAll('button');
      btns.forEach(function (x) { x.disabled = true; });
      if (k === q.ok) { puntos++; b.style.background = '#1FA855'; b.style.borderColor = '#1FA855'; b.style.color = '#fff'; }
      else { b.style.background = '#D64545'; b.style.borderColor = '#D64545'; b.style.color = '#fff'; btns[q.ok].style.background = '#1FA855'; btns[q.ok].style.borderColor = '#1FA855'; btns[q.ok].style.color = '#fff'; }
      setTimeout(function () { i++; i < T.preguntas.length ? mostrar() : final(); }, 900);
    }
    function final() {
      barra.style.width = '100%';
      var tot = T.preguntas.length, pct = puntos / tot;
      var frase = pct === 1 ? '¡Eres de mis patas de verdad!' : pct >= .6 ? '¡Nada mal! Me conoces bastante.' : 'Uy… tenemos que vernos más seguido.';
      preg.textContent = 'Sacaste ' + puntos + ' de ' + tot + '. ' + frase;
      ops.innerHTML = '';
      var env = document.createElement('a');
      env.className = 'jg-btn'; env.target = '_blank'; env.rel = 'noopener';
      env.style.background = acento; env.style.color = '#fff';
      env.textContent = 'Mandar mi puntaje';
      env.href = 'https://wa.me/' + (D.whatsapp || '') + '?text=' + encodeURIComponent('Hice tu trivia de "' + (D.titulo || 'la fiesta') + '" y saqué ' + puntos + ' de ' + tot + ' 😎');
      var otra = document.createElement('button');
      otra.type = 'button'; otra.className = 'jg-btn'; otra.textContent = 'Otra vez';
      otra.style.cssText = 'background:transparent;color:inherit;border:2px solid ' + acento + ';margin-left:8px';
      otra.addEventListener('click', function () { i = 0; puntos = 0; mostrar(); });
      ops.appendChild(env); ops.appendChild(otra);
      if (pct >= .6) confeti();
    }
    mostrar();
  });
})();
