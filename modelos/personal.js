// =====================================================
//  Arma la invitación del cliente a partir del enlace.
//  modelos/boda.html            → se ve el ejemplo
//  modelos/boda.html#i=CODIGO   → se ve la invitación del cliente
//  El código lleva los datos del formulario (no hay que copiar archivos).
//  Va DESPUÉS del bloque DATOS y ANTES de los demás scripts.
// =====================================================
(function () {
  // ---------- Código <-> datos ----------
  function codificar(o) {
    var bytes = new TextEncoder().encode(JSON.stringify(o)), s = '';
    bytes.forEach(function (b) { s += String.fromCharCode(b); });
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodificar(c) {
    try {
      var s = atob(String(c).replace(/-/g, '+').replace(/_/g, '/'));
      var o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, function (x) { return x.charCodeAt(0); })));
      return o && o.modelo && o.nombres && !isNaN(new Date(o.fecha)) ? o : null;
    } catch (e) { return null; }
  }

  // ---------- Textos propuestos cuando el cliente no escribe uno ----------
  var BASE = {
    'cumpleanos': {
      titulo: function (d) { return 'Cumpleaños de ' + d.nombres; },
      subtitulo: function (d) { return d.edad ? '¡Cumplo ' + d.edad + ' años y quiero celebrarlo contigo!' : '¡Quiero celebrar mi día contigo!'; },
      mensaje: 'Habrá juegos, torta, sorpresas y mucha diversión. ¡No faltes!'
    },
    'patas': {
      titulo: function (d) { return d.edad ? 'Los ' + d.edad + ' de ' + d.nombres : 'La juerga de ' + d.nombres; },
      subtitulo: function (d) { return d.edad ? 'Llegué a los ' + d.edad + ' y lo celebro con mis patas' : 'Se viene la juerga y tienes que estar'; },
      mensaje: 'Una noche de música, comida y anécdotas. Trae tu mejor ánimo, que la juerga va hasta que el cuerpo aguante.'
    },
    'baby-shower': {
      titulo: function (d) { return 'Baby shower de ' + d.nombres; },
      subtitulo: function () { return 'Ya viene en camino y queremos celebrarlo contigo'; },
      mensaje: 'Acompáñanos a darle la bienvenida con juegos, dulces y mucho cariño.'
    },
    'quince': {
      titulo: function (d) { return 'Mis 15 años — ' + d.nombres; },
      subtitulo: function () { return 'Una noche para recordar siempre'; },
      mensaje: 'Hay momentos que se esperan toda la vida. Quiero compartir contigo la noche en que celebro mis quince años.'
    },
    'boda': {
      titulo: function (d) { return 'Boda de ' + d.nombres.replace(/\s*&\s*/g, ' y '); },
      subtitulo: function () { return 'Nos casamos'; },
      mensaje: 'Tenemos el honor de invitarte a celebrar nuestro matrimonio.'
    },
    'ano-nuevo': {
      titulo: function (d) { return 'Año Nuevo con ' + d.nombres; },
      subtitulo: function () { return 'Despidamos el año juntos'; },
      mensaje: 'Cena, brindis, doce uvas y baile hasta que amanezca. Solo faltas tú.'
    }
  };

  function iniciales(d) {
    if (d.modelo === 'quince') return 'XV';
    if (d.modelo === 'patas' && d.edad) return d.edad;
    var partes = d.nombres.split(/\s*&\s*|\s+y\s+/).filter(Boolean);
    return partes.length === 2 ? partes[0].charAt(0) + '&' + partes[1].charAt(0) : d.nombres.charAt(0).toUpperCase();
  }

  // ---------- Pone los datos del cliente sobre los del ejemplo ----------
  function aplicar(D, c) {
    var b = BASE[c.modelo];
    ['nombres', 'edad', 'fecha', 'lugar', 'direccion', 'vestimenta', 'regalo', 'padres', 'padrinos', 'ceremonia', 'whatsapp']
      .forEach(function (k) { D[k] = c[k] || ''; });
    D.titulo = b.titulo(c);
    D.subtitulo = c.subtitulo || b.subtitulo(c);
    D.mensaje = c.mensaje || b.mensaje;
    D.demo = false;
    D.previa = !!c.previa;
    D.whatsapp = D.whatsapp.replace(/\D/g, '');
    // solo fotos por https o las subidas a clientes/fotos/
    D.fotos = (c.fotos || []).map(function (f) {
      return /^https:\/\//.test(f) ? f : '../clientes/fotos/' + encodeURIComponent(f);
    });
    if (D.sobre) D.sobre.iniciales = iniciales(c);
    var J = D.juegos || {};
    D.juegos = {
      memoria: J.memoria,
      uvas: J.uvas,
      raspa: c.sorpresa ? { texto: c.sorpresa, detalle: c.sorpresaDetalle || '', color: J.raspa && J.raspa.color } : null,
      revelacion: c.revela ? { cuando: c.revela.cuando, codigo: c.revela.codigo, mensaje: '' } : null,
      trivia: c.trivia && c.trivia.length ? {
        preguntas: c.trivia.map(function (t, i) { // t = [pregunta, correcta, otra, otra]
          var malas = t.slice(2).filter(Boolean), ok = i % (malas.length + 1);
          malas.splice(ok, 0, t[1]);
          return { p: t[0], opciones: malas, ok: ok };
        })
      } : null
    };
  }

  window.InvitaPersonal = { codificar: codificar, decodificar: decodificar };

  if (!window.DATOS) return;             // en la tienda y el panel solo se usa el código
  window.addEventListener('hashchange', function () { location.reload(); });
  var m = /^#i=(.+)$/.exec(location.hash);
  if (!m) return;
  var archivo = location.pathname.split('/').pop().replace(/\.html$/, '');
  var cliente = decodificar(m[1]);
  if (cliente && cliente.modelo === archivo) { aplicar(window.DATOS, cliente); return; }

  // Enlace cortado: nunca mostrar los datos del ejemplo como si fueran los reales
  window.DATOS = {};
  document.addEventListener('DOMContentLoaded', function () {
    document.body.innerHTML = '<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;background:#FBF7F2;color:#1F1A2E;font:18px/1.5 system-ui,sans-serif"><b style="font-size:26px">Este enlace está incompleto</b><p style="max-width:340px">Parece que se cortó al copiarlo. Pídele a quien te invitó que te lo envíe otra vez.</p></div>';
  });
  window.addEventListener('error', function (e) { e.preventDefault(); });
})();
