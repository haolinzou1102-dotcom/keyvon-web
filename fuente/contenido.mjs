// CONTENIDO DE LA WEB DE KEYVON
//
// Este es el ÚNICO sitio donde viven los textos de la web y los datos del ejemplo.
// Para cambiar un texto: cámbialo aquí y ejecuta `node herramientas/generar.mjs`.
// No se escriben textos en las plantillas ni en el HTML generado.
//
// Los datos del ejemplo (agencia, personas, inmueble, horas…) se definen UNA vez en `ejemplo`
// y el resto de textos los usan con ${...}. Así nunca se contradicen.

// ---------------------------------------------------------------------------
// 1. Datos del ejemplo (personas y conversación ficticias)
// ---------------------------------------------------------------------------

export const ejemplo = {
  agencia: 'Finques Balcó',
  asistente: 'Marta',
  portal: 'Idealista',

  // Personas. `foto`: ruta de la foto sin extensión (hay .webp y .jpg); la prepara
  // herramientas/fotos.mjs. Fotos de stock de Pexels (autores y licencia en CREDITOS.md).
  personas: {
    laura: { nombre: 'Laura', foto: '/recursos/img/fotos/laura' },
    marc: { nombre: 'Marc', foto: '/recursos/img/fotos/marc' },
    anna: { nombre: 'Anna', foto: '/recursos/img/fotos/anna' },
    jordi: { nombre: 'Jordi', foto: '/recursos/img/fotos/jordi' },
    sara: { nombre: 'Sara', foto: '/recursos/img/fotos/sara' },
  },

  inmueble: {
    calle: 'Carrer de Verdi',
    calleEnChat: 'la calle Verdi',
    nombreCorto: 'Verdi',
    barrio: 'Gràcia',
    precio: '435.000 €',
    superficie: '92 m²',
    utiles: '81 útiles',
    orientacion: 'Exterior · sur',
    planta: '3ª con ascensor',
    plantaEnChat: 'Tercero con ascensor',
    comunidad: '85 €',
    derrama: '3.200 €',
    mascotas: 'No consta',
    // Fachada e interior que se ven en la ficha (rutas sin extensión, como las personas).
    fotos: ['/recursos/img/fotos/fachada', '/recursos/img/fotos/interior'],
  },

  oferta: '400.000',
  visita: { dia: 'jueves', diaCorto: 'jue', hora: '18:15' },
  alternativa: { dia: 'viernes', diaCorto: 'vie', hora: '10:30' },
  horaNoche: '23:47',
  horaManana: '9:00',
};

const E = ejemplo;
const P = E.personas;
const I = E.inmueble;

// Conversación de WhatsApp entre Laura y Marta. Cada mensaje se escribe una sola vez;
// la portada y los pasos de la historia eligen qué mensajes enseñan.
// de: 'cliente' (burbuja verde, a la derecha) o 'agencia' (burbuja blanca, a la izquierda).
export const conversacion = {
  m1: { de: 'cliente', hora: E.horaNoche, texto: `¡Hola! He visto en ${E.portal} el piso de ${I.calleEnChat}. ¿Sigue disponible?` },
  m2: { de: 'agencia', hora: E.horaNoche, texto: `¡Hola! 😊 Soy ${E.asistente}, la asistente virtual de ${E.agencia}. Sí, sigue disponible. ¿Lo buscas para vivir?` },
  m3: { de: 'cliente', hora: '23:49', texto: 'Sí 😊 ¿Da a la calle o a patio interior?' },
  m4: { de: 'agencia', hora: '23:49', texto: `Es exterior, orientado al sur ☀️ El salón y dos habitaciones dan a la calle. ${I.plantaEnChat}.` },
  m5: { de: 'cliente', hora: '23:50', texto: '¿Y de comunidad?' },
  m6: { de: 'agencia', hora: '23:50', texto: `Unos ${I.comunidad} al mes. Y te aviso: hay una derrama aprobada de ${I.derrama} para la fachada.` },
  m7: { de: 'cliente', hora: '23:51', texto: '¿Se admiten mascotas? 🐶' },
  m8: { de: 'agencia', hora: '23:51', texto: 'Eso no lo tengo confirmado. Lo consulto con el equipo y te digo algo mañana a primera hora.' },
  m9: { de: 'cliente', hora: '23:53', texto: `Me encanta, pero se me va un poco. ¿Aceptarían ${E.oferta}?` },
  m10: { de: 'agencia', hora: '23:53', texto: `Entiendo, ${P.laura.nombre}, es una decisión importante. Le traslado tu propuesta al propietario y te cuento en cuanto tenga respuesta.` },
  m11: { de: 'agencia', hora: '23:53', texto: 'Mientras tanto, ¿te gustaría verlo en persona? 🏡' },
  m12: { de: 'cliente', hora: '23:54', texto: '¡Sí, claro!' },
  m13: { de: 'agencia', hora: '23:54', texto: `Puedo enseñártelo el ${E.visita.dia} a las ${E.visita.hora} o el ${E.alternativa.dia} a las ${E.alternativa.hora}. ¿Qué te va mejor?` },
  m14: { de: 'cliente', hora: '23:55', texto: `El ${E.visita.dia}, perfecto 👍` },
  m15: { de: 'agencia', hora: '23:55', texto: `¡Apuntado! 🙌 En cuanto ${P.marc.nombre}, el comercial, lo confirme, te aviso.` },
  m16: { de: 'agencia', hora: '9:04', texto: `¡Confirmado, ${P.laura.nombre}! 🎉 El ${E.visita.dia} a las ${E.visita.hora} te esperamos en el ${I.calle}. Te acompañará ${P.marc.nombre}.` },
  m17: { de: 'cliente', hora: '9:06', texto: '¡Genial, allí estaré! 😊' },
};

