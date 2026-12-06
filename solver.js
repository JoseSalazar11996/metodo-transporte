/*
 * Solucionador del Método de Transporte
 * Métodos iniciales: Esquina Noroeste, Costo Mínimo, Vogel (VAM)
 * Optimización: Método MODI (u-v)
 * Licencia MIT — José Luis Salazar Correa
 */
(function (global) {
  "use strict";

  function clone(m) { return m.map(r => r.slice()); }
  function sum(a) { return a.reduce((x, y) => x + y, 0); }

  // Balancea el problema agregando origen o destino ficticio con costo 0
  function balancear(costos, oferta, demanda) {
    const c = clone(costos), o = oferta.slice(), d = demanda.slice();
    const so = sum(o), sd = sum(d);
    let ficticio = null;
    if (so > sd) {
      c.forEach(r => r.push(0)); d.push(so - sd); ficticio = "destino";
    } else if (sd > so) {
      c.push(new Array(d.length).fill(0)); o.push(sd - so); ficticio = "origen";
    }
    return { costos: c, oferta: o, demanda: d, ficticio };
  }

  function matriz(m, n, v) { return Array.from({ length: m }, () => new Array(n).fill(v)); }

  function esquinaNoroeste(c, oferta, demanda) {
    const m = oferta.length, n = demanda.length, x = matriz(m, n, 0);
    const o = oferta.slice(), d = demanda.slice();
    let i = 0, j = 0;
    while (i < m && j < n) {
      const q = Math.min(o[i], d[j]);
      x[i][j] = q; o[i] -= q; d[j] -= q;
      if (o[i] === 0 && i < m - 1) i++; else j++;
    }
    return x;
  }

  function costoMinimo(c, oferta, demanda) {
    const m = oferta.length, n = demanda.length, x = matriz(m, n, 0);
    const o = oferta.slice(), d = demanda.slice();
    const filaOk = new Array(m).fill(true), colOk = new Array(n).fill(true);
    while (filaOk.some(Boolean) && colOk.some(Boolean)) {
      let bi = -1, bj = -1;
      for (let i = 0; i < m; i++) if (filaOk[i]) for (let j = 0; j < n; j++) if (colOk[j])
        if (bi < 0 || c[i][j] < c[bi][bj]) { bi = i; bj = j; }
      const q = Math.min(o[bi], d[bj]);
      x[bi][bj] = q; o[bi] -= q; d[bj] -= q;
      if (o[bi] === 0 && filaOk.filter(Boolean).length > 1) filaOk[bi] = false;
      else if (d[bj] === 0) colOk[bj] = false;
      else filaOk[bi] = false;
    }
    return x;
  }

  function vogel(c, oferta, demanda) {
    const m = oferta.length, n = demanda.length, x = matriz(m, n, 0);
    const o = oferta.slice(), d = demanda.slice();
    const filaOk = new Array(m).fill(true), colOk = new Array(n).fill(true);
    const pen = arr => {
      const s = arr.slice().sort((a, b) => a - b);
      return s.length > 1 ? s[1] - s[0] : s[0];
    };
    while (filaOk.some(Boolean) && colOk.some(Boolean)) {
      let mejor = null;
      for (let i = 0; i < m; i++) if (filaOk[i]) {
        const p = pen(c[i].filter((_, j) => colOk[j]));
        if (!mejor || p > mejor.p) mejor = { p, tipo: "f", k: i };
      }
      for (let j = 0; j < n; j++) if (colOk[j]) {
        const p = pen(c.filter((_, i) => filaOk[i]).map(r => r[j]));
        if (!mejor || p > mejor.p) mejor = { p, tipo: "c", k: j };
      }
      let bi, bj;
      if (mejor.tipo === "f") {
        bi = mejor.k; bj = -1;
        for (let j = 0; j < n; j++) if (colOk[j] && (bj < 0 || c[bi][j] < c[bi][bj])) bj = j;
      } else {
        bj = mejor.k; bi = -1;
        for (let i = 0; i < m; i++) if (filaOk[i] && (bi < 0 || c[i][bj] < c[bi][bj])) bi = i;
      }
      const q = Math.min(o[bi], d[bj]);
      x[bi][bj] = q; o[bi] -= q; d[bj] -= q;
      if (o[bi] === 0 && filaOk.filter(Boolean).length > 1) filaOk[bi] = false;
      else if (d[bj] === 0) colOk[bj] = false;
      else filaOk[bi] = false;
    }
    return x;
  }

  // Construye la base (m+n-1 celdas), resolviendo degeneración con asignaciones de 0
  function construirBase(c, x) {
    const m = x.length, n = x[0].length;
    const padre = Array.from({ length: m + n }, (_, k) => k);
    const raiz = k => (padre[k] === k ? k : (padre[k] = raiz(padre[k])));
    const unir = (a, b) => { a = raiz(a); b = raiz(b); if (a === b) return false; padre[a] = b; return true; };
    const base = matriz(m, n, false);
    let cuenta = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++)
      if (x[i][j] > 0 && unir(i, m + j)) { base[i][j] = true; cuenta++; }
    const libres = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (!base[i][j]) libres.push([i, j]);
    libres.sort((a, b) => c[a[0]][a[1]] - c[b[0]][b[1]]);
    for (const [i, j] of libres) {
      if (cuenta >= m + n - 1) break;
      if (unir(i, m + j)) { base[i][j] = true; cuenta++; }
    }
    return base;
  }

  function costoTotal(c, x) {
    let t = 0;
    for (let i = 0; i < x.length; i++) for (let j = 0; j < x[0].length; j++) t += c[i][j] * x[i][j];
    return t;
  }

  function calcularUV(c, base) {
    const m = base.length, n = base[0].length;
    const u = new Array(m).fill(null), v = new Array(n).fill(null);
    u[0] = 0;
    let cambio = true;
    while (cambio) {
      cambio = false;
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (base[i][j]) {
        if (u[i] !== null && v[j] === null) { v[j] = c[i][j] - u[i]; cambio = true; }
        else if (v[j] !== null && u[i] === null) { u[i] = c[i][j] - v[j]; cambio = true; }
      }
    }
    return { u, v };
  }

  // Encuentra el ciclo (circuito cerrado) que parte de la celda entrante
  function encontrarCiclo(base, ei, ej) {
    const m = base.length, n = base[0].length;
    let celdas = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (base[i][j]) celdas.push([i, j]);
    celdas.push([ei, ej]);
    let quitado = true;
    while (quitado) {
      quitado = false;
      celdas = celdas.filter(([i, j]) => {
        const enFila = celdas.filter(k => k[0] === i).length;
        const enCol = celdas.filter(k => k[1] === j).length;
        if (enFila < 2 || enCol < 2) { quitado = true; return false; }
        return true;
      });
    }
    const ciclo = [[ei, ej]];
    let porFila = true;
    while (true) {
      const [ci, cj] = ciclo[ciclo.length - 1];
      const sig = celdas.find(([i, j]) =>
        (porFila ? i === ci && j !== cj : j === cj && i !== ci) &&
        !ciclo.some(k => k[0] === i && k[1] === j));
      if (!sig) break;
      ciclo.push(sig);
      porFila = !porFila;
    }
    return ciclo;
  }

  function resolver(costos, oferta, demanda, metodo) {
    const P = balancear(costos, oferta, demanda);
    const c = P.costos;
    const inicial = { noroeste: esquinaNoroeste, minimo: costoMinimo, vogel: vogel }[metodo || "vogel"];
    let x = inicial(c, P.oferta, P.demanda);
    let base = construirBase(c, x);
    const pasos = [{ titulo: "Solución inicial", x: clone(x), base: clone(base), costo: costoTotal(c, x) }];

    for (let it = 1; it <= 100; it++) {
      const { u, v } = calcularUV(c, base);
      let ei = -1, ej = -1, peor = 0;
      const reducidos = matriz(c.length, c[0].length, null);
      for (let i = 0; i < c.length; i++) for (let j = 0; j < c[0].length; j++) if (!base[i][j]) {
        const r = c[i][j] - u[i] - v[j];
        reducidos[i][j] = r;
        if (r < peor - 1e-9) { peor = r; ei = i; ej = j; }
      }
      pasos[pasos.length - 1].u = u;
      pasos[pasos.length - 1].v = v;
      pasos[pasos.length - 1].reducidos = reducidos;
      if (ei < 0) { pasos[pasos.length - 1].optima = true; break; }
      pasos[pasos.length - 1].entra = [ei, ej];

      const ciclo = encontrarCiclo(base, ei, ej);
      let theta = Infinity, sale = null;
      for (let k = 1; k < ciclo.length; k += 2) {
        const [i, j] = ciclo[k];
        if (x[i][j] < theta) { theta = x[i][j]; sale = [i, j]; }
      }
      ciclo.forEach(([i, j], k) => { x[i][j] += k % 2 === 0 ? theta : -theta; });
      base[ei][ej] = true;
      base[sale[0]][sale[1]] = false;
      pasos[pasos.length - 1].ciclo = ciclo;
      pasos[pasos.length - 1].sale = sale;
      pasos[pasos.length - 1].theta = theta;
      pasos.push({ titulo: "Iteración " + it, x: clone(x), base: clone(base), costo: costoTotal(c, x) });
    }
    return { ...P, x, costo: costoTotal(c, x), pasos };
  }

  const API = { resolver, balancear, esquinaNoroeste, costoMinimo, vogel, costoTotal };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else global.Transporte = API;
})(this);
