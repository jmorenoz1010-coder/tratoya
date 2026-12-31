// Todo lo de la marca está aquí: textos, rutas, operaciones, servicios, equipo y contactos. El vite.config.js arma el
// HTML de las secciones con estos datos (<!-- @lista nome --> y %marca:campo%), y los módulos de motion leen el resto.
// Para otra agencia de carga, cambia estos textos y las fotos de public/img/ (la guía del proyecto, "Personalizar"; las
// recetas de las fotos y los scripts que las preparan vienen en el paquete, en arquivos/receitas/ y arquivos/fonte/).

export const MARCA = {
  nome: 'Saltmere',
  palavra: 'SALTMERE',                 // la palabra gigante del hero y del pie de página (en mayúsculas, como aparece)
  descritor: 'Agencia de carga',
  titulo: 'Saltmere · Agencia de carga marítima, aérea y terrestre',
  descricao: 'Agencia de carga para importación y exportación: flete marítimo, aéreo y terrestre, despacho aduanal y almacenaje, de Manzanillo al mundo.',
  chamada: ['Flete marítimo, aéreo y terrestre', 'para quien importa y exporta.'],
  promessa: ['Del puerto de origen a la puerta del cliente,', 'con ruta, plazo y papeles en regla.'],
  cta: 'Cotizar un flete',
  email: 'cotiza@saltmere.ejemplo',
  cidades: 'Manzanillo · CDMX · Nuevo Laredo',
  instagram: '#',
  linkedin: '#',
  whatsapp: '#',
  razao: 'Saltmere Agencia de Carga S.A. de C.V.',
  ano: '2026',
};

// /02 la agencia: la etiqueta al lado y el párrafo grande
export const SOBRE = {
  rotulo: 'La agencia',
  lema: ['Cotización en 24 horas,', 'rastreo hasta la puerta.'],
  texto: 'Saltmere es una agencia de carga que mueve importaciones y exportaciones por mar, aire y carretera. Reservamos el espacio en el barco, el avión o el tráiler, nos encargamos de los papeles y la aduana, y seguimos cada contenedor hasta su destino, para que tu carga llegue a tiempo, completa y sin sorpresas.',
};

// la pantalla de las rutas: el puente de mando de un barco al atardecer (la foto del cockpit) y, en la pantalla de la
// tableta de la foto, la película de la operación (la foto de la proa) con la lista de destinos corriendo encima. Por foto
// del cockpit:
//   cantos  las cuatro esquinas del vidrio de la pantalla en la foto, en px (sup. izq., sup. der., inf. der., inf. izq.),
//           medidas por arquivos/fonte/cockpit/cantos.mjs; tamanho = ancho y alto de la foto en px
//   ativa   la parte encendida del vidrio [izq, arriba, der, abajo], en fracción del vidrio (el resto es el borde negro)
//   aspecto ancho / alto de la parte encendida (4:3 en el monitor y en la tableta)
//   foco    el punto de la foto (fracción) que queda en el centro en el celular y hacia donde entra la cámara
//   led     dónde está la lucecita del monitor en la foto, en px (ámbar apagado, azul claro encendido); opcional
//   luzMesa cuánto ilumina la luz de la pantalla la mesa debajo de ella (0 si nada de la foto está delante de la pantalla)
//   vidro   el reflejo del vidrio de la foto, igual encendida y apagada (por debajo de 1 quita un poco de un reflejo fuerte)
//   zoomCelular la cámara en el celular, del inicio al fin de la escena fija (por debajo de 1 el marco no toca los bordes)
// Para cambiar la foto: la guía del proyecto ("El cockpit") y arquivos/receitas/LEIA.md.
const COCKPITS = {
  monitor: {
    foto: './img/cockpit/monitor.webp', fotoPequena: './img/cockpit/monitor-1600.webp', tamanho: [2752, 1536],
    cantos: [[1123.2, 634.4], [1649.4, 634.8], [1651.2, 1019.7], [1112.3, 1019.5]],
    ativa: [0.012, 0.016, 0.988, 0.984], aspecto: 4 / 3, foco: [0.504, 0.54], led: [1639, 1055.5],
    luzMesa: 0.15, vidro: 0.85, zoomCelular: [0.92, 0.96],
    alt: 'El puente de mando de un portacontenedores al atardecer, con la proa cargada y el mar por la ventana y, en la consola, el monitor mostrando el barco en el mar',
  },
  tablet: {
    foto: './img/cockpit/tablet.webp', fotoPequena: './img/cockpit/tablet-1600.webp', tamanho: [2752, 1536],
    cantos: [[1156.1, 477.9], [1710.4, 484.6], [1758.1, 905.1], [1210.9, 979.5]],
    ativa: [0.072, 0.033, 0.928, 0.967], aspecto: 4 / 3, foco: [0.53, 0.475],
    luzMesa: 0, vidro: 1, zoomCelular: [0.86, 0.9],
    alt: 'El puente de mando de un portacontenedores al atardecer, con una tableta sujeta a un brazo en la consola mostrando el barco en el mar',
  },
};

export const TELA = {
  rotulo: ['Rutas activas', '22 destinos · 64 países'],
  botao: 'Ver la operación',
  cockpit: COCKPITS.tablet,      // la foto de la página (la del monitor queda guardada: ?cockpit=monitor en la dirección)
  cockpits: COCKPITS,
  destinos: [
    'Róterdam', 'Hamburgo', 'Amberes', 'Valencia', 'Shanghái', 'Ningbo', 'Busan', 'Singapur', 'Jebel Ali',
    'Miami', 'Houston', 'Nueva York', 'Cartagena', 'Callao', 'Buenos Aires', 'Montevideo', 'Asunción',
    'Santiago', 'Lagos', 'Durban', 'Yokohama', 'Tánger',
  ],
};