// Textos que se repiten en varias piezas del ejemplo (un solo sitio).
const t = {
  teNecesitan: 'Te necesitan',
  esperan: 'Esperan',
  esperanAgencia: 'Esperan a la agencia',
  seEnfrian: 'Se enfrían',
  alDia: 'Al día',
  gestionado: `Gestionado por ${E.asistente}`,
  ofertaRecibida: 'Oferta recibida',
  resumen: `Resumen de ${E.asistente}`,
  propuestaIA: 'Propuesta por la IA',
  desplazamiento: 'Desplazamiento',
  visita: 'Visita',
};

// ---------------------------------------------------------------------------
// 2. Textos comunes a todas las páginas
// ---------------------------------------------------------------------------

// El lema, en sus dos líneas (así sale en el titular de la portada). Se escribe solo aquí.
const LEMA = ['Cada cliente,', 'hasta la visita.'];
const NOMBRE = 'KEYVON';

export const sitio = {
  nombre: NOMBRE,
  url: 'https://keyvon.es',
  lema: LEMA.join(' '),
  idioma: 'es',
  descripcion: 'KEYVON es la asistente de IA de tu inmobiliaria: contesta al instante por WhatsApp, conoce tus inmuebles y agenda las visitas en la agenda real de tu equipo.',
  saltar: 'Saltar al contenido',
  // Imagen al compartir el enlace en redes y mensajería (la genera herramientas/imagenes.mjs).
  compartir: {
    imagen: '/recursos/img/compartir.png',
    ancho: 1200,
    alto: 630,
    alt: `Portada de ${NOMBRE}: «${LEMA.join(' ')}», con una conversación de ejemplo por WhatsApp y la bandeja de la agencia.`,
  },
  // Correo de contacto y soporte (pie de la página).
  correo: 'soporte@keyvon.es',
  // «Pide una demo» escribe a su propio buzón; soporte@ se queda para soporte.
  demo: {
    correo: 'demo@keyvon.es',
    texto: 'Pide una demo',
    asunto: 'Quiero una demo de KEYVON',
  },
  // En móvil la cabecera dice solo «Acceso»; en ordenador y en el pie, «Acceso agencias».
  // `url`: la página de inicio de sesión de los usuarios de KEYVON. Mientras sea null, «Acceso» no
  // aparece ni en la cabecera ni en el pie.
  acceso: { texto: 'Acceso', complemento: 'agencias', url: 'https://app.keyvon.es' },
  privacidad: { texto: 'Privacidad', url: '/privacidad/' },
  avisoLegal: { texto: 'Aviso legal', url: '/aviso-legal/' },
  navegacion: [
    { texto: 'Cómo trabaja', ancla: '#como' },
    { texto: 'Funciones', ancla: '#funciones' },
    { texto: 'Confianza', ancla: '#confianza' },
  ],
  pie: { copyright: '© 2026 KEYVON' },
  avisoEjemplo: 'Conversación de ejemplo',
  avisoFiccion: 'Personas y conversación ficticias; fotos de stock con fines ilustrativos.',
  whatsapp: { hoy: 'HOY', escribiendo: 'escribiendo…', enLinea: 'en línea', mensaje: 'Mensaje' },
};

