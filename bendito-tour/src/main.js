// Saltmere: el mar con la palabra que se hace espuma → la agencia sobre el mar que se oscurece → el cockpit con las rutas
// → el método → las operaciones en capítulos → los servicios → el equipo → contacto y pie de página con el mar de noche.
import { iniciaRolagem } from './motion/rolagem.js';
import { iniciaHero } from './motion/hero.js';
import { iniciaCapitulos } from './motion/capitulos.js';
import { iniciaRevela } from './motion/revela.js';
import { iniciaTela } from './motion/tela.js';
import { iniciaCases } from './motion/cases.js';
import { iniciaServicos } from './motion/servicos.js';
import { iniciaEquipe } from './motion/equipe.js';
import { iniciaRodape } from './motion/rodape.js';
import { iniciaFilme } from './motion/filme.js';

window.__vivo = true;
window.scrollTo(0, 0);

// el modo del grano de las letras (filtro SVG o máscara en WebKit) se elige en el script del <head>

iniciaRolagem();
iniciaHero();
iniciaCapitulos();
iniciaRevela();
const filme = iniciaFilme();
iniciaTela({ abreFilme: filme.abre });
iniciaCases();
iniciaServicos();
iniciaEquipe();
iniciaRodape();
