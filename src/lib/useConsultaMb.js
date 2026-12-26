import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { esCancelado, musicbrainz } from './musicbrainz.js'

export const OCUPADO = 'MusicBrainz está ocupado, reintentando…'

// Corre consultar(signal) cada vez que cambia la clave (null = no consultar), después de una pausa.
// Cancela la consulta anterior. "ultimos" conserva el resultado previo mientras llega el nuevo.
// insistiendo: sigue cargando porque MusicBrainz está ocupado. reintentar: repite la consulta (después de un error).
export function useConsultaMb(clave, consultar, { pausa = 0 } = {}) {
  const [estado, setEstado] = useState({ clave: null, datos: null, error: null })
  const [intento, setIntento] = useState(0)
  const ocupado = useSyncExternalStore(musicbrainz.suscribir, musicbrainz.ocupado)

  useEffect(() => {
    if (clave == null) return
    const control = new AbortController()
    const reloj = setTimeout(async () => {
      try {
        const datos = await consultar(control.signal)
        setEstado({ clave, datos, error: null })
      } catch (e) {
        if (!esCancelado(e)) setEstado({ clave, datos: null, error: e.message || 'MusicBrainz no responde' })
      }
    }, pausa)
    return () => {
      clearTimeout(reloj)
      control.abort()
    }
    // consultar se arma en cada render; la clave resume de qué depende.
  }, [clave, intento]) // eslint-disable-line react-hooks/exhaustive-deps

  const reintentar = useCallback(() => {
    setEstado((e) => ({ ...e, clave: null, error: null }))
    setIntento((n) => n + 1)
  }, [])

  const vigente = clave != null && estado.clave === clave
  const cargando = clave != null && !vigente
  return {
    datos: vigente ? estado.datos : null,
    ultimos: clave == null ? null : estado.datos,
    error: vigente ? estado.error : null,
    cargando,
    insistiendo: cargando && ocupado,
    reintentar,
  }
}