// ---------------------------------------------------------------------------
// 3. Portada (index.html)
// ---------------------------------------------------------------------------

export const portada = {
  titulo: `${NOMBRE} — ${LEMA.join(' ').replace(/\.$/, '')}`,

  hero: {
    etiqueta: 'Asistente de IA para inmobiliarias',
    titulo: LEMA,
    texto: 'La IA de tu agencia contesta al instante por WhatsApp, entiende lo que busca cada cliente, le enseña tus inmuebles y agenda la visita. Tú solo entras para cerrar.',
    ventajas: [
      { icono: 'whatsapp', texto: 'Contesta 24/7' },
      { icono: 'casa', texto: 'Conoce tus inmuebles' },
      { icono: 'calendario', texto: 'Agenda visitas', calendario: { dia: 'JUE', numero: '18' } },
    ],
    botonSecundario: { texto: 'Mira cómo trabaja', ancla: '#como' },
    confianza: 'Servidor en la Unión Europea · Cumple el RGPD · Los precios los decides tú',
    mensajes: ['m1', 'm2'],
    bandeja: {
      titulo: 'KEYVON · Bandeja',
      contadores: [
        { numero: '1', texto: t.teNecesitan, tono: 'rojo' },
        { numero: '2', texto: t.esperan, tono: 'neutro' },
        { numero: '0', texto: t.seEnfrian, tono: 'neutro' },
        { numero: '14', texto: t.alDia, tono: 'verde' },
      ],
      clientes: [
        { persona: 'laura', estado: t.ofertaRecibida, tono: 'rojo' },
        { persona: 'jordi', estado: `Visita propuesta · ${E.alternativa.diaCorto} ${E.alternativa.hora}`, tono: 'gris' },
        { persona: 'sara', estado: t.gestionado, tono: 'verde' },
      ],
    },
    avisoRespuesta: `${E.horaNoche} · Respondido al momento`,
    avisoVisita: `Visita propuesta · ${E.visita.diaCorto} ${E.visita.hora}`,
  },

  historia: {
    etiqueta: 'Así trabaja',
    titulo: 'Una clienta, una noche, un piso.',
    pasos: [
      {
        etiqueta: `01 · ${E.horaNoche}`,
        titulo: 'La agencia está cerrada.',
        texto: `${P.laura.nombre} ve un piso en ${E.portal} y escribe por WhatsApp a medianoche.`,
        puntos: [`${E.asistente}, la asistente de la agencia, lo recibe al momento.`, 'Tu equipo no tiene que estar pendiente del móvil.'],
        whatsapp: { escribiendo: true, ticksLeidos: false, separadorHoy: true, mensajes: ['m1'] },
        panel: {
          tipo: 'nuevo',
          titulo: `Panel de la agencia · ${E.horaNoche}`,
          persona: 'laura',
          linea1: `${P.laura.nombre} · nueva`,
          linea2: 'WhatsApp · ahora',
          nota: `${E.asistente} ya está contestando. Tu equipo no tiene que hacer nada.`,
        },
      },
      {
        etiqueta: '02',
        titulo: 'Contesta en segundos.',
        texto: 'Con el tono y el ritmo de una persona. Sin menús ni «pulse 1».',
        puntos: ['Se presenta como asistente de la agencia.', `Entiende qué busca ${P.laura.nombre} mientras conversan.`],
        whatsapp: { escribiendo: false, ticksLeidos: true, separadorHoy: true, mensajes: ['m1', 'm2'] },
        panel: {
          tipo: 'gestionado',
          titulo: 'Panel de la agencia',
          persona: 'laura',
          linea1: P.laura.nombre,
          linea2: t.gestionado,
          insignia: t.alDia,
          nota: 'Respondido en segundos',
        },
      },
      {
        etiqueta: '03',
        titulo: 'Conoce cada inmueble al detalle.',
        texto: 'Responde con los datos reales de la ficha del inmueble.',
        puntos: ['Orientación, comunidad, derrama, metros…', 'Lo que no consta, no se lo inventa: lo consulta con el equipo.'],
        whatsapp: { escribiendo: false, ticksLeidos: true, separadorHoy: false, mensajes: ['m3', 'm4', 'm5', 'm6', 'm7', 'm8'] },
        panel: {
          tipo: 'ficha',
          titulo: 'Ficha del inmueble',
          cabecera: `${I.calle} · ${I.barrio}`,
          precio: I.precio,
          filas: [
            { etiqueta: 'Superficie', valor: `${I.superficie} · ${I.utiles}`, tono: 'azul' },
            { etiqueta: 'Orientación', valor: I.orientacion, tono: 'verde' },
            { etiqueta: 'Planta', valor: I.planta, tono: 'verde' },
            { etiqueta: 'Comunidad', valor: `${I.comunidad}/mes`, tono: 'verde' },
            { etiqueta: 'Derrama', valor: I.derrama, tono: 'verde' },
            { etiqueta: 'Mascotas', valor: I.mascotas, tono: 'aviso' },
          ],
        },
      },
      {
        etiqueta: '04',
        titulo: 'Conversa de verdad, también si regatean.',
        texto: 'Mantiene el hilo de la conversación con naturalidad.',
        puntos: ['Recoge la oferta sin aceptar ni negociar precios.', 'Avisa a tu equipo: el dinero lo decidís vosotros.'],
        whatsapp: { escribiendo: false, ticksLeidos: true, separadorHoy: false, mensajes: ['m9', 'm10', 'm11'] },
        panel: {
          tipo: 'oferta',
          titulo: 'Bandeja',
          grupo: `${t.teNecesitan} · 1`,
          persona: 'laura',
          linea1: P.laura.nombre,
          linea2: t.ofertaRecibida,
          linea3: `${I.calle} · ${I.barrio}`,
          nota: 'Las decisiones de dinero, siempre de tu equipo.',
        },
      },
      {
        etiqueta: '05',
        titulo: 'La visita, en la agenda real.',
        texto: 'Propone horas en las que el comercial puede de verdad.',
        puntos: ['Tiene en cuenta horarios, festivos y otras visitas.', 'Cuenta el tiempo de ir de una visita a otra.'],
        whatsapp: { escribiendo: false, ticksLeidos: true, separadorHoy: false, mensajes: ['m12', 'm13', 'm14', 'm15'] },
        panel: {
          tipo: 'agenda',
          titulo: `Agenda de ${P.marc.nombre} · ${E.visita.dia}`,
          filas: [
            { hora: '17:00', texto: `${t.visita} · Sant Gervasi`, tipo: 'visita' },
            { hora: '17:45', texto: t.desplazamiento, tipo: 'desplazamiento' },
            { hora: E.visita.hora, texto: `${P.laura.nombre} · ${I.calle}`, detalle: t.propuestaIA, tipo: 'propuesta' },
            { hora: '19:00', texto: t.desplazamiento, tipo: 'desplazamiento' },
          ],
          nota: `${E.asistente} solo ofrece a ${P.laura.nombre} los huecos libres de ${P.marc.nombre}, contando el tiempo de ir de una visita a otra.`,
        },
      },
      {
        etiqueta: `06 · ${E.horaManana}`,
        titulo: 'Todo ordenado al llegar.',
        texto: 'Por la mañana, tu equipo ve de un vistazo quién le necesita.',
        puntos: ['Un resumen de cada cliente, listo para leer.', `${P.marc.nombre} confirma la visita con un clic y ${P.laura.nombre} recibe el aviso.`],
        whatsapp: { escribiendo: false, ticksLeidos: true, separadorHoy: true, mensajes: ['m16', 'm17'] },
        panel: {
          tipo: 'resumen',
          titulo: `Bandeja · ${E.horaManana}`,
          contadores: [
            { numero: '1', texto: t.teNecesitan, tono: 'rojo' },
            { numero: '1', texto: t.esperanAgencia, tono: 'neutro' },
            { numero: '0', texto: t.seEnfrian, tono: 'neutro' },
            { numero: '12', texto: `${t.alDia}, los lleva ${E.asistente}`, tono: 'verde' },
          ],
          resumenTitulo: t.resumen,
          resumen: `Busca piso para vivir en ${I.barrio}. Interesada en ${I.nombreCorto}; ha hecho una oferta. Visita propuesta el ${E.visita.dia} ${E.visita.hora}.`,
          boton: `Visita confirmada por ${P.marc.nombre}`,
        },
      },
    ],
  },

  comparacion: {
    titulo: ['Un chatbot contesta.', 'KEYVON lleva al cliente hasta la visita.'],
    malo: {
      titulo: 'Un chatbot genérico',
      puntos: ['Responde preguntas sueltas', 'Respuestas de manual o inventadas', 'Se atasca si el cliente regatea', 'Citas en un calendario aparte', 'Un aviso por cada mensaje', 'Una herramienta más que mirar'],
    },
    bueno: {
      titulo: 'KEYVON',
      puntos: ['Lleva la conversación hasta la visita', 'Datos reales de cada inmueble; si no lo sabe, lo consulta', 'Conversa con naturalidad; el precio lo decides tú', 'Agenda real del equipo, con desplazamientos', 'Te avisa solo cuando te necesita', 'Conversaciones, cartera y agenda en un solo sitio'],
    },
  },

  funciones: {
    titulo: 'Todo para no perder ni un solo cliente.',
    texto: `${E.asistente} hace el trabajo. Tu equipo lo ve todo y decide.`,
    tarjetas: [
      {
        ilustracion: 'bandeja',
        titulo: 'Bandeja que se ordena sola',
        texto: 'Te necesitan, esperan, se enfrían o al día: cada cliente en su sitio y con el motivo, sin abrir conversaciones.',
        contadores: [
          { numero: '2', texto: t.teNecesitan, tono: 'rojo' },
          { numero: '3', texto: t.esperan, tono: 'neutro' },
          { numero: '1', texto: t.seEnfrian, tono: 'neutro' },
          { numero: '24', texto: t.alDia, tono: 'verde' },
        ],
      },
      {
        ilustracion: 'control',
        titulo: 'Entras cuando quieras',
        texto: `Un botón y ${E.asistente} se aparta para que escribas tú. Otro, y vuelve a llevar la conversación.`,
        botones: ['Tomar control', `Devolver a ${E.asistente}`],
      },
      {
        ilustracion: 'resumen',
        titulo: 'Cada cliente en diez segundos',
        texto: 'Antes de llamar, lees en dos líneas qué busca, qué ha visto y qué falta.',
        resumenTitulo: t.resumen,
        resumen: 'Busca ático con terraza en Sant Gervasi. Financiación aprobada. Quiere visitar esta semana.',
      },
      {
        ilustracion: 'cartera',
        titulo: 'Tu cartera, sin teclear',
        texto: 'Pega el enlace o el texto del anuncio: KEYVON rellena la ficha y comprueba la dirección en el mapa. Tú revisas y guardas.',
        enlace: 'idealista.com/inmueble/…',
        resultado: 'Ficha rellenada y dirección comprobada',
      },
      {
        ilustracion: 'agenda',
        titulo: 'La agenda de todo el equipo',
        texto: `${E.asistente} ve la agenda de cada comercial, sus horarios y festivos. Solo propone visitas donde hay hueco y da tiempo a llegar.`,
        dia: 'Jueves',
        comerciales: ['marc', 'anna'],
        filas: [
          { hora: '17:00', celdas: [{ texto: `${t.visita} · Sant Gervasi`, tipo: 'visita' }, { texto: `${t.visita} · Eixample`, tipo: 'visita' }] },
          { hora: '17:45', celdas: [{ texto: 'En camino', tipo: 'desplazamiento' }, { texto: 'Libre', tipo: 'libre' }] },
          { hora: E.visita.hora, celdas: [{ texto: `Nueva · ${I.barrio}`, tipo: 'propuesta' }, { texto: 'Fuera de horario', tipo: 'fuera' }] },
        ],
        leyenda: [
          { texto: t.visita, tipo: 'visita' },
          { texto: t.desplazamiento, tipo: 'desplazamiento' },
          { texto: t.propuestaIA, tipo: 'propuesta' },
        ],
      },
      {
        ilustracion: 'pausa',
        titulo: 'Tú tienes el control',
        texto: 'Cada persona entra con su propio usuario y su rol, y puedes pausar la IA cuando quieras.',
        estado: `${E.asistente} · activa`,
        boton: 'Pausar IA',
      },
    ],
  },

  confianza: {
    titulo: 'Tu agencia manda. Siempre.',
    tarjetas: [
      { icono: 'euro', titulo: 'Los precios, tuyos', texto: `${E.asistente} nunca cierra un precio ni acepta una oferta.` },
      { icono: 'servidor', titulo: 'Servidor en la Unión Europea', texto: 'KEYVON funciona desde un servidor en Frankfurt, con copias de seguridad diarias y cifradas.' },
      { icono: 'escudo', titulo: 'Cumple el RGPD', texto: 'Cada agencia tiene sus datos totalmente separados.' },
      { icono: 'mensaje', titulo: 'Transparente', texto: `${E.asistente} se presenta como asistente de IA. Una persona puede entrar siempre.` },
    ],
  },

  aTuManera: {
    titulo: 'No es un programa más. Es tu asistente, a tu manera.',
    texto: 'Cada agencia trabaja distinto. KEYVON se adapta a la tuya, y te escuchamos de verdad.',
    tarjetas: [
      { icono: 'persona', titulo: 'Con tu nombre y tu forma de trabajar', texto: 'Nombre de tu asistente, horarios, quién enseña cada inmueble y qué ve cada persona.' },
      { icono: 'conversacion', titulo: 'Trato directo', texto: 'Sin centralitas ni tickets: hablas con quien lo construye, y te acompañamos en la puesta en marcha.' },
      { icono: 'actualizar', titulo: 'Crece con tu agencia', texto: 'Tus ideas, si funcionan, llegan a todas las agencias como una actualización.' },
    ],
  },

  demo: {
    titulo: `Mira cómo trabajaría ${E.asistente} en tu agencia.`,
    texto: 'Te enseñamos KEYVON por dentro, con inmuebles de tu propia cartera.',
    nota: 'Sin compromiso.',
  },
};

