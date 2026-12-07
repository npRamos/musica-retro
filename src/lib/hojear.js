// Hojear el estante al desplazarlo: quieto son lomos rectos; al deslizarlo, los discos se separan, giran sobre un
// canto y muestran la tapa (como al hojear una batea), y el estante se curva. Todo depende de la apertura (0 a 1),
// que sale de la velocidad del scroll.

export const VELOCIDAD_PLENA = 1.6 // px/ms: con esto o más, el estante se abre del todo
export const ANGULO_MAXIMO = 85 // grados: el del centro queda casi de frente
export const ANGULO_BORDE = 0.75 // en los bordes giran un poco menos: casi todo lo visible muestra la tapa y el lomo queda finito
export const ASOMA = 0.8 // con todo abierto, de cada tapa se ve el 80 %: la siguiente apenas la tapa
export const SEPARACION_MINIMA = 2.2 // con todo abierto, cada disco se aleja del centro al menos 2,2 veces su distancia
export const CURVA = 0.7 // con todo abierto, profundidad de los bordes, en medias pantallas
const SUBIDA = 80 // ms: abrir es rápido…
const BAJADA = 160 // …y cerrar, un poco más lento, para que al frenar se vea volver
export const CERRADO = 0.004 // por debajo de esto, el estante vuelve a ser plano

export const aperturaDeVelocidad = (velocidad) => Math.min(1, Math.abs(velocidad) / VELOCIDAD_PLENA)

// Acerca la apertura al objetivo según el tiempo transcurrido (dt, en ms), sin depender de los cuadros por segundo.
// El tiempo de un cuadro puede ser anterior al del evento de scroll que lo pidió: un dt negativo no cuenta.
export function suavizar(actual, objetivo, dt) {
  const tau = objetivo > actual ? SUBIDA : BAJADA
  const a = objetivo + (actual - objetivo) * Math.exp(-Math.max(0, dt) / tau)
  return Math.min(1, Math.max(0, a))
}

// Cuánto se aleja cada disco del centro (en proporción a su distancia) para que, con todo abierto, entre dos vecinos
// se vea ASOMA de tapa. Depende del tamaño de las tapas: con un estante alto, las tapas son grandes y se separan más.
// alto: el de las tapas (el del estante); paso: la distancia entre dos lomos quietos.
// Con pocos discos (cantidad) sobra lugar en la pantalla (ancho): se separan más, hasta una tapa entera, si entran todos.
export function separacionPara(alto, paso, { cantidad = 0, ancho = 0 } = {}) {
  if (!(paso > 0)) return SEPARACION_MINIMA
  const base = Math.max(SEPARACION_MINIMA, (ASOMA * alto) / paso - 1)
  if (cantidad < 2 || !ancho) return base
  const entera = alto / paso - 1
  const lugar = (ancho - alto) / ((cantidad - 1) * paso) - 1
  return Math.max(base, Math.min(entera, lugar))
}

// Transformación de un disco. d: distancia de su centro al centro de la pantalla (px); mitad: media pantalla (px).
//   angulo: cuánto gira (0, de lomo; 90, la tapa de frente): el del centro casi de frente, los de los bordes menos.
//   lado: de qué canto sale la tapa; siempre hacia el centro, así todas las tapas miran al medio.
//   x, z: separación del centro y profundidad (la curva), en px.
// El ángulo y la curva dependen de dónde se ve el disco ya separado, no de dónde estaba.
// Se separan primero y giran después: la separación crece con la raíz de la apertura y el giro, lineal. Si crecieran
// juntos, al empezar a deslizar (o deslizando despacio) las tapas girarían antes de tener lugar y quedarían encimadas.
export function transformarPieza(d, mitad, apertura, separacion = SEPARACION_MINIMA) {
  const x = d * separacion * Math.sqrt(apertura)
  const u = mitad > 0 ? (d + x) / mitad : 0
  const lejos = Math.min(1, Math.abs(u))
  return {
    angulo: apertura * ANGULO_MAXIMO * (1 - (1 - ANGULO_BORDE) * lejos),
    lado: d < 0 ? 'derecha' : 'izquierda',
    x,
    z: -CURVA * mitad * lejos * lejos * apertura,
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
