// El respaldo de las piezas vivas del mar: el buque portacontenedores y el avión carguero vistos desde arriba,
// dibujados en canvas. El mar usa las fotos recortadas (public/img/navio.webp y aviao.webp, de
// arquivos/fonte/pecas/prepara-pecas.mjs); estos dibujos solo entran si una foto no carga. Proa y nariz apuntan a la
// derecha; el sol viene de arriba a la derecha, como en la foto del mar, así que las sombras caen hacia abajo y a la
// izquierda. Cada función devuelve un canvas con fondo transparente.

/** Sorteo con semilla (el barco sale siempre igual). */
function sorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const novo = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};

// los colores de los contenedores, gastados por la sal (el peso repite los más comunes)
const CORES = [
  '#8d3a2c', '#8d3a2c', '#9b4b36', '#6f2e29', '#2e5c63', '#2e5c63', '#3e6f72', '#2a3b55', '#2a3b55',
  '#727874', '#727874', '#a5a9a2', '#d2d0c5', '#d2d0c5', '#b3842f', '#c39a3e', '#4a5a3b', '#2d4c3b',
];

/** Granulado sobre lo que ya está dibujado (solo donde hay tinta), para que no parezca vector. */
function granula(ctx, w, h, forca, sorte) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const n = (sorte() - 0.5) * forca;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

const claro = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.max(0, Math.min(255, v * k))));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

/**
 * El barco: casco de ~6.8 × 1, superestructura y chimenea en la popa (a la izquierda), bahías de contenedores apilados
 * a distintas alturas (las pilas altas hacen sombra en las bajas), castillo de proa con el rompeolas. Devuelve
 * { canvas, casco }, donde casco es la caja del casco dentro del canvas, en fracción (x0, x1, medio ancho).
 */
