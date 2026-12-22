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

  function confeti(colores, cantidad) {
    var cols = colores || ['#EE4266', '#FFD23F', '#3BCEAC', '#540D6E', '#0EAD69', '#E9C46A'];
    for (var i = 0; i < (cantidad || 60); i++) {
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

  // ---------- 4. Revelación de sexo con cuenta regresiva y alarma ----------
  //  revelacion: { cuando: '2027-04-10T17:00:00', codigo: '...' }
  //  codigo niño: 'SW52aXRhWWEtbmlubw=='   ·   codigo niña: 'SW52aXRhWWEtbmluYQ=='
  //  (va codificado para que nadie lo descubra mirando el código de la página)
  document.querySelectorAll('[data-juego="revelacion"]').forEach(function (cont) {
    var V = J.revelacion; if (!V) { cont.closest('[data-bloque]') ? cont.closest('[data-bloque]').remove() : cont.remove(); return; }
    var esNino; try { esNino = atob(V.codigo || '').slice(-4) === 'nino'; } catch (e) { esNino = true; }
    var R = esNino
      ? { txt: '¡ES NIÑO!', color: '#1E6FE0', claro: '#7DB7FF', confeti: ['#1E6FE0', '#7DB7FF', '#BFE0FF', '#FFFFFF'] }
      : { txt: '¡ES NIÑA!', color: '#E0287D', claro: '#FF8CC6', confeti: ['#E0287D', '#FF8CC6', '#FFD1E8', '#FFFFFF'] };
    var momento = new Date(V.cuando);
    var audio = null, enCurso = false, lanzada = false;

    var css2 = document.createElement('style');
    css2.textContent = [
      '.rv-cuenta{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}',
      '.rv-cuenta div{border-radius:16px;padding:10px 0;background:linear-gradient(135deg,#DCEBFF,#FFE0EF)}',
      '.rv-cuenta b{display:block;font-size:28px;color:#3D4660}.rv-cuenta small{font-size:12px}',
      '.rv-capa{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;background:#141225;font-family:inherit;padding:20px}',
      '.rv-num{font-size:min(55vw,320px);font-weight:900;line-height:1;animation:rvlat .9s ease-out}',
      '.rv-capa p{font-size:20px;margin:10px 0 0;opacity:.85}',
      '.rv-final{font-size:min(17vw,110px);font-weight:900;line-height:1;letter-spacing:-2px;animation:rvboom .7s cubic-bezier(.2,1.6,.4,1) both,rvlat 1s 0.7s ease-in-out 4}',
      '.rv-cerrar{position:absolute;bottom:28px;min-height:50px;padding:0 26px;border-radius:25px;border:2px solid #fff;background:transparent;color:#fff;font:inherit;font-weight:700;cursor:pointer}',
      '@keyframes rvlat{0%{transform:scale(1.35);opacity:.3}40%{transform:scale(1);opacity:1}100%{transform:scale(.95)}}',
      '@keyframes rvboom{0%{transform:scale(.1) rotate(-12deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}',
      '@keyframes rvfondo{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}'
    ].join('');
    document.head.appendChild(css2);

    // ---- sonidos (generados, sin archivos) ----
    function activarAudio() {
      if (!audio) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); }
      if (audio && audio.state === 'suspended') audio.resume();
    }
    function tono(f, dur, tipo, vol) {
      if (!audio) return;
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = tipo || 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(vol || .25, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur);
    }
    function alarma() {
      if (!audio) return;
      var o = audio.createOscillator(), g = audio.createGain(), lfo = audio.createOscillator(), lg = audio.createGain(), t = audio.currentTime;
      o.type = 'sawtooth'; o.frequency.value = 900;
      lfo.frequency.value = 2.2; lg.gain.value = 380; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(.22, t); g.gain.setValueAtTime(.22, t + 3.2); g.gain.exponentialRampToValueAtTime(.001, t + 3.6);
      o.connect(g); g.connect(audio.destination); o.start(t); lfo.start(t); o.stop(t + 3.6); lfo.stop(t + 3.6);
      [523, 659, 784, 1047].forEach(function (f, k) { setTimeout(function () { tono(f, .5, 'triangle', .3); }, 3700 + k * 140); });
    }

    // ---- pantalla completa ----
    function capa() {
      var c = document.createElement('div');
      c.className = 'rv-capa'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-live', 'assertive');
      document.body.appendChild(c); return c;
    }
    function revelar(desde) {
      if (enCurso) return; enCurso = true; activarAudio();
      var c = capa(), n = desde;
      function paso() {
        if (n > 0) {
          c.innerHTML = '<div class="rv-num">' + n + '</div><p>¿Niño o niña?</p>';
          tono(n <= 3 ? 1320 : 880, .18, 'square', .25);
          if (navigator.vibrate) navigator.vibrate(80);
          n--; setTimeout(paso, 1000);
        } else final();
      }
      function final() {
        c.style.background = 'radial-gradient(circle at 50% 45%,' + R.claro + ',' + R.color + ' 70%)';
        c.style.animation = 'rvfondo 1s ease-in-out 5';
        c.innerHTML = '<div class="rv-final">' + R.txt + '</div><p></p><button type="button" class="rv-cerrar">Cerrar</button>';
        c.querySelector('p').textContent = V.mensaje || '¡Ya lo sabemos todos!';
        c.querySelector('.rv-cerrar').addEventListener('click', function () { c.remove(); enCurso = false; pintarResultado(); });
        alarma();
        if (navigator.vibrate) navigator.vibrate([300, 120, 300, 120, 600]);
        confeti(R.confeti, 140);
        setTimeout(function () { confeti(R.confeti, 100); }, 1400);
        lanzada = true;
      }
      paso();
    }

    // ---- tarjeta dentro de la invitación ----
    cont.innerHTML =
      '<p style="margin:0 0 4px">Todos los celulares sonarán al mismo tiempo en el momento de la revelación.</p>' +
      '<div class="rv-cuenta"><div><b data-r="d">00</b><small>días</small></div><div><b data-r="h">00</b><small>horas</small></div><div><b data-r="m">00</b><small>min</small></div><div><b data-r="s">00</b><small>seg</small></div></div>' +
      '<button type="button" class="jg-btn rv-activar" style="background:linear-gradient(90deg,#1E6FE0,#E0287D);color:#fff;width:100%">Activar sonido y alarma</button>' +
      '<p class="jg-ayuda rv-nota">Tócalo para que tu celular suene cuando llegue el momento.</p>';
    if (D.demo || D.previa) {
      var p = document.createElement('button');
      p.type = 'button'; p.className = 'jg-btn'; p.textContent = 'Probar cómo será (10 s)';
      p.style.cssText = 'background:transparent;color:inherit;border:2px dashed currentColor;width:100%';
      p.addEventListener('click', function () { revelar(10); });
      cont.appendChild(p);
    }
    cont.querySelector('.rv-activar').addEventListener('click', function () {
      activarAudio(); tono(988, .15, 'sine', .2);
      this.textContent = '✓ Sonido activado';
      cont.querySelector('.rv-nota').textContent = 'Deja esta pantalla abierta y súbele el volumen.';
    });

    function pintarResultado() {
      cont.innerHTML =
        '<div style="border-radius:20px;padding:26px 12px;color:#fff;background:radial-gradient(circle at 50% 40%,' + R.claro + ',' + R.color + ' 75%)">' +
        '<div style="font-size:44px;font-weight:900;line-height:1">' + R.txt + '</div></div>' +
        '<button type="button" class="jg-btn" style="background:' + R.color + ';color:#fff">Ver la revelación otra vez</button>';
      cont.querySelector('button').addEventListener('click', function () { revelar(3); });
    }

    var timer = setInterval(function () {
      var ms = momento - new Date();
      if (ms <= 0) {
        clearInterval(timer);
        // si la página estaba abierta en el momento exacto, todos ven la cuenta final
        if (ms > -60000 && !lanzada) revelar(0); else if (!enCurso) pintarResultado();
        return;
      }
      if (ms <= 10500 && !enCurso) { clearInterval(timer); revelar(Math.ceil(ms / 1000)); return; }
      var s = Math.floor(ms / 1000);
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var el = cont.querySelector('[data-r="' + k + '"]'); if (el) el.textContent = v[k] < 10 ? '0' + v[k] : v[k]; });
    }, 250);
  });

  // ---------- 5. Las 12 uvas de Año Nuevo ----------
  //  uvas: { deseos: [12 textos] }  ·  a medianoche salen los fuegos solos
  function fuegos(segundos) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { confeti(); return; }
    var cv = document.createElement('canvas'), x = cv.getContext('2d'), W = innerWidth, H = innerHeight, ch = [];
    var cols = ['#FFD60A', '#FF6B4A', '#FFF6D6', '#5EE6C5', '#FF9FB2'], fin = performance.now() + segundos * 1000, prox = 0;
    cv.width = W; cv.height = H;
    cv.style.cssText = 'position:fixed;inset:0;z-index:99;pointer-events:none';
    document.body.appendChild(cv);
    (function cuadro(t) {
      if (t < fin && t > prox) {
        prox = t + 380;
        var cx = W * (.15 + Math.random() * .7), cy = H * (.12 + Math.random() * .4), c = cols[Math.floor(Math.random() * cols.length)];
        for (var i = 0; i < 46; i++) { var a = i / 46 * 6.283, v = 1.6 + Math.random() * 3; ch.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1, c: c }); }
      }
      x.clearRect(0, 0, W, H);
      ch = ch.filter(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .985; p.r -= .014;
        if (p.r <= 0) return false;
        x.globalAlpha = p.r; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.6, 0, 6.283); x.fill();
        return true;
      });
      if (t < fin || ch.length) requestAnimationFrame(cuadro); else cv.remove();
    })(performance.now());
  }

  document.querySelectorAll('[data-juego="uvas"]').forEach(function (cont) {
    var U = J.uvas; if (!U) { cont.closest('[data-bloque]') ? cont.closest('[data-bloque]').remove() : cont.remove(); return; }
    var ev = new Date(D.fecha), anio = ev.getFullYear() + (ev.getMonth() === 11 ? 1 : 0);
    var deseos = U.deseos || ['Salud', 'Amor', 'Trabajo', 'Viajes', 'Familia', 'Platita', 'Risas', 'Paz', 'Buenos amigos', 'Suerte', 'Sueños cumplidos', '¡Y mucha fiesta!'];
    var css3 = document.createElement('style');
    css3.textContent = [
      '.uv-racimo{display:flex;flex-direction:column;align-items:center;margin:4px 0 8px}',
      '.uv-racimo div{display:flex;gap:4px;margin-top:-5px}',
      '.uv{width:58px;height:58px;border:0;padding:0;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 34% 28%,#E9F7A8 0 9%,#A9CF3F 34%,#5F8A1C 100%);color:transparent;font:700 22px/1 inherit;transition:transform .25s,opacity .25s}',
      '.uv:active{transform:scale(.9)}',
      '.uv.comida{transform:scale(.62);opacity:.28;cursor:default}',
      '.uv-tallo{width:6px;height:26px;border-radius:3px;background:#7A5A2E}',
      '.uv-deseo{font-size:26px;font-weight:700;min-height:1.4em;margin:6px 0 0}'
    ].join('');
    document.head.appendChild(css3);
    var n = 0;
    function iniciar() {
      n = 0;
      cont.innerHTML = '<div class="uv-racimo"><span class="uv-tallo"></span></div><p class="uv-deseo" aria-live="polite"></p><p class="jg-ayuda">Toca cada uva y pide tu deseo</p>';
      var rac = cont.querySelector('.uv-racimo'), k = 0;
      [3, 4, 3, 2].forEach(function (cant) {
        var f = document.createElement('div');
        for (var i = 0; i < cant; i++) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'uv'; b.setAttribute('aria-label', 'Uva ' + (++k));
          b.addEventListener('click', comer); f.appendChild(b);
        }
        rac.appendChild(f);
      });
    }
    function comer() {
      if (this.disabled) return;
      this.disabled = true; this.classList.add('comida');
      cont.querySelector('.uv-deseo').textContent = deseos[n] || '';
      n++;
      if (navigator.vibrate) navigator.vibrate(30);
      cont.querySelector('.jg-ayuda').textContent = n < 12 ? n + ' de 12 uvas' : '¡Feliz ' + anio + '!';
      if (n < 12) return;
      fuegos(4);
      var otra = document.createElement('button');
      otra.type = 'button'; otra.className = 'jg-btn'; otra.textContent = 'Otra vez';
      otra.style.cssText = 'background:transparent;color:inherit;border:2px solid currentColor';
      otra.addEventListener('click', iniciar);
      cont.appendChild(otra);
    }
    iniciar();
    // si la invitación está abierta al dar las doce, celebra sola
    var doce = new Date(anio, 0, 1), falta = doce - new Date();
    if (falta > 0) var reloj = setInterval(function () {
      if (new Date() < doce) return;
      clearInterval(reloj); fuegos(12);
      cont.querySelector('.uv-deseo').textContent = '¡Feliz ' + anio + '!';
    }, 500);
  });
})();