// /03 el método: dos párrafos y la tabla de números
export const FOCO = {
  rotulo: 'El método',
  textos: [
    'Cada embarque tiene un analista de principio a fin. Cierra el booking, revisa la factura y el packing list antes de que salga la carga, tramita el pedimento de exportación o de importación y avisa de inmediato cuando el barco cambia de ventana.',
    'En destino, negociamos los días libres del contenedor, agendamos el retiro en la terminal y entregamos con el seguro ya contratado. El cliente sigue todo por el rastreo, sin tener que llamar a nadie.',
  ],
  numerosRotulo: 'En números',
  numeros: [
    ['TEUs movidos en 2025', '21,400'],
    ['Toneladas por aire en 2025', '3,150'],
    ['Países con agente aliado', '64'],
    ['Embarques sin daños', '99.6%'],
  ],
};

// /04 operaciones: un caso por pantalla, la foto de fondo completa y el destino en letras gigantes. foto =
// public/img/cases/<id>.webp; foco = dónde está el sujeto de la foto (object-position), usado en el celular, que recorta
// la foto en vertical.
export const CASES = [
  {
    id: 'roterda', nome: 'Róterdam', foco: '58% 50%',
    alt: 'Portacontenedores visto desde arriba cruzando el Atlántico, con la estela blanca detrás',
    dados: [['Modalidad', 'Marítimo · FCL 40’'], ['Ruta', 'Veracruz → Róterdam'], ['Tránsito', '21 días'], ['Carga', 'Café verde en sacos']],
  },
  {
    id: 'miami', nome: 'Miami', foco: '55% 50%',
    alt: 'Avión carguero en la plataforma de noche, con la puerta de la nariz abierta y tarimas subiendo',
    dados: [['Modalidad', 'Aéreo · perecederos'], ['Ruta', 'Bogotá → Miami'], ['Tránsito', '30 horas'], ['Carga', 'Flores de corte y fruta']],
  },
  {
    id: 'santiago', nome: 'Santiago', foco: '50% 50%',
    alt: 'Camiones subiendo las curvas de una carretera en los Andes al amanecer',
    dados: [['Modalidad', 'Terrestre · transfronterizo'], ['Ruta', 'Mendoza → Santiago'], ['Tránsito', '2 días'], ['Carga', 'Camiones mineros']],
  },
  {
    id: 'xangai', nome: 'Shanghái', foco: '60% 50%',
    alt: 'Puerto de contenedores de noche, con las grúas encendidas sobre un barco bajo la lluvia',
    dados: [['Modalidad', 'Marítimo · reefer'], ['Ruta', 'Manzanillo → Shanghái'], ['Tránsito', '26 días'], ['Carga', 'Carne de res congelada']],
  },
  {
    id: 'pecem', nome: 'Altamira', foco: '50% 50%',
    alt: 'Aspa gigante de aerogenerador izada desde la cubierta de un barco en el muelle al atardecer',
    dados: [['Modalidad', 'Marítimo · carga de proyecto'], ['Ruta', 'Esbjerg → Altamira'], ['Tránsito', '23 días'], ['Carga', 'Aspas eólicas de 74 m']],
  },
];
export const CASES_ROTULO = 'Operaciones';
export const CASES_LINK = 'Cotizar esta ruta';

// /05 servicios: las palabras gigantes que giran como en un tambor
export const SERVICOS = {
  rotulo: 'Servicios',
  itens: ['Marítimo', 'Aéreo', 'Terrestre', 'Aduana', 'Almacenaje'],
};

// /06 equipo: el párrafo sobre la foto y cada socio, con la franja de la foto donde está (x de 0 a 1)
export const EQUIPE = {
  rotulo: 'El equipo',
  texto: 'Marina pasó doce años en los muelles de Manzanillo, Tomás viene de la carga aérea de la Ciudad de México y Delia conoce cada aduana de la frontera norte. En 2011 los tres juntaron lo que sabían en una sola agencia.',
  pessoas: [
    { nome: 'Marina Acevedo', cargo: 'Socia · marítimo', foco: 'FCL, LCL y carga de proyecto', email: 'marina@saltmere.ejemplo', x: [0, 0.36] },
    { nome: 'Tomás Reyes', cargo: 'Socio · aéreo', foco: 'Perecederos, farma y urgentes', email: 'tomas@saltmere.ejemplo', x: [0.36, 0.66] },
    { nome: 'Delia Navarro', cargo: 'Socia · terrestre', foco: 'Transfronterizo y carga dedicada', email: 'delia@saltmere.ejemplo', x: [0.66, 1] },
  ],
};

// /07 contacto
export const CONTATO = {
  rotulo: 'Contacto',
  pergunta: ['Mándanos origen, destino y qué lleva la carga.', 'Cotizamos en menos de 24 horas.'],
};

// el pie de página: enlaces de la página y redes
export const RODAPE = {
  pagina: [['Inicio', '#inicio'], ['La agencia', '#agencia'], ['Operaciones', '#operacoes'], ['Servicios', '#servicos'], ['Equipo', '#equipe'], ['Contacto', '#contato']],
  redes: [['Instagram', MARCA.instagram], ['LinkedIn', MARCA.linkedin], ['WhatsApp', MARCA.whatsapp]],
  voltar: 'Volver arriba',
};
