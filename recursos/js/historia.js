// Historia de Laura: texto y teléfono sincronizados con el scroll.
//
// Sin este script la historia se lee igual: cada paso muestra su texto, su conversación y su panel,
// uno debajo de otro. Este script solo monta el teléfono fijo y decide qué paso está activo.
//
// Regla (diseño aprobado): el paso activo es el que tiene su centro más cerca del centro de la
// pantalla, contando por debajo de la cabecera de 64 px. Sin scroll-snap, sin frenos y sin puntos.

(function () {
  'use strict';

  var historia = document.querySelector('[data-historia]');
  if (!historia) return;

  var pasos = Array.prototype.slice.call(historia.querySelectorAll('.paso'));
  var escenario = historia.querySelector('.escenario');
  var capasChat = escenario && escenario.querySelector('.wa-capas');
  var capasPanel = escenario && escenario.querySelector('.panel-capas');
  var estado = escenario && escenario.querySelector('[data-estado]');
  var mcap = escenario && escenario.querySelector('.mcap');
  if (!pasos.length || !capasChat || !capasPanel) return;

  // Alto de la cabecera: se lee de la variable --cabecera del CSS (64 px), para no repetir el dato.
  var CABECERA = 64;
  function leerCabecera() {
    CABECERA = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cabecera')) || 64;
  }

  // Cada paso entrega su conversación y su panel al escenario (se mueven, no se copian).
  var chats = [];
  var paneles = [];
  pasos.forEach(function (paso) {
    var chat = paso.querySelector('[data-capa="chat"]');
    var panel = paso.querySelector('[data-capa="panel"]');
    chats.push(chat);
    paneles.push(panel);
    if (chat) capasChat.appendChild(chat);
    if (panel) capasPanel.appendChild(panel);
  });

  escenario.hidden = false;
  historia.classList.add('historia--activa');

  var actual = 0;

  function activar(indice) {
    if (indice === actual) return;
    actual = indice;
    pasos.forEach(function (paso, i) {
      var activo = i === indice - 1;
      paso.classList.toggle('es-activo', activo);
      if (chats[i]) chats[i].classList.toggle('es-activa', activo);
      if (paneles[i]) paneles[i].classList.toggle('es-activa', activo);
    });
    historia.setAttribute('data-paso-activo', String(indice));

    var chat = chats[indice - 1];
    if (estado && chat) {
      var escribiendo = chat.getAttribute('data-escribiendo') === 'true';
      estado.textContent = estado.getAttribute(escribiendo ? 'data-escribiendo' : 'data-en-linea');
      estado.classList.toggle('wa-estado--escribiendo', escribiendo);
    }

    // Móvil: el texto del paso activo aparece debajo del teléfono.
    if (mcap) {
      var paso = pasos[indice - 1];
      ['etiqueta', 'titulo'].forEach(function (parte) {
        var origen = paso.querySelector('.paso-' + parte);
        var destino = mcap.querySelector('.mcap-' + parte);
        if (origen && destino) destino.textContent = origen.textContent;
      });
      var texto = paso.querySelector('.paso-descripcion');
      var destinoTexto = mcap.querySelector('.mcap-texto');
      if (texto && destinoTexto) destinoTexto.textContent = texto.textContent;
    }
  }

  function medir() {
    if (!medir.listo) { leerCabecera(); medir.listo = true; }
    var centro = (window.innerHeight + CABECERA) / 2;
    var mejor = 1;
    var distancia = Infinity;
    pasos.forEach(function (paso, i) {
      var r = paso.getBoundingClientRect();
      var d = Math.abs(r.top + r.height / 2 - centro);
      if (d < distancia) { distancia = d; mejor = i + 1; }
    });
    activar(mejor);
  }

  var pendiente = 0;
  function alMover() {
    if (pendiente) return;
    pendiente = window.requestAnimationFrame(function () {
      pendiente = 0;
      medir();
    });
  }

  window.addEventListener('scroll', alMover, { passive: true });
  window.addEventListener('resize', alMover);
  // Primera medida en el siguiente fotograma, cuando el navegador ya ha maquetado la página
  // (así no se le obliga a maquetar a mitad de carga). Mientras, se muestra el paso 1.
  activar(1);
  alMover();
})();
