import { normalizar } from './texto.js'

// Origen de un disco: compra o regalo, y quién lo regaló. Sin origen (null), no se sabe.

export const ORIGENES = { compra: 'Compra', regalo: 'Regalo' }
// Con qué arranca el alta: casi todos los discos son comprados. Los que ya están sin origen siguen así.
export const ORIGEN_AL_CARGAR = 'compra'
// El tope que acepta la base.
export const LARGO_REGALO_DE = 100

// "Compra", "Regalo", "Regalo de Juan", o "" sin origen.
export const textoOrigen = ({ origen, regalo_de }) => (origen === 'regalo' && regalo_de ? `Regalo de ${regalo_de}` : (ORIGENES[origen] ?? ''))

// Lo que se guarda: quién lo regaló solo va con un regalo.
export const datosDeOrigen = (origen, regaloDe = '') => ({ origen: origen ?? null, regalo_de: origen === 'regalo' ? regaloDe.trim() || null : null })

// Columnas Origen y Regalo de una planilla. Un nombre sin origen es un regalo. Devuelve { origen, regalo_de } o { error }.
export function leerOrigen(texto, regaloDe = '') {
  const escrito = texto.trim()
  const nombre = regaloDe.trim()
  const origen = escrito ? Object.keys(ORIGENES).find((o) => o === normalizar(escrito)) : nombre ? 'regalo' : null
  if (origen === undefined) return { error: `Origen inválido: "${escrito}" (Compra o Regalo)` }
  if (nombre && origen !== 'regalo') return { error: 'Una compra no puede tener "Regalo de"' }
  if (nombre.length > LARGO_REGALO_DE) return { error: `"Regalo de" tiene más de ${LARGO_REGALO_DE} caracteres` }
  return datosDeOrigen(origen, nombre)
}
