// =====================================================
//  Campos del pedido. Los usan la tienda (index.html) y el panel (panel.html),
//  así una pregunta nueva se agrega una sola vez.
// =====================================================
(function () {
  var NINO = 'SW52aXRhWWEtbmlubw==', NINA = 'SW52aXRhWWEtbmluYQ==';

  var NOMBRES = {
    'cumpleanos': ['Nombre del festejado', 'Ej.: Mateo'],
    'patas': ['Nombre del festejado', 'Ej.: Diego'],
    'baby-shower': ['Nombre del bebé', 'Ej.: Valentina, o Bebé García si es sorpresa'],
    'quince': ['Nombre de la quinceañera', 'Ej.: Camila'],
    'boda': ['Nombres de los novios', 'Ej.: Daniela & Sebastián'],
    'ano-nuevo': ['¿Quién invita?', 'Ej.: Familia Rojas']
  };

  function campos(modelo) {
    var n = NOMBRES[modelo], es = function () { return [].slice.call(arguments).indexOf(modelo) >= 0; };
    var L = [{ k: 'nombres', t: n[0], ph: n[1], req: 1, ancho: 1, max: 60 }];
    if (es('cumpleanos', 'patas')) L.push({ k: 'edad', t: '¿Cuántos años cumple?', opc: 1, modo: 'numeric', max: 3, ancho: 1 });
    L.push({ k: 'dia', t: 'Fecha del evento', tipo: 'date', req: 1 }, { k: 'hora', t: 'Hora', tipo: 'time', req: 1 });
    if (es('boda')) L.push({ k: 'ceremonia', t: 'Ceremonia', opc: 1, ph: 'Ej.: Parroquia San José · 5:00 p. m.', ancho: 1, max: 120 });
    L.push({ k: 'lugar', t: es('boda', 'quince') ? 'Lugar de la recepción' : 'Lugar', ph: 'Ej.: Salón Los Girasoles', req: 1, max: 80 },
      { k: 'direccion', t: 'Dirección', ph: 'Calle, número y distrito', req: 1, max: 120 },
      { k: 'mensaje', t: 'Mensaje para tus invitados', nota: 'opcional, si lo dejas vacío ponemos uno', tipo: 'area', ancho: 1, max: 280 });
    if (es('quince', 'baby-shower')) L.push({ k: 'padres', t: 'Papás', opc: 1, ph: es('quince') ? 'Ej.: Junto a mis padres, Rosa y Javier' : 'Ej.: Con amor, Andrea y Luis', max: 80, ancho: es('baby-shower') });
    if (es('quince')) L.push({ k: 'padrinos', t: 'Padrinos', opc: 1, ph: 'Ej.: Padrinos: Carmen y Miguel', max: 80 });
    if (es('cumpleanos', 'patas')) L.push(
      { k: 'sorpresa', t: 'Sorpresa para raspar', opc: 1, ph: 'Ej.: ¡Habrá karaoke!', max: 40 },
      { k: 'sorpresaDetalle', t: 'Detalle de la sorpresa', opc: 1, ph: 'Ej.: Ve calentando la garganta', max: 60 });
    if (es('baby-shower')) L.push(
      { k: 'sexo', t: 'Revelar si es niño o niña', tipo: 'select', ops: [['', 'No, sin revelación'], ['nino', 'Sí, es niño'], ['nina', 'Sí, es niña']] },
      { k: 'horaRevela', t: 'Hora de la revelación', nota: 'el mismo día', tipo: 'time' });
    if (es('patas')) [1, 2, 3].forEach(function (i) {
      L.push({ k: 'p' + i, t: 'Trivia, pregunta ' + i, opc: 1, ph: 'Ej.: ¿De qué equipo es hincha?', ancho: 1, max: 90 },
        { k: 'p' + i + 'ok', t: 'Respuesta correcta', ph: 'Ej.: Alianza', max: 40 },
        { k: 'p' + i + 'no', t: 'Respuestas falsas', nota: 'separadas por coma', ph: 'Ej.: La U, Cristal', max: 90 });
    });
    L.push({ k: 'vestimenta', t: 'Vestimenta', opc: 1, ph: es('ano-nuevo') ? 'Ej.: Algo amarillo' : 'Ej.: Formal', max: 80 },
      { k: 'regalo', t: es('ano-nuevo') ? 'Qué llevar' : 'Regalo', opc: 1, ph: es('ano-nuevo') ? 'Ej.: Una bebida para compartir' : 'Ej.: Lluvia de sobres', max: 120 },
      { k: 'wsp', t: 'WhatsApp donde recibirás las confirmaciones', req: 1, modo: 'tel', ph: '9XX XXX XXX', ancho: 1, max: 20 });
    return L;
  }

  // Dibuja los campos del modelo; conserva lo que ya estaba escrito.
  function montar(caja, modelo, valores) {
    var v = Object.assign({}, crudo(caja), valores || {});
    caja.textContent = '';
    campos(modelo).forEach(function (c) {
      var l = document.createElement('label'), el;
      if (c.ancho) l.className = 'ancho';
      l.append(c.t);
      if (c.opc || c.nota) { var s = document.createElement('small'); s.textContent = ' (' + (c.nota || 'opcional') + ')'; l.append(s); }
      if (c.tipo === 'select') {
        el = document.createElement('select');
        c.ops.forEach(function (o) { el.add(new Option(o[1], o[0])); });
      } else if (c.tipo === 'area') el = document.createElement('textarea');
      else { el = document.createElement('input'); el.type = c.tipo || 'text'; if (c.modo) el.inputMode = c.modo; }
      el.name = c.k;
      if (c.ph) el.placeholder = c.ph;
      if (c.max && !c.tipo || c.tipo === 'area') el.maxLength = c.max;
      if (c.req) el.required = true;
      el.value = v[c.k] || '';
      l.append(el); caja.append(l);
    });
  }

  function crudo(caja) {
    var d = {};
    caja.querySelectorAll('[name]').forEach(function (e) { d[e.name] = e.value.trim(); });
    return d;
  }

  // Lee y revisa. Devuelve { datos } o { error, campo }.
  function leer(caja, modelo) {
    var d = crudo(caja), el = function (k) { return caja.querySelector('[name="' + k + '"]'); };
    var falta = [].filter.call(caja.querySelectorAll('[required]'), function (e) { return !e.value.trim(); })[0];
    if (falta) return { error: 'Falta llenar: ' + falta.parentNode.firstChild.textContent + '.', campo: falta };
    var w = d.wsp.replace(/\D/g, '');
    if (w.length === 9 && w.charAt(0) === '9') w = '51' + w;
    if (w.length < 10) return { error: 'Revisa el WhatsApp: deben ser 9 números.', campo: el('wsp') };
    var o = { modelo: modelo, fecha: d.dia + 'T' + d.hora, whatsapp: w };
    if (new Date(o.fecha) < new Date()) return { error: 'La fecha del evento ya pasó. Revísala.', campo: el('dia') };
    ['nombres', 'edad', 'lugar', 'direccion', 'mensaje', 'vestimenta', 'regalo', 'padres', 'padrinos', 'ceremonia', 'sorpresa', 'sorpresaDetalle']
      .forEach(function (k) { if (d[k]) o[k] = d[k]; });
    if (d.sexo) {
      if (!d.horaRevela) return { error: 'Pon la hora de la revelación.', campo: el('horaRevela') };
      o.revela = { cuando: d.dia + 'T' + d.horaRevela, codigo: d.sexo === 'nino' ? NINO : NINA };
    }
    var tr = [];
    for (var i = 1; i <= 3; i++) {
      if (!d['p' + i]) continue;
      var malas = (d['p' + i + 'no'] || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 3);
      if (!d['p' + i + 'ok'] || !malas.length) return { error: 'Completa las respuestas de la pregunta ' + i + '.', campo: el(d['p' + i + 'ok'] ? 'p' + i + 'no' : 'p' + i + 'ok') };
      tr.push([d['p' + i], d['p' + i + 'ok']].concat(malas));
    }
    if (tr.length) o.trivia = tr;
    return { datos: o };
  }

  // De los datos guardados en el código, de vuelta a los campos (para el panel).
  function aCampos(o) {
    var v = Object.assign({}, o, { dia: o.fecha.slice(0, 10), hora: o.fecha.slice(11, 16), wsp: o.whatsapp });
    if (o.revela) { v.sexo = o.revela.codigo === NINO ? 'nino' : 'nina'; v.horaRevela = o.revela.cuando.slice(11, 16); }
    (o.trivia || []).forEach(function (t, i) { v['p' + (i + 1)] = t[0]; v['p' + (i + 1) + 'ok'] = t[1]; v['p' + (i + 1) + 'no'] = t.slice(2).join(', '); });
    return v;
  }

  window.InvitaForm = { campos: campos, montar: montar, crudo: crudo, leer: leer, aCampos: aCampos };
})();
