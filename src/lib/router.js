import { useEffect, useState } from 'react'
import { PESTANAS } from './formatos.js'

// Router de hash mínimo: #/vinilos, #/cd/banda/:id, #/disco/:id?x=y …
function leerRuta() {
  const [camino = '', consulta = ''] = location.hash.replace(/^#\/?/, '').split('?')
  return { partes: camino.split('/').filter(Boolean), consulta: new URLSearchParams(consulta) }
}

// Identifica la pantalla en la jerarquía: las pestañas son el inicio y la banda no depende de la pestaña.
const SLUGS = Object.values(PESTANAS).map((p) => p.slug)
const BANDA_EN_PESTANA = new RegExp(`^(${SLUGS.join('|')})/banda/`)
export function claveDe(ruta) {
  const camino = ruta.replace(/^\/+/, '').split('?')[0]
  if (camino === '' || SLUGS.includes(camino)) return ''
  return camino.replace(BANDA_EN_PESTANA, 'banda/')
}

// Cuántas entradas hay que retroceder hasta la más cercana con esa clave, o null si no está.
export function pasosHasta(pila = [], clave) {
  const i = pila.findLastIndex((ruta) => claveDe(ruta) === clave)
  return i === -1 ? null : pila.length - i
}

// Posición de scroll de cada pantalla, para recuperarla al volver.
export const posiciones = new Map()

// Cada entrada de la app guarda las rutas que tiene detrás (de la más vieja a la más nueva).
const rutaActual = () => location.hash.replace(/^#\/?/, '')
const pilaActual = () => history.state?.pila ?? []
const url = (destino) => `#/${destino.replace(/^\/+/, '')}`

// Reemplazo que subir deja para cuando history.go llegue a la entrada; lo aplica el listener de useRuta.
let pendiente = null

function aplicarPendiente() {
  if (pendiente && claveDe(rutaActual()) === pendiente.clave) history.replaceState({ app: true, pila: pilaActual() }, '', url(pendiente.destino))
  pendiente = null
}

// ─── Salir con cambios sin guardar ───
// Un formulario con cambios pone una guardia: cualquier salida la consulta antes de cambiar de pantalla.
// { alSalir, pila, ruta }, con la entrada del formulario. preguntando: la pregunta está abierta. restaurando: se está
// volviendo a la entrada del formulario después de un atrás del celular.
let guardia = null
let preguntando = false
let restaurando = false

export function quitarGuardia() {
  guardia = null
  preguntando = false
}

// alSalir(continuar): pregunta; continuar repite la salida, ya sin guardia. Devuelve cómo sacarla.
export function ponerGuardia(alSalir) {
  const propia = { alSalir, pila: pilaActual(), ruta: rutaActual() }
  guardia = propia
  preguntando = false
  return () => {
    if (guardia === propia) quitarGuardia()
  }
}

// La persona eligió quedarse: la próxima salida vuelve a preguntar.
export const seguirEnElFormulario = () => {
  preguntando = false
}

// Si hay una guardia, le pasa la salida y devuelve true.
function frenar(continuar) {
  if (!guardia) return false
  preguntando = true
  guardia.alSalir(() => {
    quitarGuardia()
    continuar()
  })
  return true
}

// Cuánto hay que moverse para volver a la entrada del formulario desde la que llegó: positivo si se retrocedió.
// llegada: { pila, ruta }. Sin pila es la primera entrada de la app, o una dirección escrita a mano, que quedó delante.
export function pasosDeRegreso({ pila, ruta }, llegada) {
  if (llegada.pila) return pila.length - llegada.pila.length
  if (llegada.ruta === ruta) return 0
  return llegada.ruta === pila[0] ? pila.length : -1
}

export function useRuta() {
  const [ruta, setRuta] = useState(leerRuta)
  useEffect(() => {
    // Al moverse por el historial llegan popstate y hashchange: mientras se vuelve al formulario, ninguno cuenta.
    const actualizar = () => !restaurando && setRuta(leerRuta())
    const alVolver = () => {
      if (restaurando) {
        restaurando = false
        return
      }
      // Con la pregunta ya abierta, otro atrás sale (en los navegadores donde atrás no cierra las capas).
      if (preguntando) quitarGuardia()
      const n = guardia ? pasosDeRegreso(guardia, { pila: history.state?.pila, ruta: rutaActual() }) : 0
      if (n !== 0) {
        restaurando = true
        history.go(n)
        frenar(() => history.go(-n))
        return
      }
      aplicarPendiente()
      actualizar()
    }
    addEventListener('hashchange', actualizar)
    addEventListener('popstate', alVolver)
    return () => {
      removeEventListener('hashchange', actualizar)
      removeEventListener('popstate', alVolver)
    }
  }, [])
  return ruta
}

// Bajar o saltar a otra pantalla: agrega una entrada (o reemplaza la actual, conservando lo que tiene detrás).
export function navegar(destino, { reemplazar = false } = {}) {
  if (frenar(() => navegar(destino, { reemplazar }))) return
  pendiente = null
  restaurando = false
  if (reemplazar) history.replaceState({ app: true, pila: pilaActual() }, '', url(destino))
  else history.pushState({ app: true, pila: [...pilaActual(), rutaActual()] }, '', url(destino))
  dispatchEvent(new HashChangeEvent('hashchange'))
}

// Con qué ruta queda la entrada a la que se sube, o null si queda como está. La ficha de una banda queda como estaba
// (con su formato de ruta y su selector): volver a ella muestra lo que se había elegido. Las pestañas sí cambian.
export function reemplazoAlSubir(llegada, destino) {
  const limpio = destino.replace(/^\/+/, '')
  if (llegada === limpio) return null
  const clave = claveDe(limpio)
  if (/^banda\/[^/]+$/.test(clave) && claveDe(llegada) === clave) return null
  return limpio
}

// Subir en la jerarquía: retrocede hasta la entrada del destino si está detrás; si no, reemplaza la actual.
// Con `en`, la entrada a la que se retrocede es otra pantalla (por ejemplo, la banda que se unió) y se cambia por el destino.
export function subir(destino, { en = destino } = {}) {
  if (frenar(() => subir(destino, { en }))) return
  const clave = claveDe(en)
  const pila = pilaActual()
  const pasos = pasosHasta(pila, clave)
  if (pasos === null) return navegar(destino, { reemplazar: true })
  const reemplazo = reemplazoAlSubir(pila[pila.length - pasos], destino)
  pendiente = reemplazo === null ? null : { clave, destino: reemplazo }
  history.go(-pasos)
}

// Flecha ← del encabezado: lo mismo que el atrás del celular; sin nada de la app detrás, va a la pantalla padre.
export function volver(alternativa) {
  if (frenar(() => volver(alternativa))) return
  if (pilaActual().length > 0) history.back()
  else navegar(alternativa, { reemplazar: true })
}
