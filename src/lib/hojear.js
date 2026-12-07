// Hojear el estante al desplazarlo: quieto son lomos rectos; al deslizarlo, los discos se separan, giran sobre un
// canto y muestran la tapa (como al hojear una batea), y el estante se curva. Todo depende de la apertura (0 a 1),
// que sale de la velocidad del scroll.

export const VELOCIDAD_PLENA = 1.6 // px/ms: con esto o más, el estante se abre del todo
export const ANGULO_MAXIMO = 85 // grados: el del centro queda casi de frente
export const ANGULO_BORDE = 0.75 // en los bordes giran un poco menos: casi todo lo visible muestra la tapa y el lomo queda finito
export const SEPARACION = 2.2 // con todo abierto, cada disco se aleja del centro 2,2 veces su distancia
export const CURVA = 0.7 // con todo abierto, profundidad de los bordes, en medias pantallas
const SUBIDA = 80 // ms: abrir es rápido…
const BAJADA = 160 // …y cerrar, un poco más lento, para que al frenar se vea volver
export const CERRADO = 0.004 // por debajo de esto, el estante vuelve a ser plano

export const aperturaDeVelocidad = (velocidad) => Math.min(1, Math.abs(velocidad) / VELOCIDAD_PLENA)

// Acerca la apertura al objetivo según el tiempo transcurrido (dt, en ms), sin depender de los cuadros por segundo.
export function suavizar(actual, objetivo, dt) {
  const tau = objetivo > actual ? SUBIDA : BAJADA
  return objetivo + (actual - objetivo) * Math.exp(-dt / tau)
}

// Transformación de un disco. d: distancia de su centro al centro de la pantalla (px); mitad: media pantalla (px).
//   angulo: cuánto gira (0, de lomo; 90, la tapa de frente): el del centro casi de frente, los de los bordes menos.
//   lado: de qué canto sale la tapa; siempre hacia el centro, así todas las tapas miran al medio.
//   x, z: separación del centro y profundidad (la curva), en px.
export function transformarPieza(d, mitad, apertura) {
  const u = mitad > 0 ? d / mitad : 0
  const lejos = Math.min(1, Math.abs(u))
  return {
    angulo: apertura * ANGULO_MAXIMO * (1 - (1 - ANGULO_BORDE) * lejos),
    lado: d < 0 ? 'derecha' : 'izquierda',
    x: d * SEPARACION * apertura,
    z: -CURVA * mitad * u * u * apertura,
  }
}

// El primer índice de `bordes` (ordenados de menor a mayor) que es >= x.
export function primeroDesde(bordes, x) {
  let [lo, hi] = [0, bordes.length]
  while (lo < hi) {
    const m = (lo + hi) >> 1
    if (bordes[m] < x) lo = m + 1
    else hi = m
  }
  return lo
}
