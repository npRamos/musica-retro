// Hojear el estante: quieto son lomos rectos. Al arrastrarlo, se abre: los discos se separan, giran sobre un canto y
// muestran la tapa (como al hojear una batea), y el estante se curva. Al soltarlo, sigue de largo, frena y se cierra.
// Abrir y cerrar son animaciones lentas, con aceleración y frenado (ease in-out). Tocar sin arrastrar no mueve nada:
// saca el disco.
//
// El estante maneja su propia posición (no usa el scroll del navegador): m es el punto del estante, en px desde su
// principio, que está en el medio de la pantalla. Un disco que quieto está en p se ve en
//   medio + (p − m) × (1 + estiramiento)
// así que lo que está en el medio de la pantalla es siempre m, y la guía resalta ese tramo. Arrastrar mueve m en
// dx / (1 + estiramiento): las tapas siguen al dedo, abiertas o no, en vez de pasar a toda velocidad.

export const ANGULO_MAXIMO = 70 // grados: el del centro, inclinado pero casi de frente; 85 quedaba de frente y tapaba a los vecinos
export const ANGULO_BORDE = 0.65 // en los bordes giran menos (unos 45°): se ve el abanico
export const ASOMA = 0.75 // con todo abierto, de cada tapa se ven tres cuartos: se superponen un poco, en abanico
export const TAPA_PANTALLA = 0.5 // abiertas, las tapas miden como mucho media pantalla de ancho: en un celular vertical entran varias
export const SEPARACION_MINIMA = 2.2 // con todo abierto, cada disco se aleja del centro al menos 2,2 veces su distancia
export const CURVA = 1.2 // profundidad de los bordes, en medias pantallas: el estante se ve como un cilindro
export const ABRIR = 700 // ms que tarda en abrirse del todo…
export const CERRAR = 900 // …y en cerrarse, un poco más, para que al soltar se vea volver
export const INERCIA = 325 // ms: al soltar, el estante sigue de largo y frena con esta constante
export const VELOCIDAD_MINIMA = 0.02 // px/ms: por debajo, la inercia terminó

// Aceleración y frenado: lento al principio, rápido en el medio y lento al final.
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

// Avanza un progreso (de 0 a 1, lineal en el tiempo) hacia el objetivo, en dt ms, para recorrerlo entero en duracion
// ms. La apertura que se ve es easeInOut(progreso): si se suelta a mitad de camino, vuelve desde donde estaba.
export function avanzar(progreso, objetivo, dt, duracion) {
  const paso = Math.max(0, dt) / duracion
  return objetivo > progreso ? Math.min(objetivo, progreso + paso) : Math.max(objetivo, progreso - paso)
}

// El tamaño de las tapas con todo abierto: el alto del estante, pero nunca más que TAPA_PANTALLA del ancho. En un celular
// vertical el estante es más alto que ancho la pantalla: con tapas del alto del estante, se veía una sola, enorme.
export const tamTapa = (alto, ancho) => Math.min(alto, ancho * TAPA_PANTALLA)

// Cuánto se aleja cada disco del centro (en proporción a su distancia) para que, con todo abierto, entre dos vecinos
// se vea ASOMA de tapa. Depende del tamaño de las tapas (tamTapa): con tapas grandes se separan más.
// tapa: el tamaño de las tapas abiertas; paso: la distancia entre dos lomos quietos.
// Con pocos discos (cantidad) sobra lugar en la pantalla (ancho): se separan más, hasta una tapa entera, si entran todos.
export function separacionPara(tapa, paso, { cantidad = 0, ancho = 0 } = {}) {
  if (!(paso > 0)) return SEPARACION_MINIMA
  const base = Math.max(SEPARACION_MINIMA, (ASOMA * tapa) / paso - 1)
  if (cantidad < 2 || !ancho) return base
  const entera = tapa / paso - 1
  const lugar = (ancho - tapa) / ((cantidad - 1) * paso) - 1
  return Math.max(base, Math.min(entera, lugar))
}

// Cuánto se estira el estante desde el medio de la pantalla: 0 quieto. Se separan primero y giran después: la
// separación crece con la raíz de la apertura y el giro, lineal.
export const estiramiento = (apertura, separacion) => separacion * Math.sqrt(apertura)

// Al estirarse o encogerse, el punto del estante que está bajo el dedo (ancla, en px desde el borde izquierdo de la
// pantalla) no se mueve: devuelve el m nuevo. k: 1 + estiramiento, antes y ahora.
export function anclar(m, ancla, mitad, kAntes, kAhora) {
  const bajoElDedo = m + (ancla - mitad) / kAntes
  return bajoElDedo - (ancla - mitad) / kAhora
}

// Entre qué valores puede estar m. Quieto, como un scroll: de borde a borde del estante (y si entra entero en la
// pantalla, centrado). Abierto, hasta que el primer o el último disco quede en el medio. En el medio, mezclado según la
// apertura: al cerrarse cerca de un extremo, el estante vuelve solo a apoyarse en el borde.
// total: el ancho del estante; primero, ultimo: el centro del primer y el último disco.
export function limites({ ancho, total, primero, ultimo }, apertura) {
  const mitad = ancho / 2
  const [loQuieto, hiQuieto] = total <= ancho ? [total / 2, total / 2] : [mitad, total - mitad]
  const [loAbierto, hiAbierto] = [Math.min(primero, loQuieto), Math.max(ultimo, hiQuieto)]
  return [loQuieto + (loAbierto - loQuieto) * apertura, hiQuieto + (hiAbierto - hiQuieto) * apertura]
}

// La velocidad (px/ms) que queda después de dt ms de inercia.
export const frenar = (velocidad, dt) => velocidad * Math.exp(-Math.max(0, dt) / INERCIA)

// Transformación de un disco. d: distancia de su centro (quieto) a m, el medio de la pantalla (px); mitad: media
// pantalla (px). achicar: la escala de los discos con todo abierto (tamTapa / alto del estante).
//   escala: los discos se achican al abrirse, a la par de la separación, para que las tapas entren en la pantalla.
//   angulo: cuánto gira (0, de lomo; 90, la tapa de frente): el del centro casi de frente, los de los bordes menos.
//   lado: de qué canto sale la tapa; siempre hacia el centro, así todas las tapas miran al medio.
//   x, z: separación del centro y profundidad (la curva), en px.
// El ángulo y la curva dependen de dónde se ve el disco ya separado, no de dónde estaba.
export function transformarPieza(d, mitad, apertura, separacion = SEPARACION_MINIMA, achicar = 1) {
  const x = d * estiramiento(apertura, separacion)
  const u = mitad > 0 ? (d + x) / mitad : 0
  const lejos = Math.min(1, Math.abs(u))
  return {
    angulo: apertura * ANGULO_MAXIMO * (1 - (1 - ANGULO_BORDE) * lejos),
    lado: d < 0 ? 'derecha' : 'izquierda',
    x,
    z: -CURVA * mitad * lejos * lejos * Math.sqrt(apertura),
    escala: 1 - (1 - achicar) * Math.sqrt(apertura),
  }
}

// El primer índice de `bordes` (ordenados de menor a mayor) que es >= x.
export function primeroDesde(bordes, x) {
  let [lo, hi] = [0, bordes.length]
  while (lo < hi) {
    const mm = (lo + hi) >> 1
    if (bordes[mm] < x) lo = mm + 1
    else hi = mm
  }
  return lo
}
