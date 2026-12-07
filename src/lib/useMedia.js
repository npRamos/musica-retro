import { useSyncExternalStore } from 'react'

// Si una media query se cumple, y se actualiza cuando cambia (girar el celular, cambiar el ajuste de movimiento).
const consultas = new Map()
const consulta = (texto) => {
  if (!consultas.has(texto)) consultas.set(texto, matchMedia(texto))
  return consultas.get(texto)
}

export function useMedia(texto) {
  return useSyncExternalStore(
    (avisar) => {
      const mq = consulta(texto)
      mq.addEventListener('change', avisar)
      return () => mq.removeEventListener('change', avisar)
    },
    () => consulta(texto).matches,
  )
}

export const REDUCIR_MOVIMIENTO = '(prefers-reduced-motion: reduce)'
// Un celular apaisado (una computadora tiene más alto): el estante pasa a pantalla completa.
export const CELULAR_APAISADO = '(orientation: landscape) and (max-height: 500px)'
