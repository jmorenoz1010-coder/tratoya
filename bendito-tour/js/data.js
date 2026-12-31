// Contenido editable del sitio. Cambia textos, tarifas o fotos aquí; el resto se actualiza solo.
const WHATSAPP = '573117178282';

const BOATS = [
  { id: 'bendito', name: 'Bendito', line: 'Bote insignia, 40 pies', cap: 35, motor: '2 Yamaha 300 HP', img: 'bendito-1',
    text: 'Nuestro bote insignia. Espacio amplio para celebraciones, eventos privados o un día largo entre las Islas del Rosario, Barú y Cholón.',
    specs: ['Hasta 35 personas', '2 motores Yamaha 300 HP', '40 pies', 'Cojinería de lujo', 'Sonido profesional Bluetooth', 'Baño y ducha de agua dulce'],
    pics: [['bendito-1', 'Bendito navegando frente a Bocagrande'], ['bendito-i1', 'Sala de proa con cojinería gris'], ['bendito-i6', 'Consola de mando'], ['bendito-i5', 'Espaldares bordados con el nombre del bote'], ['bendito-i8', 'Torres de sonido bajo el toldo'], ['bendito-i2', 'Puesto del capitán']] },
  { id: 'singapur', name: 'Singapur', line: 'Elegante y sofisticado', cap: 25, motor: '2 Suzuki 200 HP', img: 'singapur-1',
    text: 'Para grupos que quieren celebrar con música, sol y mar. Navegación suave y potente, con todo lo necesario a bordo.',
    specs: ['Hasta 25 personas', '2 motores Suzuki 200 HP', 'Cojinería premium', 'Sonido profesional Bluetooth', 'Baño', 'Ducha de agua dulce'],
    pics: [['singapur-1', 'Singapur a toda marcha frente a Bocagrande'], ['singapur-i2', 'Singapur girando en la bahía'], ['singapur-i3', 'Costado del Singapur'], ['singapur-i4', 'Parlantes marinos']] },
  { id: 'monkey', name: 'Monkey King', line: 'Vibrante y lleno de energía', cap: 10, motor: '2 Suzuki 115 HP', img: 'monkey-1',
    text: 'El bote para una escapada privada. Cojinería naranja, mesa en la proa y sonido JL para un grupo pequeño.',
    specs: ['Hasta 10 personas', '2 motores Suzuki 115 HP', 'Cojinería de lujo', 'Sonido profesional JL + Bluetooth', 'Baño', 'Ducha de agua dulce'],
    pics: [['monkey-1', 'Monkey King navegando en la bahía'], ['monkey-i3', 'Sala de proa con mesa'], ['monkey-i2', 'Espaldar bordado Monkey King'], ['monkey-i5', 'Consola de mando'], ['monkey-i9', 'Banca de popa'], ['monkey-i1', 'Monkey King visto desde el aire']] },
  { id: 'villa', name: 'El Villa', line: 'Salas en proa y popa', cap: 0, motor: '2 fuera de borda', img: 'villa',
    text: 'Proa abierta con salas a ambos lados, toldo central y banca de popa. Pregúntanos por su cupo y disponibilidad.',
    specs: ['Cupo: te lo confirmamos', '2 motores fuera de borda', 'Salas en la proa', 'Toldo central'],
    pics: [['villa', 'El Villa visto desde el dron']] },
];

// price = tarifa "desde" por persona en COP. Sin price, el plan se cotiza.
const PLANS = [
  { id: 'islas', name: 'Tour 5 Islas', short: '5 Islas', img: 'islas', price: 320000, when: 'Día en las islas', max: 5,
    text: 'Bote deportivo, snorkel, almuerzo y snack, con visita a Playa Tranquila y Agua Azul.',
    stops: ['bocachica', 'piscinita', 'pirata', 'cholon', 'tranquila'] },
  { id: 'atardecer', name: 'Atardecer en la bahía', short: 'Atardecer', img: 'atardecer', price: 80000, when: '2 horas', max: 0,
    text: 'Recorrido por la bahía de Cartagena con cocteles, parada en la Virgen de la bahía y cover en discoteca.', stops: [] },
  { id: 'privado', name: 'Bote privado', short: 'Privado', img: 'trio', when: 'Tu grupo, tu ruta', max: 8,
    text: 'El bote completo para tu grupo. Tú eliges las paradas y la música.', stops: ['piscinita', 'pirata', 'cholon'] },
  { id: 'rumba', name: 'Rumba en Cholón', short: 'Cholón', img: 'cholon', when: 'Día de fiesta', max: 8,
    text: 'El punto de la rumba en el mar: música, deportes náuticos y otras embarcaciones alrededor.', stops: ['cholon', 'tranquila'] },
];

