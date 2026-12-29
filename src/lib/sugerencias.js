import { useEffect, useState } from 'react'

// La opción que sigue al apretar una flecha, dando la vuelta en los extremos. ids: las opciones en pantalla, en orden.
// Sin marca, o si la marcada ya no está, abajo va a la primera y arriba a la última. Sin opciones, null.
export function siguienteOpcion(ids, marcada, tecla) {
  if (!ids.length) return null
  const i = ids.indexOf(marcada)
  if (tecla === 'ArrowDown') return ids[(i + 1) % ids.length]
  return ids[i <= 0 ? ids.length - 1 : i - 1]
}

// Teclado de un campo con sugerencias: las flechas marcan, Enter elige la marcada y Escape cierra. El foco no sale del campo.
// Las opciones se leen de la lista en pantalla (role="option", con id): cambian solas cuando llega MusicBrainz.
// marcada: id de la opción marcada, o null. Al escribir, al abrir y al cerrar no hay ninguna.
export function useTecladoSugerencias({ idLista, abierta, valor, abrir, cerrar }) {
  const [marcada, setMarcada] = useState(null)

  useEffect(() => setMarcada(null), [abierta, valor])

  useEffect(() => {
    if (marcada) document.getElementById(marcada)?.scrollIntoView({ block: 'nearest' })
  }, [marcada])

  // Sin dependencias: la opción marcada puede desaparecer en cualquier render (por ejemplo, "Reintentar").
  useEffect(() => {
    if (marcada && !document.getElementById(marcada)) setMarcada(null)
  })

  const alApretar = (e) => {
    if (e.nativeEvent.isComposing || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!abierta) return abrir()
      const opciones = document.getElementById(idLista)?.querySelectorAll('[role="option"]') ?? []
      setMarcada(siguienteOpcion([...opciones].map((o) => o.id), marcada, e.key))
    } else if (e.key === 'Enter') {
      const opcion = abierta && marcada && document.getElementById(marcada)
      if (!opcion) return
      e.preventDefault()
      opcion.click()
    } else if (e.key === 'Escape' && abierta) {
      e.preventDefault()
      cerrar()
    }
  }

  return { marcada, alApretar }
}
