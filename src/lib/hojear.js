// Hojear el estante: quieto son lomos rectos. Al tocarlo, los discos se separan alrededor del dedo, sin girar. Al
// deslizarlo, se separan más, giran sobre un canto y muestran la tapa (como al hojear una batea), y el estante se curva.
// Depende de dos valores de 0 a 1: el toque (si hay un dedo apoyado) y la apertura (la velocidad del scroll).

export const VELOCIDAD_PLENA = 2.2 // px/ms: con esto o más, el estante se abre del todo; un scroll común lo abre a medias
export const ANGULO_MAXIMO = 85 // grados: el del centro queda casi de frente
export const ANGULO_BORDE = 0.75 // en los bordes giran un poco menos: casi todo lo visible muestra la tapa y el lomo queda finito
export const ASOMA = 1 // con todo abierto, entre dos vecinos entra una tapa entera
export const SEPARACION_MINIMA = 2.2 // con todo abierto, cada disco se aleja del centro al menos 2,2 veces su distancia
export const CURVA = 1.2 // profundidad de los bordes, en medias pantallas: el estante se ve como un cilindro
export const SEPARACION_TOQUE = 1.5 // al tocar, cada disco se aleja del dedo 1,5 veces su distancia: se abren huecos
const SUBIDA = 200 // ms: abrir es suave…
const BAJADA = 380 // …y cerrar, más lento, para que al frenar se vea volver
export const CERRADO = 0.004 // por debajo de esto, el estante vuelve a ser plano

export const aperturaDeVelocidad = (velocidad) => Math.min(1, Math.abs(velocidad) / VELOCIDAD_PLENA)

// Acerca un valor al objetivo según el tiempo transcurrido (dt, en ms) y la constante tau, sin depender de los cuadros
// por segundo. El tiempo de un cuadro puede ser anterior al del evento que lo pidió: un dt negativo no cuenta.
export const acercar = (actual, objetivo, dt, tau) => objetivo + (actual - objetivo) * Math.exp(-Math.max(0, dt) / tau)

// La apertura o el toque: abren rápido y cierran un poco más lento. Siempre entre 0 y 1.
export function suavizar(actual, objetivo, dt) {
  const a = acercar(actual, objetivo, dt, objetivo > actual ? SUBIDA : BAJADA)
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

// Transformación de un disco. d: distancia de su centro al centro (px), que es el dedo mientras se toca y si no, el
// medio de la pantalla; mitad: media pantalla (px). estado: { apertura, toque }.
//   angulo: cuánto gira (0, de lomo; 90, la tapa de frente): el del centro casi de frente, los de los bordes menos.
//   lado: de qué canto sale la tapa; siempre hacia el centro, así todas las tapas miran al medio.
//   x, z: separación del centro y profundidad (la curva), en px.
// Tocar solo separa: el disco bajo el dedo queda quieto (así se puede tocar para sacarlo) y en los huecos se ven los
// costados de las tapas. Deslizar separa más, gira y curva.
// El ángulo y la curva dependen de dónde se ve el disco ya separado, no de dónde estaba.
// Se separan y se curvan primero y giran después: la separación y la curva crecen con la raíz de la apertura y el
// giro, lineal. Si no, al empezar a deslizar (o deslizando despacio) las tapas girarían antes de tener lugar.
export function transformarPieza(d, mitad, { apertura = 0, toque = 0 } = {}, separacion = SEPARACION_MINIMA) {
  const raiz = Math.sqrt(apertura)
  const x = d * Math.max(SEPARACION_TOQUE * toque, separacion * raiz)
  const u = mitad > 0 ? (d + x) / mitad : 0
  const lejos = Math.min(1, Math.abs(u))
  return {
    angulo: apertura * ANGULO_MAXIMO * (1 - (1 - ANGULO_BORDE) * lejos),
    lado: d < 0 ? 'derecha' : 'izquierda',
    x,
    z: -CURVA * mitad * lejos * lejos * raiz,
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
