import { useRef } from 'react'

// Gesto de deslizar en horizontal, sin nada visible. Lo que está dentro de [data-sin-deslizar] (el carrusel, que tiene
// su propio scroll) o de un <dialog> (React propaga los eventos de las capas a sus padres) no cuenta.

const RECORRIDO = 60 // mínimo en horizontal
const PROPORCION = 1.5 // cuánto más en horizontal que en vertical: un scroll inclinado no cuenta
const ARRANQUE = 10 // desde cuándo se ve que es un arrastre, y no un toque o el comienzo de un scroll
const BORDE = 24 // los bordes de la pantalla quedan para el gesto de atrás del sistema

// 'siguiente' (hacia la izquierda), 'anterior' (hacia la derecha) o null si el movimiento no cuenta.
export function direccionDeslizar(inicio, fin, ancho) {
  if (inicio.x < BORDE || inicio.x > ancho - BORDE) return null
  const dx = fin.x - inicio.x
  const dy = fin.y - inicio.y
  if (Math.abs(dx) <= RECORRIDO || Math.abs(dx) < PROPORCION * Math.abs(dy)) return null
  return dx < 0 ? 'siguiente' : 'anterior'
}

// Si el movimiento ya es un arrastre de costado: a partir de ahí, la pantalla sigue al dedo.
export function empiezaArrastre(inicio, actual, ancho) {
  if (inicio.x < BORDE || inicio.x > ancho - BORDE) return false
  const dx = Math.abs(actual.x - inicio.x)
  return dx > ARRANQUE && dx >= PROPORCION * Math.abs(actual.y - inicio.y)
}

// Hacia dónde queda un arrastre al soltar, o null si vuelve a su lugar. Ya se sabe que es de costado: la altura no cuenta.
export function destinoArrastre(dx) {
  if (Math.abs(dx) <= RECORRIDO) return null
  return dx < 0 ? 'siguiente' : 'anterior'
}

// Props para un contenedor que sigue al dedo, con el mismo touch-action que useDeslizar.
// alMover(dx): cada paso del arrastre. alSoltar(direccion): el final; null si vuelve a su lugar.
export function useArrastrar({ alMover, alSoltar }) {
  const gesto = useRef(null) // { x, y, dx, arrastrando }
  const fin = useRef(-Infinity)
  const terminar = (direccion) => {
    const arrastraba = gesto.current?.arrastrando
    gesto.current = null
    if (!arrastraba) return
    fin.current = performance.now()
    alSoltar(direccion)
  }
  return {
    onPointerDown: (e) => {
      // Un segundo dedo (pellizcar para hacer zoom) cancela el arrastre; con el mouse se selecciona texto.
      if (!e.isPrimary) return terminar(null)
      const cuenta = e.pointerType !== 'mouse' && !e.target.closest('[data-sin-deslizar], dialog')
      gesto.current = cuenta ? { x: e.clientX, y: e.clientY, dx: 0, arrastrando: false } : null
    },
    onPointerMove: (e) => {
      const g = gesto.current
      if (!g || !e.isPrimary) return
      g.arrastrando ||= empiezaArrastre(g, { x: e.clientX, y: e.clientY }, innerWidth)
      if (!g.arrastrando) return
      g.dx = e.clientX - g.x
      alMover(g.dx)
    },
    onPointerUp: (e) => {
      if (e.isPrimary) terminar(destinoArrastre(gesto.current?.dx ?? 0))
    },
    // El navegador tomó el gesto para desplazar la pantalla o hacer zoom.
    onPointerCancel: () => terminar(null),
    // El toque que cierra un arrastre no activa el botón que quedó debajo del dedo.
    onClickCapture: (e) => {
      if (performance.now() - fin.current > 350) return
      e.preventDefault()
      e.stopPropagation()
    },
  }
}

// Props para el contenedor, que necesita touch-action: pan-y para que el navegador no se quede con el gesto.
// enCapa: el contenedor está dentro de una capa (sacar un disco del estante), así que lo de la capa sí cuenta.
export function useDeslizar(alDeslizar, { enCapa = false } = {}) {
  const inicio = useRef(null)
  const excluir = enCapa ? '[data-sin-deslizar]' : '[data-sin-deslizar], dialog'
  return {
    onPointerDown: (e) => {
      // Un segundo dedo (pellizcar para hacer zoom) cancela el gesto; con el mouse se selecciona texto.
      const cuenta = e.isPrimary && e.pointerType !== 'mouse' && !e.target.closest(excluir)
      inicio.current = cuenta ? { x: e.clientX, y: e.clientY } : null
    },
    onPointerUp: (e) => {
      if (!inicio.current) return
      const direccion = direccionDeslizar(inicio.current, { x: e.clientX, y: e.clientY }, innerWidth)
      inicio.current = null
      if (direccion) alDeslizar(direccion)
    },
    // El navegador tomó el gesto para desplazar la pantalla.
    onPointerCancel: () => {
      inicio.current = null
    },
  }
}
