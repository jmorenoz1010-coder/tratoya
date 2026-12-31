// Todo lo del negocio está aquí: textos, botes, paradas, servicios y contacto. El vite.config.js arma el HTML con estos
// datos y los módulos de src/motion/ leen el resto. Aquí no hay tarifas a propósito: todo se cotiza por WhatsApp.

export const MARCA = {
  nome: 'Bendito Tour',
  palavra: ['BENDITO', 'TOUR'],        // en computador va en una línea; en celular, una palabra por línea
  descritor: 'Paseos en bote · Cartagena',
  titulo: 'Bendito Tour · Paseos en bote por Cartagena y las Islas del Rosario',
  descricao: 'Tour 5 Islas, atardecer en la bahía y salidas a tu medida en Cartagena. Estrenamos El Villa, nuestro bote insignia. Reserva por WhatsApp.',
  chamada: ['El Caribe se ve mejor', 'desde la proa.'],
  promessa: ['Tour 5 Islas, atardeceres en la bahía', 'y un bote nuevo: El Villa.'],
  cta: 'Reservar',
  whatsapp: '573117178282',
  telefono: '+57 311 717 8282',
  cidades: 'Cartagena · Islas del Rosario · Barú',
  instagram: 'https://www.instagram.com/benditotour.cartagena/',
  ano: '2026',
};
export const LINK_WA = `https://wa.me/${MARCA.whatsapp}`;

// /02 la empresa
export const SOBRE = {
  rotulo: 'Bendito Tour',
  lema: ['Cuatro botes,', 'un mismo mar.'],
  texto: 'Salimos de Cartagena hacia las islas con el bote para tu grupo, el capitán al timón y el hielo ya en la nevera. Tú traes a tu gente. De la ruta, el combustible y los flotadores nos encargamos nosotros.',
};

// /03 El Villa: la vuelta de dron (public/img/giro) y el recorrido por las fotos con puntos que se tocan.
// x, y = dónde está el detalle en la foto (0 a 1). Solo se afirma lo que se ve en las fotos.
export const VILLA = {
  rotulo: 'Nuevo en la flota',
  nome: 'EL VILLA',
  frases: [
    ['Recién llegado', 'Nuestro nuevo bote insignia. Arrastra para darle la vuelta.'],
    ['Dos Yamaha 300', 'Doble motor fuera de borda para salir temprano y llegar primero.'],
    ['Proa abierta', 'Salas a los dos lados y espacio en el centro para todo el grupo.'],
  ],
  pista: 'Arrastra para girar',
  explora: 'Recorre el bote',
  vistas: [
    { id: 'salas', nome: 'La proa', alt: 'La proa de El Villa vista desde arriba, con sofás grises a los dos lados', pontos: [
      { x: .665, y: .25, t: 'Sala en L', d: 'Sofá acolchado en la proa, de frente al mar.' },
      { x: .81, y: .427, t: 'Portavasos', d: 'Empotrados entre los puestos, a la mano.' },
      { x: .47, y: .52, t: 'Piso despejado', d: 'Todo el centro libre para moverse y bailar.' },
    ] },
    { id: 'toldo', nome: 'El toldo', alt: 'El Villa desde arriba, con el toldo negro sobre el puesto de mando', pontos: [
      { x: .75, y: .72, t: 'Toldo grande', d: 'Sombra sobre el mando y la sala de popa.' },
      { x: .322, y: .368, t: 'Parlantes', d: 'Empotrados en la proa, mirando a la sala.' },
      { x: .41, y: .60, t: 'Sofá corrido', d: 'Puestos corridos pegados a la borda.' },
    ] },
    { id: 'popa', nome: 'Los motores', alt: 'El Villa navegando a toda marcha frente a Bocagrande, visto desde la popa', pontos: [
      { x: .455, y: .79, t: '2 Yamaha 300', d: 'Dos motores fuera de borda en la popa.' },
      { x: .478, y: .752, t: 'Sillas de popa', d: 'Cuatro puestos con espaldar, detrás del mando.' },
      { x: .60, y: .74, t: 'Sala bajo sombra', d: 'Sofá y parlantes a cubierto del toldo.' },
    ] },
    { id: 'anclado', nome: 'El perfil', alt: 'El Villa quieto en la bahía de Cartagena, de costado, con su nombre en el casco', pontos: [
      { x: .51, y: .635, t: 'El Villa', d: 'El nombre va en el casco. Lo vas a reconocer en el muelle.' },
      { x: .525, y: .565, t: 'Mando central', d: 'El capitán al medio, con vista a los dos lados.' },
      { x: .36, y: .565, t: 'Proa alta', d: 'Corta la ola y mantiene seca la sala.' },
    ] },
  ],
  botao: 'Reservar El Villa',
};