export function desenhaNavio({ semente = 7 } = {}) {
  const W = 1400, H = 216;
  const [c, ctx] = novo(W, H);
  const sorte = sorteio(semente);
  const meio = H / 2;
  const popa = 22, proa = 1384, meia = 92;   // el casco
  const cheio = 1030;                         // hasta aquí el casco es recto; desde ahí la proa se afina

  const casco = new Path2D();
  casco.moveTo(popa + 26, meio - meia);
  casco.lineTo(cheio, meio - meia);
  casco.bezierCurveTo(1230, meio - meia, 1345, meio - 52, proa, meio);
  casco.bezierCurveTo(1345, meio + 52, 1230, meio + meia, cheio, meio + meia);
  casco.lineTo(popa + 26, meio + meia);
  casco.quadraticCurveTo(popa, meio + meia, popa, meio + meia - 30);
  casco.lineTo(popa, meio - meia + 30);
  casco.quadraticCurveTo(popa, meio - meia, popa + 26, meio - meia);

  // la cubierta
  ctx.fillStyle = '#2b3431';
  ctx.fill(casco);
  ctx.save();
  ctx.clip(casco);
  // planchas de la cubierta y un leve degradado del sol
  const sol = ctx.createLinearGradient(0, 0, W * 0.2, H);
  sol.addColorStop(0, 'rgba(255, 236, 205, 0.10)');
  sol.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
  ctx.fillStyle = sol;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 1;
  for (let x = popa; x < proa; x += 23) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

  // los contenedores: bahías de 40 pies (de 1 a 7 de alto), filas a lo ancho
  const baiaIni = 236, baiaFim = 1150, baia = 44, vaoBaia = 4, ponte = 7;
  const fileiras = 18, alt = 9.4;
  const topo = meio - (fileiras * alt) / 2;
  const pilhas = [];
  let x = baiaIni;
  let n = 0;
  while (x + baia <= baiaFim) {
    const vazia = sorte() < 0.06;
    const ponta = Math.min(1, (x - baiaIni) / 160, (baiaFim - x) / 200);
    for (let f = 0; f < fileiras; f++) {
      const borda = Math.min(f, fileiras - 1 - f);
      let h = Math.round(2 + 5 * ponta * (0.55 + 0.45 * Math.min(1, borda / 4)) + (sorte() - 0.5) * 2.4);
      if (vazia || sorte() < 0.035) h = 0;
      h = Math.max(0, Math.min(7, h));
      const vinte = sorte() < 0.22;   // dos de 20 pies en lugar de uno de 40
      pilhas.push({ x, y: topo + f * alt, w: baia, h, cor: CORES[Math.floor(sorte() * CORES.length)], cor2: CORES[Math.floor(sorte() * CORES.length)], vinte, luz: 0.86 + sorte() * 0.26 });
    }
    x += baia + vaoBaia;
    n++;
    if (n % 2 === 0) x += ponte;   // puente de trincaje cada dos bahías
  }
  // tapas de escotilla (aparecen donde no hay pila)
  ctx.fillStyle = '#39443f';
  ctx.fillRect(baiaIni - 4, topo - 2, baiaFim - baiaIni + 4, fileiras * alt + 4);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  for (let k = 0; k <= fileiras; k += 3) { ctx.beginPath(); ctx.moveTo(baiaIni - 4, topo + k * alt); ctx.lineTo(baiaFim, topo + k * alt); ctx.stroke(); }
  // puentes de trincaje (pasarelas claras entre las bahías)
  ctx.fillStyle = '#7d8580';
  for (let i = 0, xx = baiaIni; xx + baia <= baiaFim; i++) {
    xx += baia + vaoBaia;
    if ((i + 1) % 2 === 0) { ctx.fillRect(xx - vaoBaia, topo - 4, ponte - 1, fileiras * alt + 8); xx += ponte; }
  }
  // las pilas, de la más baja a la más alta: cada una hace sombra hacia abajo y a la izquierda
  pilhas.sort((a, b) => a.h - b.h);
  for (const p of pilhas) {
    if (!p.h) continue;
    const s = 1.5 + p.h * 1.9;
    ctx.fillStyle = 'rgba(4, 10, 10, 0.42)';
    ctx.fillRect(p.x - s * 0.62, p.y + s * 0.8, p.w, alt);
  }
  for (const p of pilhas) {
    if (!p.h) continue;
    const pinta = (x0, w, cor) => {
      ctx.fillStyle = claro(cor, p.luz * (0.9 + p.h * 0.025));
      ctx.fillRect(x0 + 0.5, p.y + 0.6, w - 1, alt - 1.2);
      // ondulado del techo y los bordes (el de arriba a la derecha toma sol)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.13)';
      for (let k = x0 + 2.5; k < x0 + w - 1; k += 3) ctx.fillRect(k, p.y + 1, 1, alt - 2);
      ctx.fillStyle = 'rgba(255, 240, 215, 0.22)';
      ctx.fillRect(x0 + 0.5, p.y + 0.6, w - 1, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(x0 + 0.5, p.y + alt - 1.6, w - 1, 1);
    };
    if (p.vinte) { pinta(p.x, p.w / 2, p.cor); pinta(p.x + p.w / 2, p.w / 2, p.cor2); } else pinta(p.x, p.w, p.cor);
  }

  // castillo de proa: rompeolas en V, guinches y bitas
  ctx.strokeStyle = '#a9aea6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1168, meio - meia + 6);
  ctx.quadraticCurveTo(1205, meio, 1168, meio + meia - 6);
  ctx.stroke();
  ctx.fillStyle = '#3d4a43';
  ctx.fillRect(1214, meio - 40, 120, 80);
  ctx.fillStyle = '#5f6a64';
  for (const [gx, gy, r] of [[1245, meio - 22, 9], [1245, meio + 22, 9], [1292, meio - 15, 7], [1292, meio + 15, 7], [1330, meio, 5]]) {
    ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c9c2a6';
  ctx.fillRect(1352, meio - 2, 18, 4);

  // popa: cubierta de amarre, la chimenea y la superestructura (alta: sombra larga)
  ctx.fillStyle = '#4b5550';
  for (const [gx, gy] of [[52, meio - 50], [52, meio + 50], [80, meio - 62], [80, meio + 62]]) { ctx.beginPath(); ctx.arc(gx, gy, 7, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(3, 9, 9, 0.5)';
  ctx.fillRect(118 - 26, meio - 66 + 34, 92, 132);
  ctx.fillStyle = '#d7d6ce';
  ctx.fillRect(118, meio - 66, 92, 132);
  ctx.fillStyle = '#c3c3bb';
  ctx.fillRect(126, meio - 56, 54, 112);
  ctx.fillStyle = '#9a9c96';
  ctx.fillRect(138, meio - 20, 26, 40);
  // alerones del puente de banda a banda
  ctx.fillStyle = 'rgba(3, 9, 9, 0.45)';
  ctx.fillRect(204 - 22, meio - meia + 30, 9, meia * 2);
  ctx.fillStyle = '#e4e2da';
  ctx.fillRect(204, meio - meia + 2, 9, meia * 2 - 4);
  // botes salvavidas naranjas en las dos bandas
  ctx.fillStyle = '#c8602a';
  ctx.fillRect(150, meio - meia + 10, 30, 10);
  ctx.fillRect(150, meio + meia - 20, 30, 10);
  // la chimenea
  ctx.fillStyle = 'rgba(3, 9, 9, 0.5)';
  ctx.fillRect(84 - 30, meio - 20 + 40, 30, 40);
  ctx.fillStyle = '#30343a';
  ctx.fillRect(84, meio - 20, 30, 40);
  ctx.fillStyle = '#9b3b2c';
  ctx.fillRect(84, meio - 20, 30, 7);
  ctx.fillStyle = '#16181b';
  ctx.fillRect(92, meio - 9, 14, 18);
  ctx.restore();

  // el borde del casco (amurada) por encima de todo: la banda del sol clara, la otra en sombra
  const amurada = ctx.createLinearGradient(0, meio - meia, 0, meio + meia);
  amurada.addColorStop(0, '#a3a8a1');
  amurada.addColorStop(0.5, '#6f756f');
  amurada.addColorStop(1, '#3d4340');
  ctx.lineWidth = 3;
  ctx.strokeStyle = amurada;
  ctx.stroke(casco);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 238, 210, 0.35)';
  ctx.save();
  ctx.translate(0.8, -0.8);
  ctx.stroke(casco);
  ctx.restore();

  granula(ctx, W, H, 26, sorte);
  return { canvas: c, casco: { x0: popa / W, x1: proa / W, meia: meia / H } };
}

/**
 * El avión: cuatrimotor carguero todo blanco, sin pintura, de ala en flecha. Devuelve el canvas (nariz a la derecha).
 */
export function desenhaAviao({ semente = 3 } = {}) {
  const W = 760, H = 700;
  const [c, ctx] = novo(W, H);
  const sorte = sorteio(semente);
  const m = H / 2;
  const asa = (s) => {
    // s = 1 para el ala de arriba, -1 para la de abajo
    const p = new Path2D();
    p.moveTo(500, m - s * 28);
    p.lineTo(298, m - s * 334);
    p.lineTo(262, m - s * 330);
    p.lineTo(352, m - s * 128);
    p.lineTo(384, m - s * 28);
    p.closePath();
    return p;
  };
  const estab = (s) => {
    const p = new Path2D();
    p.moveTo(132, m - s * 18);
    p.lineTo(44, m - s * 128);
    p.lineTo(16, m - s * 124);
    p.lineTo(48, m - s * 18);
    p.closePath();
    return p;
  };
  const motor = (x, y) => {
    ctx.fillStyle = '#a7aba9';
    ctx.beginPath();
    ctx.roundRect(x, y - 13, 74, 26, 12);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(x + 66, y - 11, 6, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(x + 6, y - 10, 56, 4);
  };

  ctx.fillStyle = '#e7e7e2';
  for (const s of [1, -1]) {
    ctx.fill(asa(s));
    ctx.fill(estab(s));
  }
  // flaps y alerones: líneas finas cerca del borde de salida, y la sombra suave del ala en el lado de abajo
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 1.2;
  for (const s of [1, -1]) {
    ctx.beginPath();
    ctx.moveTo(392, m - s * 40);
    ctx.lineTo(362, m - s * 128);
    ctx.lineTo(279, m - s * 312);
    ctx.stroke();
    ctx.save();
    ctx.clip(asa(s));
    const g = ctx.createLinearGradient(0, m - s * 30, 0, m - s * 330);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.10)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // motores (delante del borde de ataque)
  for (const s of [1, -1]) {
    motor(422, m - s * 122);
    motor(352, m - s * 218);
  }
  // fuselaje: cilindro con la luz arriba del lado del sol
  const corpo = new Path2D();
  corpo.moveTo(40, m - 10);
  corpo.bezierCurveTo(120, m - 30, 200, m - 33, 300, m - 33);
  corpo.lineTo(640, m - 33);
  corpo.bezierCurveTo(700, m - 33, 742, m - 16, 748, m);
  corpo.bezierCurveTo(742, m + 16, 700, m + 33, 640, m + 33);
  corpo.lineTo(300, m + 33);
  corpo.bezierCurveTo(200, m + 33, 120, m + 30, 40, m + 10);
  corpo.closePath();
  const cil = ctx.createLinearGradient(0, m - 33, 0, m + 33);
  cil.addColorStop(0, '#d9d9d3');
  cil.addColorStop(0.3, '#f6f6f1');
  cil.addColorStop(0.62, '#e9e9e4');
  cil.addColorStop(1, '#a9aba7');
  ctx.fillStyle = cil;
  ctx.fill(corpo);
  // la deriva (vista desde arriba es solo una lámina en el medio de la cola) y la joroba de la cubierta superior
  ctx.fillStyle = '#c9cac5';
  ctx.beginPath();
  ctx.roundRect(36, m - 4, 118, 8, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.roundRect(560, m - 22, 140, 16, 8);
  ctx.fill();
  // ventanas de la cabina y la unión del ala
  ctx.fillStyle = '#3b4246';
  ctx.beginPath();
  ctx.moveTo(712, m - 12);
  ctx.lineTo(728, m - 6);
  ctx.lineTo(728, m + 6);
  ctx.lineTo(712, m + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(440, m, 70, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  granula(ctx, W, H, 14, sorte);
  return { canvas: c };
}
