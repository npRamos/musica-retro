import { useEffect, useRef, useState } from 'react'
import { referenciaGuia, scrollParaReferencia } from '../lib/guia.js'
import { REDUCIR_MOVIMIENTO, useMedia } from '../lib/useMedia.js'

// Guía arriba del estante: las marcas de los tramos en una fila, la del tramo que se está viendo resaltada: el del medio
// de la pantalla, que es donde se mira y desde donde se abre el estante al hojear (lib/guia.js). Tocar una marca lleva
// el principio de su tramo a ese punto; arrastrar sobre la guía recorre el estante a la par, con una burbuja.
// contenedor: el elemento del estante que se desplaza. marcas: [{ marca, indice }] de marcasDeGuia.
// secuencia: solo para volver a medir cuando cambia lo que hay en el estante.

const UMBRAL = 8 // cuánto hay que mover el dedo para que sea arrastrar y no tocar

const recortar = (n) => Math.min(1, Math.max(0, n))

export default function Guia({ contenedor, marcas, secuencia, className = '' }) {
  const fila = useRef(null)
  const reducido = useMedia(REDUCIR_MOVIMIENTO)
  const [actual, setActual] = useState(0) // índice en marcas
  const [arrastre, setArrastre] = useState(null) // { x } mientras se arrastra, relativo a la guía
  const lugares = useRef([]) // offsetLeft de cada separador en el estante
  const inicio = useRef(null)
  const recienArrastrado = useRef(false)
  const hayGuia = marcas.length >= 2

  // Lo que queda a la izquierda del primer elemento del estante, y las medidas para el punto de referencia.
  const margen = () => parseFloat(getComputedStyle(contenedor.current.firstElementChild).paddingLeft) || 0
  const medidas = (el) => ({ maximo: el.scrollWidth - el.clientWidth, ancho: el.clientWidth, margen: margen() })

  // ─── Medir y seguir el scroll (con rAF: sin re-render por píxel, solo cuando cambia la marca) ───
  useEffect(() => {
    const el = contenedor.current
    if (!el || !hayGuia) return
    const calcular = () => {
      const borde = referenciaGuia(el.scrollLeft, medidas(el))
      let i = 0
      lugares.current.forEach((x, j) => {
        if (x <= borde) i = j
      })
      setActual(i)
    }
    const medir = () => {
      lugares.current = marcas.map((m) => el.querySelector(`[data-indice="${m.indice}"]`)?.offsetLeft ?? 0)
      calcular()
    }
    medir()
    let cuadro = 0
    const alDesplazar = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(calcular)
    }
    el.addEventListener('scroll', alDesplazar, { passive: true })
    addEventListener('resize', medir)
    return () => {
      el.removeEventListener('scroll', alDesplazar)
      removeEventListener('resize', medir)
      cancelAnimationFrame(cuadro)
    }
  }, [contenedor, marcas, secuencia, hayGuia])

  // ─── Si las marcas no entran a lo ancho, la guía se desplaza sola para mostrar la resaltada ───
  useEffect(() => {
    const f = fila.current
    const boton = f?.children[actual]
    if (!boton) return
    const desde = boton.offsetLeft
    const hasta = desde + boton.offsetWidth
    if (desde >= f.scrollLeft && hasta <= f.scrollLeft + f.clientWidth) return
    f.scrollTo({ left: desde - (f.clientWidth - boton.offsetWidth) / 2, behavior: reducido || arrastre ? 'auto' : 'smooth' })
  }, [actual, reducido, arrastre])

  if (!hayGuia) return null

  const ir = (m) => {
    const el = contenedor.current
    const separador = el.querySelector(`[data-indice="${m.indice}"]`)
    if (!separador) return
    el.scrollTo({ left: scrollParaReferencia(separador.offsetLeft, medidas(el)), behavior: reducido ? 'auto' : 'smooth' })
  }

  // ─── Arrastrar: la posición del dedo a lo ancho de la guía es la posición en todo el estante ───
  const recorrer = (clientX) => {
    const el = contenedor.current
    const caja = fila.current.getBoundingClientRect()
    const fraccion = recortar((clientX - caja.left) / caja.width)
    el.scrollLeft = fraccion * (el.scrollWidth - el.clientWidth)
    setArrastre({ x: clientX - caja.left })
  }
  const gestos = {
    onPointerDown: (e) => {
      if (e.isPrimary && e.button === 0) inicio.current = { x: e.clientX, id: e.pointerId }
    },
    onPointerMove: (e) => {
      if (!inicio.current || e.pointerId !== inicio.current.id) return
      if (!arrastre && Math.abs(e.clientX - inicio.current.x) < UMBRAL) return
      if (!arrastre) fila.current.setPointerCapture(e.pointerId)
      recorrer(e.clientX)
    },
    onPointerUp: () => {
      inicio.current = null
      if (arrastre) {
        recienArrastrado.current = true
        setArrastre(null)
      }
    },
    onPointerCancel: () => {
      inicio.current = null
      setArrastre(null)
    },
    // Soltar después de arrastrar no cuenta como tocar una marca.
    onClickCapture: (e) => {
      if (!recienArrastrado.current) return
      recienArrastrado.current = false
      e.stopPropagation()
      e.preventDefault()
    },
  }

  const resaltada = marcas[actual]
  return (
    <nav aria-label="Guía del estante" className={`relative ${className}`}>
      <div ref={fila} {...gestos} className="relative flex touch-none gap-1.5 overflow-hidden px-4 py-2 select-none">
        {marcas.map((m, i) => (
          <button
            key={m.indice}
            type="button"
            aria-label={`Ir a ${m.marca}`}
            aria-current={i === actual ? 'true' : undefined}
            onClick={() => ir(m)}
            className={`etiqueta grid h-8 min-w-8 shrink-0 place-items-center rounded-full border text-xs whitespace-nowrap transition-colors ${
              m.marca.length > 1 ? 'px-3' : ''
            } ${i === actual ? 'border-acento bg-acento text-sobre-acento' : 'border-metal/70 text-suave'}`}
          >
            {m.marca}
          </button>
        ))}
      </div>
      {arrastre && resaltada && (
        <p
          aria-hidden="true"
          style={{ left: arrastre.x }}
          className={`pointer-events-none absolute top-full z-30 mt-2 -translate-x-1/2 rounded-full border border-acento bg-superficie-solida px-5 py-1.5 whitespace-nowrap ${
            resaltada.marca.length <= 2 ? 'font-display text-4xl leading-none' : 'etiqueta text-lg'
          }`}
        >
          {resaltada.marca}
        </p>
      )}
    </nav>
  )
}