// el estudio: foto y video con dron. cantos = las esquinas del vidrio de la tableta en la foto (px)
const C = 2; // la foto original medía 1280 de ancho; la publicada, 2560
export const TELA = {
  rotulo: ['Estudio a bordo', 'Se cotiza aparte'],
  botao: 'Ver el video',
  titulo: 'Tu paseo, grabado desde el aire.',
  texto: 'Fotógrafo a bordo y dron sobre el bote. Se cotiza aparte del tour.',
  pedir: 'Pedir foto y video',
  cockpit: {
    foto: './img/cockpit/timon.webp', fotoPequena: './img/cockpit/timon-1600.webp', tamanho: [2560, 1440],
    cantos: [[498.8, 162.4], [802.9, 162.8], [802.9, 360.2], [497.6, 360.6]].map(([x, y]) => [x * C, y * C]),
    ativa: [0.012, 0.016, 0.988, 0.984], aspecto: 1.52, foco: [0.508, 0.37],
    luzMesa: 0.1, vidro: 0.9, zoomCelular: [0.94, 1],
    alt: 'El timón de un bote al atardecer, con un dron sobre la consola y una tableta que muestra a El Villa navegando',
  },
  destinos: ['Foto con dron', 'Foto a bordo', 'Video con dron', 'Reel vertical', 'Video resumen'],
};

// /04 lo que va incluido
export const FOCO = {
  rotulo: 'A bordo',
  textos: [
    'Todos nuestros paseos salen con lo básico resuelto. No tienes que buscar capitán, ni tanquear, ni cargar hielo.',
    'La foto y el video profesional son un servicio aparte: dinos qué quieres guardar de ese día y te pasamos la cotización.',
  ],
  numerosRotulo: 'En cada salida',
  numeros: [
    ['Capitán', 'Incluido'],
    ['Combustible', 'Incluido'],
    ['Hielo', 'Incluido'],
    ['Flotadores', 'Incluido'],
    ['Foto y video profesional', 'Se cotiza aparte'],
  ],
};

// /05 las paradas del Tour 5 Islas y el atardecer: una por pantalla. plan = lo que se elige al tocar el enlace
export const CASES = [
  { id: 'bocachica', nome: 'Bocachica', foco: '56% 50%', plan: 'islas', alt: 'El fuerte de San Fernando de Bocachica visto desde el aire',
    dados: [['Parada', '1 de 5'], ['Vas a ver', 'Túneles, cañones y murallas'], ['Con', 'Guía local']] },
  { id: 'piscinita', nome: 'Piscinita', foco: '50% 34%', plan: 'islas', alt: 'Una persona con careta y snorkel entre peces rayados y coral',
    dados: [['Parada', '2 de 5'], ['Vas a hacer', 'Snorkel'], ['Abajo', 'Peces y una avioneta sumergida']] },
  { id: 'pirata', nome: 'Isla del Pirata', foco: '50% 45%', plan: 'islas', alt: 'La casa de Isla del Pirata con techo de palma, asoleadoras y muelle',
    dados: [['Parada', '3 de 5'], ['Te espera', 'Playa privada'], ['En la isla', 'Coctel de bienvenida y almuerzo típico']] },
  { id: 'cholon', nome: 'Cholón', foco: '62% 50%', plan: 'islas', alt: 'La laguna de Cholón desde el aire, con sombrillas de colores y botes',
    dados: [['Parada', '4 de 5'], ['Ambiente', 'Música y fiesta en el agua'], ['También', 'Deportes náuticos']] },
  { id: 'tranquila', nome: 'Tranquila', foco: '38% 45%', plan: 'islas', alt: 'Playa Tranquila desde el aire, con el agua verde y los botes',
    dados: [['Parada', '5 de 5'], ['Playa', 'Playa Tranquila, Barú'], ['Para', 'Asolearse y comer fruta fresca']] },
  { id: 'atardecer', nome: 'Sunset', foco: '50% 78%', plan: 'sunset', alt: 'El sol cayendo detrás de los edificios de Cartagena, visto desde el muelle',
    dados: [['Otro tour', 'Atardecer'], ['Dónde', 'La bahía de Cartagena'], ['A la vista', 'El sol cayendo sobre la ciudad']] },
];
export const CASES_ROTULO = 'Tour 5 Islas y atardecer';

