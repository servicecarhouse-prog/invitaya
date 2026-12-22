// =====================================================
//  Extras de InvitaYa: sobre animado, galería de fotos y música.
//  Se configuran en window.DATOS:
//    sobre:   { fondo, papel, sello, tinta, iniciales, texto }
//    fotos:   ['url1', 'url2', ...]         → <div data-galeria></div>
//    melodia: 'cumple' | 'cuna' | 'boda' | 'vals' | 'fiesta' | 'anio'
//    musica:  'cancion.mp3'                 → (opcional) reemplaza la melodía
// =====================================================
(function () {
  var D = window.DATOS || {};

  var css = document.createElement('style');
  css.textContent = [
    // sobre
    '.sb-capa{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;transition:opacity .7s;padding:20px}',
    '.sb-capa.fuera{opacity:0;pointer-events:none}',
    '.sb-sobre{position:relative;width:min(84vw,360px);aspect-ratio:1.45;perspective:1200px;border:0;padding:0;background:none;cursor:pointer;font:inherit}',
    '.sb-atras,.sb-frente,.sb-solapa{position:absolute;left:0;right:0;border-radius:10px}',
    '.sb-atras{inset:0;box-shadow:0 18px 40px rgba(0,0,0,.25)}',
    '.sb-carta{position:absolute;left:7%;right:7%;top:7%;bottom:7%;background:#fff;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;text-align:center;padding:16px 10px;transition:transform .8s .7s cubic-bezier(.3,1.3,.5,1);z-index:2}',
    '.sb-frente{inset:0;z-index:3;clip-path:polygon(0 0,50% 52%,100% 0,100% 100%,0 100%);filter:brightness(.95)}',
    '.sb-solapa{top:0;height:58%;z-index:4;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;transition:transform .6s .25s ease-in,z-index 0s .55s;filter:brightness(1.04);border-radius:10px 10px 0 0}',
    '.sb-sello{position:absolute;left:50%;top:58%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;z-index:5;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:20px;letter-spacing:1px;box-shadow:0 3px 8px rgba(0,0,0,.3),inset 0 0 0 4px rgba(255,255,255,.25);transition:transform .3s,opacity .3s;animation:sblat 1.6s ease-in-out infinite}',
    '.sb-capa.abierto .sb-toca{opacity:0;transition:opacity .3s}',
    '.sb-capa.abierto .sb-sello{transform:scale(0);opacity:0;animation:none}',
    '.sb-capa.abierto .sb-solapa{transform:rotateX(180deg);z-index:1}',
    '.sb-capa.abierto .sb-carta{transform:translateY(-58%)}',
    '.sb-toca{font-size:16px;font-weight:600;letter-spacing:1px;animation:sbsube 1.6s ease-in-out infinite}',
    '@keyframes sblat{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}',
    '@keyframes sbsube{0%,100%{transform:translateY(0);opacity:.8}50%{transform:translateY(-5px);opacity:1}}',
    // música
    '.mz-btn{position:fixed;bottom:78px;right:14px;z-index:80;width:48px;height:48px;border-radius:50%;border:0;background:rgba(20,18,37,.75);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(6px)}',
    '.mz-btn.suena svg{animation:sbsube 1s ease-in-out infinite}',
    '.mz-btn.llama:not(.suena){animation:mzllama 1.4s ease-in-out 6}',
    '@keyframes mzllama{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.6)}50%{box-shadow:0 0 0 10px rgba(255,255,255,0)}}',
    // galería
    '.gl-pista{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;border-radius:18px;scrollbar-width:none}',
    '.gl-pista::-webkit-scrollbar{display:none}',
    '.gl-pista img{flex:0 0 100%;width:100%;aspect-ratio:4/5;object-fit:cover;scroll-snap-align:center;border-radius:18px;display:block}',
    '.gl-puntos{display:flex;justify-content:center;gap:4px;margin-top:6px}',
    '.gl-puntos button{width:24px;height:24px;border:0;background:none;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.gl-puntos button i{width:8px;height:8px;border-radius:4px;background:currentColor;opacity:.3;transition:.3s}',
    '.gl-puntos button.on i{width:22px;opacity:.9}'
  ].join('');
  document.head.appendChild(css);

  // =================== MÚSICA ===================
  var ctx = null, sonando = false, cancion = null, finVuelta = 0, timerVuelta = null;
  var N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function hz(nota) {
    var m = /^([A-G]#?)(\d)$/.exec(nota); if (!m) return 0;
    return 440 * Math.pow(2, (N[m[1]] + (+m[2] + 1) * 12 - 69) / 12);
  }
  function seq(txt) { // "G4:.75 G4:.25 A4:1 - :1" → [[nota, tiempos]]
    return txt.trim().split(/\s+/).map(function (t) { var p = t.split(':'); return [p[0], parseFloat(p[1])]; });
  }
  function arpegios(acordes, tiempo) { // acordes: [['D3','F#4','A4','D5'], ...]
    var out = [];
    acordes.forEach(function (a) { [0, 1, 2, 3, 2, 1, 2, 3].forEach(function (k) { out.push([a[k], tiempo]); }); });
    return out;
  }
  var MELODIAS = {
    cumple: { bpm: 112, tipo: 'caja', notas: seq('G4:.75 G4:.25 A4:1 G4:1 C5:1 B4:2 G4:.75 G4:.25 A4:1 G4:1 D5:1 C5:2 G4:.75 G4:.25 G5:1 E5:1 C5:1 B4:1 A4:2 F5:.75 F5:.25 E5:1 C5:1 D5:1 C5:3 -:2') },
    cuna:   { bpm: 84,  tipo: 'caja', notas: seq('E5:.5 E5:.5 G5:2 E5:.5 E5:.5 G5:2 E5:.5 G5:.5 C6:1 B5:1.5 A5:.5 A5:1 G5:1 D5:.5 E5:.5 F5:1 D5:1 D5:.5 E5:.5 F5:2 D5:.5 F5:.5 B5:.5 A5:.5 G5:1 B5:1 C6:3 -:2') },
    boda:   { bpm: 76,  tipo: 'caja', notas: arpegios([['D4','F#4','A4','D5'],['A3','C#4','E4','A4'],['B3','D4','F#4','B4'],['F#3','A3','C#4','F#4'],['G3','B3','D4','G4'],['D4','F#4','A4','D5'],['G3','B3','D4','G4'],['A3','C#4','E4','A4']], .5) },
    vals:   { bpm: 150, tipo: 'caja', notas: seq('D4:1 D4:1 F#4:1 A4:1 A4:2 A5:1 A5:2 F#5:1 F#5:2 D4:1 D4:1 F#4:1 A4:1 A4:2 A5:1 A5:2 G5:1 G5:2 C#4:1 C#4:1 E4:1 B4:1 B4:2 B5:1 B5:2 G5:1 G5:2 C#4:1 C#4:1 E4:1 B4:1 B4:2 B5:1 B5:2 F#5:1 F#5:2 -:3') },
    anio:   { bpm: 104, tipo: 'caja', notas: seq('C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 -:2') },
    fiesta: { bpm: 124, tipo: 'synth', notas: arpegios([['A3','C4','E4','A4'],['F3','A3','C4','F4'],['C4','E4','G4','C5'],['G3','B3','D4','G4']], .5) }
  };

  function nota(f, t, dur, tipo) {
    var g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    if (tipo === 'synth') {
      o1.type = 'square'; o2.type = 'sawtooth'; o2.detune.value = 8;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + Math.min(dur, .35));
    } else {
      o1.type = 'sine'; o2.type = 'triangle';
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + 1.4);
    }
    o1.frequency.value = f; o2.frequency.value = f * 2;
    var g2 = ctx.createGain(); g2.gain.value = tipo === 'synth' ? .6 : .15;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(ctx.eco);
    o1.start(t); o2.start(t); o1.stop(t + 1.5); o2.stop(t + 1.5);
  }
  function vuelta() {
    var M = MELODIAS[D.melodia] || MELODIAS.cumple, b = 60 / M.bpm, t = Math.max(ctx.currentTime + .05, finVuelta);
    M.notas.forEach(function (n) { var f = hz(n[0]); if (f) nota(f, t, n[1] * b, M.tipo); t += n[1] * b; });
    finVuelta = t;
    timerVuelta = setTimeout(function () { if (sonando) vuelta(); }, Math.max(200, (t - ctx.currentTime - .4) * 1000));
  }
  function iniciarMusica() {
    if (D.musica) {
      if (!cancion) { cancion = new Audio(D.musica); cancion.loop = true; cancion.volume = .6; }
      cancion.play().catch(function () {}); sonando = true; pintarBoton(); return;
    }
    if (!D.melodia) return;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      var eco = ctx.createDelay(); eco.delayTime.value = .28;
      var fb = ctx.createGain(); fb.gain.value = .25;
      var sal = ctx.createGain(); sal.gain.value = .9;
      ctx.eco = ctx.createGain();
      ctx.eco.connect(sal); ctx.eco.connect(eco); eco.connect(fb); fb.connect(eco); eco.connect(sal); sal.connect(ctx.destination);
    }
    ctx.resume(); sonando = true; finVuelta = 0; clearTimeout(timerVuelta); vuelta(); pintarBoton();
  }
  function pararMusica() {
    sonando = false; clearTimeout(timerVuelta);
    if (cancion) cancion.pause();
    if (ctx) ctx.suspend();
    pintarBoton();
  }
  var boton = null;
  var ICONO_ON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
  var ICONO_OFF = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M3 3l18 18"/></svg>';
  function pintarBoton() {
    if (!boton) return;
    boton.innerHTML = sonando ? ICONO_ON : ICONO_OFF;
    boton.classList.toggle('suena', sonando);
    boton.setAttribute('aria-label', sonando ? 'Pausar música' : 'Poner música');
  }
  if (D.melodia || D.musica) {
    boton = document.createElement('button');
    boton.type = 'button'; boton.className = 'mz-btn';
    boton.addEventListener('click', function () { sonando ? pararMusica() : iniciarMusica(); });
    document.body.appendChild(boton); pintarBoton();
  }

  // =================== SOBRE ===================
  if (D.sobre) {
    var S = D.sobre;
    var capa = document.createElement('div');
    capa.className = 'sb-capa';
    capa.style.background = S.fondo || '#F4EFE8';
    capa.style.color = S.tinta || '#3A3340';
    capa.innerHTML =
      '<button type="button" class="sb-sobre" aria-label="Abrir la invitación">' +
        '<span class="sb-atras"></span>' +
        '<span class="sb-carta"><small style="font-size:11px;letter-spacing:3px;text-transform:uppercase;opacity:.7"></small><b style="font-size:26px;line-height:1.1"></b></span>' +
        '<span class="sb-frente"></span>' +
        '<span class="sb-solapa"></span>' +
        '<span class="sb-sello"></span>' +
      '</button>' +
      '<span class="sb-toca">Toca el sobre para abrir</span>';
    var papel = S.papel || '#E9D8C4';
    ['.sb-atras', '.sb-frente', '.sb-solapa'].forEach(function (s) { capa.querySelector(s).style.background = papel; });
    capa.querySelector('.sb-sello').style.background = S.sello || '#B3261E';
    capa.querySelector('.sb-sello').textContent = S.iniciales || (D.nombres || '').charAt(0);
    capa.querySelector('.sb-carta small').textContent = S.texto || 'Estás invitado';
    var nom = capa.querySelector('.sb-carta b');
    nom.textContent = D.nombres || ''; nom.style.color = S.sello || '#B3261E';
    if (S.letra) nom.style.fontFamily = S.letra;
    document.body.appendChild(capa);
    document.documentElement.style.overflow = 'hidden';
    if (boton) boton.style.display = 'none';
    var cinta = function () { return document.querySelector('.cinta-demo'); };
    setTimeout(function () { if (cinta()) cinta().style.zIndex = 95; }, 0);
    capa.querySelector('.sb-sobre').addEventListener('click', function () {
      if (capa.classList.contains('abierto')) return;
      capa.classList.add('abierto');
      if (boton) boton.classList.add("llama");
      setTimeout(function () {
        capa.classList.add('fuera');
        document.documentElement.style.overflow = '';
        if (boton) boton.style.display = '';
        window.scrollTo(0, 0);
      }, 1900);
      setTimeout(function () { capa.remove(); }, 2700);
    });
  }

  // =================== GALERÍA ===================
  document.querySelectorAll('[data-galeria]').forEach(function (cont) {
    var F = D.fotos || [];
    if (!F.length) { cont.closest('[data-bloque]') ? cont.closest('[data-bloque]').remove() : cont.remove(); return; }
    cont.innerHTML = '<div class="gl-pista"></div><div class="gl-puntos"></div>';
    var pista = cont.querySelector('.gl-pista'), puntos = cont.querySelector('.gl-puntos');
    F.forEach(function (src, i) {
      var im = document.createElement('img');
      im.src = src; im.alt = 'Foto ' + (i + 1) + ' de ' + F.length; im.loading = 'lazy';
      pista.appendChild(im);
      var p = document.createElement('button');
      p.type = 'button'; p.setAttribute('aria-label', 'Ver foto ' + (i + 1)); p.innerHTML = '<i></i>';
      p.addEventListener('click', function () { ir(i); });
      puntos.appendChild(p);
    });
    var actual = 0, auto;
    function marcar() { [].forEach.call(puntos.children, function (b, k) { b.classList.toggle('on', k === actual); }); }
    function ir(i) { actual = (i + F.length) % F.length; pista.scrollTo({ left: pista.clientWidth * actual + 10 * actual, behavior: 'smooth' }); marcar(); reiniciar(); }
    function reiniciar() { clearInterval(auto); auto = setInterval(function () { ir(actual + 1); }, 4500); }
    pista.addEventListener('scroll', function () {
      var k = Math.round(pista.scrollLeft / (pista.clientWidth + 10));
      if (k !== actual) { actual = k; marcar(); reiniciar(); }
    }, { passive: true });
    marcar(); if (F.length > 1) reiniciar();
  });
})();
