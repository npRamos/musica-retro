// Qué tramo marca la guía del estante: el que está en el medio de la pantalla, que es donde se mira (y desde donde se
// abre el estante al hojear). Al principio del estante, el punto se corre hacia el borde izquierdo, y al final, hacia
// el derecho: si no, el primer y el último tramo no se podrían resaltar.

// El punto de referencia, en px desde el principio del estante, para un scroll s.
// maximo: el scroll máximo; ancho: el de la pantalla; margen: el espacio antes del primer disco.
export function referenciaGuia(s, { maximo, ancho, margen = 0 }) {
  const mitad = ancho / 2
  const recorrido = Math.max(1, mitad - margen)
  const desdeInicio = Math.min(1, s / mitad)
  const hastaFin = Math.min(1, Math.max(0, maximo - s) / mitad)
  // Si el estante es corto, manda el extremo más cercano.
  if (desdeInicio < 1 && (hastaFin >= 1 || s <= maximo - s)) return s + margen + recorrido * desdeInicio
  if (hastaFin < 1) return s + ancho - margen - recorrido * hastaFin
  return s + mitad
}

// El scroll que lleva x (el principio de un tramo) al punto de referencia: la referencia crece con el scroll, así que
// alcanza con una búsqueda binaria. Un poco a la derecha de x, para que el tramo quede resaltado.
export function scrollParaReferencia(x, medidas) {
  let [lo, hi] = [0, Math.max(0, medidas.maximo)]
  const objetivo = x + 1
  if (referenciaGuia(hi, medidas) <= objetivo) return hi
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2
    if (referenciaGuia(m, medidas) < objetivo) lo = m
    else hi = m
  }
  return Math.ceil(hi)
}
