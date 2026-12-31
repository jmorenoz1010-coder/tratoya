import { portada } from './portada.js';
import { consulta } from './consulta.js';

const ficha = consulta();
portada({ alLlegar: ficha.entra });
