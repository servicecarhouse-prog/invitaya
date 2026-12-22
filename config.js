// =====================================================
//  CONFIGURACIÓN DE LA TIENDA — cambia solo estos datos
// =====================================================
window.TIENDA = {
  nombre: 'InvitaYa',                 // nombre de la marca
  whatsapp: '51994530004',            // TU WhatsApp con 51 adelante, sin espacios
  yape: '994 530 004',                // número de Yape donde te pagan
  titularYape: 'Andres De Los',       // nombre que aparece al yapear
  entrega: '24 horas',                // tiempo de entrega que prometes

  modelos: [
    { id: 'ano-nuevo',   nombre: 'Doce uvas',          evento: 'Año Nuevo',    precio: 39, archivo: 'modelos/ano-nuevo.html', hasta: '2026-12-31' }, // después de esa fecha se esconde sola
    { id: 'cumpleanos',  nombre: 'Fiesta de colores',  evento: 'Cumpleaños',   precio: 35, archivo: 'modelos/cumpleanos.html' },
    { id: 'patas',       nombre: 'Juerga con los patas', evento: 'Fiesta con amigos', precio: 45, archivo: 'modelos/patas.html' },
    { id: 'baby-shower', nombre: 'Nubecitas',          evento: 'Baby shower',  precio: 39, archivo: 'modelos/baby-shower.html' },
    { id: 'quince',      nombre: 'Noche de gala',      evento: 'Quinceañero',  precio: 59, archivo: 'modelos/quince.html' },
    { id: 'boda',        nombre: 'Jardín',             evento: 'Boda',         precio: 69, archivo: 'modelos/boda.html' }
  ]
};