// ---------------------------------------------------------------------------
// 4. Aviso legal (aviso-legal/index.html)
// ---------------------------------------------------------------------------
// Datos del titular. Un dato que falte se escribe `null`. Mientras falte alguno, el aviso
// legal NO se publica: no se genera en la web, no se enlaza desde el pie y no entra en el sitemap
// (solo se genera una vista previa local en herramientas/resultados/vista-previa/, que no se sube).

export const avisoLegal = {
  titulo: 'Aviso legal',
  tituloPagina: 'Aviso legal — KEYVON',
  descripcion: 'Aviso legal del sitio web keyvon.es: titular, condiciones de uso y responsabilidad.',
  textoPendiente: 'Pendiente',
  notaPendiente: 'Esta página está en preparación. Los datos del titular se publicarán en cuanto estén confirmados.',
  titular: {
    titulo: 'Titular del sitio web',
    campos: [
      { etiqueta: 'Titular', valor: 'Hao Lin Zou' },
      { etiqueta: 'NIF', valor: '53829929-Q' },
      { etiqueta: 'Domicilio', valor: null },
      { etiqueta: 'Correo electrónico', valor: 'haolin@keyvon.es' },
    ],
  },
  apartados: [
    {
      titulo: 'Objeto',
      texto: 'Este aviso legal regula el uso del sitio web keyvon.es, que presenta KEYVON, un asistente de inteligencia artificial para agencias inmobiliarias. Los datos del titular se facilitan en cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE).',
    },
    {
      titulo: 'Condiciones de uso',
      texto: 'Visitar este sitio web es gratuito y no exige registrarse. Quien lo visita se compromete a usarlo de forma lícita y a no hacer nada que pueda dañarlo o impedir su funcionamiento.',
    },
    {
      titulo: 'Propiedad intelectual e industrial',
      texto: 'Los textos, el diseño, el logotipo y el nombre KEYVON pertenecen a su titular. Las fotografías proceden de Pexels y se usan según su licencia; la tipografía Inter se usa según la licencia SIL Open Font License. No se permite reproducir ni distribuir los contenidos de este sitio sin autorización, salvo para uso personal.',
    },
    {
      titulo: 'Responsabilidad',
      texto: 'El titular procura que la información de este sitio sea correcta y esté al día, pero no responde de los daños que puedan derivarse de un uso indebido del sitio ni de interrupciones o fallos técnicos ajenos a su control. La conversación que aparece en la portada es un ejemplo: las personas y la conversación son ficticias.',
    },
    {
      titulo: 'Protección de datos',
      texto: 'Este sitio web no usa cookies ni herramientas de analítica. Cómo se tratan los datos personales se explica en la política de privacidad.',
      enlace: { texto: 'Política de privacidad', url: '/privacidad/' },
    },
    {
      titulo: 'Legislación aplicable',
      texto: 'Este aviso legal se rige por la legislación española.',
    },
  ],
  volver: 'Volver a la portada',
};
