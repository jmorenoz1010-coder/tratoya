// Homografía: el cálculo que lleva un rectángulo a cuatro esquinas cualesquiera (la pantalla de la foto, vista en
// perspectiva). WebGL usa la inversa para saber, de cada punto de la foto, dónde cae en la pantalla; CSS usa la directa
// en un matrix3d para poner un elemento justo sobre la pantalla de la foto (el área de clic y la versión sin WebGL).

/** Matriz 3x3 (por filas) que lleva (0,0),(1,0),(1,1),(0,1) — o el rectángulo [w,h] — a las cuatro esquinas dadas. */
export function homografia(cantos, w = 1, h = 1) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]];
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [u, v] = src[i];
    const [x, y] = cantos[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
  }
  // eliminación de Gauss con pivoteo parcial (8 x 8)
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const m = b.map((v, i) => v / A[i][i]);
  return [[m[0], m[1], m[2]], [m[3], m[4], m[5]], [m[6], m[7], 1]];
}

export function inversa(m) {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

export function aplica(m, x, y) {
  const w = m[2][0] * x + m[2][1] * y + m[2][2];
  return [(m[0][0] * x + m[0][1] * y + m[0][2]) / w, (m[1][0] * x + m[1][1] * y + m[1][2]) / w];
}

/** La matriz en columnas, como la espera uniformMatrix3fv. */
export const colunas = (m) => new Float32Array([m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]);

/** transform: matrix3d(...) que lleva un elemento de w x h px (origen 0 0) a las cuatro esquinas (px del padre). */
export function matrix3d(cantos, w, h) {
  const m = homografia(cantos, w, h);
  const n = (v) => +v.toPrecision(9);
  return `matrix3d(${[m[0][0], m[1][0], 0, m[2][0], m[0][1], m[1][1], 0, m[2][1], 0, 0, 1, 0, m[0][2], m[1][2], 0, m[2][2]].map(n).join(',')})`;
}
