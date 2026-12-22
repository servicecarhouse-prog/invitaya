// =====================================================
//  Motor común de todas las invitaciones.
//  Cada modelo define window.DATOS y este archivo hace el resto:
//  llena los textos, la cuenta regresiva, el mapa, el calendario
//  y la confirmación de asistencia por WhatsApp.
// =====================================================
(function () {
  var D = window.DATOS || {};
  var fecha = new Date(D.fecha);

  // ---------- Textos ----------
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var h = fecha.getHours(), m = fecha.getMinutes();
  var hora12 = ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' a. m.' : ' p. m.');
  var extra = {
    fechaLarga: DIAS[fecha.getDay()] + ' ' + fecha.getDate() + ' de ' + MESES[fecha.getMonth()] + ' de ' + fecha.getFullYear(),
    dia: String(fecha.getDate()),
    mes: MESES[fecha.getMonth()],
    anio: String(fecha.getFullYear()),
    diaSemana: DIAS[fecha.getDay()].charAt(0).toUpperCase() + DIAS[fecha.getDay()].slice(1),
    hora: hora12,
    anioNuevo: String(fecha.getFullYear() + (fecha.getMonth() === 11 ? 1 : 0))
  };
  document.querySelectorAll('[data-campo]').forEach(function (el) {
    var k = el.getAttribute('data-campo');
    var v = D[k] != null ? D[k] : extra[k];
    if (v == null || v === '') { if (el.hasAttribute('data-opcional')) el.closest('[data-bloque]') ? el.closest('[data-bloque]').remove() : el.remove(); return; }
    el.textContent = v;
  });
  if (D.titulo) document.title = D.titulo;

  // ---------- Cuenta regresiva ----------
  var cuenta = document.querySelector('[data-cuenta]');
  function tic() {
    if (!cuenta) return;
    var ms = fecha - new Date();
    if (ms <= 0) { cuenta.innerHTML = '<p class="cuenta-fin">¡Hoy es el gran día!</p>'; return; }
    var s = Math.floor(ms / 1000);
    var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    Object.keys(vals).forEach(function (k) {
      var el = cuenta.querySelector('[data-u="' + k + '"]');
      if (el) el.textContent = vals[k] < 10 ? '0' + vals[k] : vals[k];
    });
  }
  tic(); setInterval(tic, 1000);

  // ---------- Mapa y calendario ----------
  var mapa = document.querySelector('[data-mapa]');
  if (mapa) mapa.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((D.lugar || '') + ' ' + (D.direccion || ''));
  var cal = document.querySelector('[data-calendario]');
  if (cal) {
    var fin = new Date(fecha.getTime() + (D.duracionHoras || 4) * 3600000);
    var f = function (x) { return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    cal.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      + '&text=' + encodeURIComponent(D.titulo || 'Evento')
      + '&dates=' + f(fecha) + '/' + f(fin)
      + '&location=' + encodeURIComponent((D.lugar || '') + ', ' + (D.direccion || ''));
  }

  // ---------- Confirmación por WhatsApp ----------
  var form = document.querySelector('[data-rsvp]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = form.querySelector('[name=nombre]').value.trim();
    var personas = form.querySelector('[name=personas]').value;
    var va = form.querySelector('[name=asiste]:checked');
    if (!nombre || !va) { form.querySelector('.rsvp-aviso').textContent = 'Escribe tu nombre y elige una opción.'; return; }
    var txt = va.value === 'si'
      ? '¡Hola! Soy ' + nombre + ' y confirmo mi asistencia a "' + (D.titulo || 'tu evento') + '". Iremos ' + personas + ' persona(s).'
      : 'Hola, soy ' + nombre + '. Lamentablemente no podré asistir a "' + (D.titulo || 'tu evento') + '". ¡Gracias por la invitación!';
    window.open('https://wa.me/' + (D.whatsapp || '') + '?text=' + encodeURIComponent(txt), '_blank');
  });

  // ---------- Cinta de "ejemplo" ----------
  if (D.demo || D.previa) {
    var c = document.createElement('a');
    c.href = '../index.html' + (D.previa ? '#pedido' : '#modelos');
    c.className = 'cinta-demo';
    c.textContent = D.previa ? 'Vista previa · Pedir la mía →' : 'Ejemplo · Haz la tuya desde S/ ' + (D.precio || '') + ' →';
    c.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:50;background:#111;color:#fff;font:600 14px/1 system-ui,sans-serif;padding:14px 20px;border-radius:30px;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.25);white-space:nowrap';
    document.body.appendChild(c);
  }

  // ---------- Aparición suave al hacer scroll ----------
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('visible'); io.unobserve(x.target); } });
  }, { threshold: 0.15 }) : null;
  document.querySelectorAll('.aparece').forEach(function (el) { io ? io.observe(el) : el.classList.add('visible'); });
})();