// /06 los servicios en palabras gigantes; cada una deja lista la reserva con esa opción
export const SERVICOS = {
  rotulo: '¿Qué quieres hacer?',
  itens: [
    { p: 'Islas', plan: 'islas', d: 'Reservar el Tour 5 Islas' },
    { p: 'Sunset', plan: 'sunset', d: 'Reservar el tour del atardecer' },
    { p: 'A medida', plan: 'medida', d: 'Armar un paseo a tu medida' },
    { p: 'Foto', extra: 'foto', d: 'Pedir foto profesional' },
    { p: 'Video', extra: 'video', d: 'Pedir video profesional' },
  ],
};

// /07 la flota. max = cupo que dice el folleto (El Villa: por confirmar, por eso null)
export const FROTA = {
  rotulo: 'La flota',
  botes: [
    { id: 'villa', nome: 'El Villa', novo: true, foto: 'villa/anclado', foco: '50% 60%', max: null, dados: ['2 Yamaha 300', 'Toldo y sala en proa', 'Consulta el cupo'], alt: 'El Villa quieto en la bahía' },
    { id: 'bendito', nome: 'Bendito', foto: 'flota/bendito-1', foco: '34% 60%', max: 35, dados: ['Hasta 35 personas', '2 Yamaha 300 HP', 'Baño, ducha y sonido'], alt: 'El bote Bendito navegando frente a Bocagrande' },
    { id: 'singapur', nome: 'Singapur', foto: 'flota/singapur-1', foco: '55% 60%', max: 25, dados: ['Hasta 25 personas', '2 Suzuki 200 HP', 'Toldo y sonido'], alt: 'El bote Singapur navegando frente a la ciudad' },
    { id: 'monkey', nome: 'Monkey King', foto: 'flota/monkey-1', foco: '54% 60%', max: 10, dados: ['Hasta 10 personas', '2 Suzuki 115 HP', 'Para grupos pequeños'], alt: 'El bote Monkey King con sus sofás naranja' },
  ],
};

// /08 la reserva: arma el mensaje y lo abre en WhatsApp
export const RESERVA = {
  rotulo: 'Reserva',
  pergunta: ['Arma tu día de mar.', 'Te respondemos por WhatsApp.'],
  planos: [
    { id: 'islas', t: 'Tour 5 Islas', d: 'Bocachica, Piscinita, Isla del Pirata, Cholón y Playa Tranquila' },
    { id: 'sunset', t: 'Sunset', d: 'El atardecer en la bahía' },
    { id: 'medida', t: 'A tu medida', d: 'Tú escoges las paradas' },
  ],
  paradas: ['Bocachica', 'Piscinita', 'Isla del Pirata', 'Cholón', 'Playa Tranquila'],
  extras: [{ id: 'foto', t: 'Foto a bordo' }, { id: 'dron', t: 'Foto con dron' }, { id: 'video', t: 'Video profesional' }, { id: 'reel', t: 'Reel vertical' }],
};

export const RODAPE = {
  pagina: [['Inicio', '#inicio'], ['El Villa', '#villa'], ['Estudio', '#estudio'], ['Las paradas', '#operacoes'], ['La flota', '#flota'], ['Reservar', '#contato']],
  redes: [['Instagram', MARCA.instagram], ['WhatsApp', LINK_WA]],
  voltar: 'Volver arriba',
};
