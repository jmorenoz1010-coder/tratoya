// Bendito Tour: el mar con el nombre hecho espuma → la empresa → El Villa (la vuelta de dron y el recorrido) → el estudio
// → a bordo → las paradas → los servicios → la flota → la reserva y el pie de página con el mar de noche.
import { iniciaRolagem } from './motion/rolagem.js';
import { iniciaHero } from './motion/hero.js';
import { iniciaCapitulos } from './motion/capitulos.js';
import { iniciaRevela } from './motion/revela.js';
import { iniciaTela } from './motion/tela.js';
import { iniciaCases } from './motion/cases.js';
import { iniciaServicos } from './motion/servicos.js';
import { iniciaVilla } from './motion/villa.js';
import { iniciaFrota } from './motion/frota.js';
import { iniciaReserva } from './motion/reserva.js';
import { iniciaRodape } from './motion/rodape.js';
import { iniciaFilme } from './motion/filme.js';

window.__vivo = true;
window.scrollTo(0, 0);

// el modo del grano de las letras (filtro SVG o máscara en WebKit) se elige en el script del <head>

iniciaRolagem();
iniciaHero();
iniciaCapitulos();
iniciaRevela();
iniciaVilla();
const filme = iniciaFilme();
iniciaTela({ abreFilme: filme.abre });
iniciaCases();
iniciaServicos();
iniciaFrota();
iniciaReserva();
iniciaRodape();