const STOPS = [
  { id: 'bocachica', name: 'Fuerte de Bocachica', img: 'bocachica', text: 'Túneles, cañones y murallas con guía local.' },
  { id: 'piscinita', name: 'Piscinita y avioneta', img: 'piscinita', text: 'Snorkel entre peces de colores y la avioneta sumergida.' },
  { id: 'oceanario', name: 'Oceanario', img: 'oceanario', text: '45 minutos de recorrido y 20 de show de delfines.', note: 'Entrada no incluida' },
  { id: 'pirata', name: 'Isla del Pirata', img: 'pirata', text: 'Coctel de bienvenida, almuerzo típico y playa privada.' },
  { id: 'azul', name: 'Agua Azul', img: 'aguaazul', text: 'Una parada para nadar en agua cristalina.' },
  { id: 'cholon', name: 'Cholón', img: 'cholon', text: 'Música, deportes náuticos y ambiente de fiesta.' },
  { id: 'tranquila', name: 'Playa Tranquila', img: 'tranquila', text: 'Asoleadoras, club VIP y ensalada de frutas.' },
  { id: 'mapaches', name: 'Isla de los Mapaches', img: 'mapaches', text: 'Guía experto y alimento para los mapaches.' },
];

const SHOTS = [
  { id: 'cenital', name: 'Cenital', img: 'villa', alt: 'El Villa visto justo desde arriba', text: 'Justo encima del bote. Ideal para mostrar al grupo en la proa y el nombre en el toldo.', pos: '50% 50%' },
  { id: 'orbita', name: 'Órbita', img: 'orbita', alt: 'Un bote traza un círculo de espuma alrededor de otro', text: 'Un bote dibuja un círculo de espuma mientras el otro espera en el centro.', pos: '45% 50%' },
  { id: 'persecucion', name: 'Persecución', img: 'persecucion', alt: 'Dos botes navegan en paralelo', text: 'El dron sigue la estela en paralelo, con Bocagrande de fondo.', pos: '50% 62%' },
  { id: 'isla', name: 'Llegada a la isla', img: 'isla', alt: 'Isla rodeada de arrecifes vista desde el aire', text: 'La isla completa aparece en cuadro, con el arrecife alrededor.', pos: '50% 45%' },
  { id: 'nocturna', name: 'Nocturna', img: 'noche', alt: 'Botes y luces del festival náutico de noche', text: 'La bahía encendida. Grabada en el festival náutico de Cartagena.', pos: '50% 50%' },
];

const MEDIA = [
  { id: 'foto-dron', icon: 'drone', name: 'Fotografía con dron', text: 'Tomas aéreas del bote, el grupo y las islas.' },
  { id: 'foto', icon: 'camera', name: 'Fotografía a bordo', text: 'Retratos y momentos del grupo durante el día.' },
  { id: 'video', icon: 'video', name: 'Video profesional', text: 'Grabación en cubierta y en cada parada.' },
  { id: 'reel', icon: 'smartphone', name: 'Reel vertical', text: 'Pieza corta en formato 9:16 para tus redes.' },
  { id: 'aftermovie', icon: 'clapperboard', name: 'Video resumen', text: 'La historia del día editada con música.' },
];

const OCCASIONS = ['Paseo con amigos', 'Cumpleaños', 'Propuesta de matrimonio', 'Despedida', 'Empresa', 'Contenido de marca'];

const INCLUDED = [
  ['ship-wheel', 'Capitán y asistente', 'La tripulación maneja el bote. Tú solo subes.'],
  ['fuel', 'Combustible', 'Va incluido en la salida.'],
  ['snowflake', 'Nevera con hielo', 'Para que tus bebidas lleguen frías a la primera isla.'],
  ['life-buoy', 'Flotadores', 'Listos para cada parada en el agua.'],
  ['speaker', 'Sonido Bluetooth', 'Conectas tu teléfono y pones tu música.'],
  ['shower-head', 'Baño y ducha', 'Ducha de agua dulce para quitarte la sal.'],
];

const FAQ = [
  ['¿Necesito licencia o saber navegar?', 'No. Cada salida va con capitán y asistente a bordo.'],
  ['¿Qué incluye el Tour 5 Islas?', 'Bote deportivo, snorkel, almuerzo, snack y visita a Playa Tranquila y Agua Azul. La tarifa parte de $320.000 COP por persona y puede variar según la fecha.'],
  ['¿La entrada al Oceanario está incluida?', 'No. Se compra directamente en la taquilla. El recorrido dura unos 45 minutos y termina con un show de delfines de 20 minutos.'],
  ['¿Puedo hacer snorkel si nunca lo he hecho?', 'Sí. Los arrecifes se ven desde la superficie y no necesitas experiencia. Para ver la avioneta sumergida hay que bajar unos metros.'],
  ['¿Qué incluye el Atardecer en la bahía?', 'Dos horas de recorrido, cocteles, parada en la Virgen de la bahía y cover en discoteca, desde $80.000 COP por persona.'],
  ['¿Cómo queda confirmada mi reserva?', 'Armas la solicitud aquí y la envías por WhatsApp. Te respondemos con disponibilidad, precio final y punto de encuentro. La fecha queda apartada cuando nosotros te confirmamos.'],
  ['¿Cómo pido fotos o video con dron?', 'Elige los servicios en el Estudio Bendito y quedan dentro de tu solicitud. Se cotizan junto con el bote.'],
];

const GALLERY = [
  ['orbita', 'Órbita sobre la bahía'], ['brindis', 'Brindis a bordo'], ['tiburones', 'Tiburones en el Oceanario'], ['festival', 'Festival náutico de Cartagena'],
  ['delfines', 'Show de delfines'], ['monkey-i3', 'Proa del Monkey King'], ['islas', 'Islas del Rosario'], ['mapaches', 'Isla de los Mapaches'],
];
