import { useCallback, useSyncExternalStore } from 'react'
import { guardar, leer } from './almacen.js'
import { supabase } from './supabase.js'

// Preferencias por dispositivo, con suscripción para que todas las pantallas se enteren.
// formato: la última pestaña elegida de la pantalla principal (una clave de PESTANAS en lib/formatos.js).
// orden: grilla de bandas y búsqueda; ordenBanda: discos dentro de una banda (discografía por año).
// agrupar: las pestañas muestran bandas ('bandas'), bandas en secciones por género ('generos') o todos los discos sueltos ('discos').
// sorteoSonido: si la batea del sorteo suena (los filtros del sorteo duran una visita: viven en sorteo.js).
// indice: si se muestra el índice al costado de las listas largas (manija y marcas).
// ordenDeseados: la lista de deseados (una clave de ORDENES_DESEADOS en lib/deseados.js).
// generosFiltro: los géneros elegidos para filtrar la lista por género; vacío, se ve toda.
const POR_DEFECTO = { tema: 'sistema', acento: 'violeta', vista: 'grilla', agrupar: 'bandas', orden: 'az', ordenBanda: 'anio', formato: 'vinilo', sorteoSonido: true, indice: true, generosFiltro: [], ordenDeseados: 'banda' }
// Cómo se ven las listas (la pantalla principal y la ficha de la banda).
export const VISTAS = ['grilla', 'lista', 'estante']
const oyentes = new Set()
let estado = { ...POR_DEFECTO, ...leer('preferencias', {}) }
// Una vista desconocida (por ejemplo, si se deja de ofrecer una) cae en la cuadrícula.
if (!VISTAS.includes(estado.vista)) estado.vista = POR_DEFECTO.vista
// indice fue 'completo' | 'manija' | 'no' por un día: pasa a sí o no.
if (typeof estado.indice === 'string') estado.indice = estado.indice !== 'no'

function aplicarAlDocumento() {
  const raiz = document.documentElement
  if (estado.tema === 'sistema') raiz.removeAttribute('data-theme')
  else raiz.setAttribute('data-theme', estado.tema)
  raiz.setAttribute('data-acento', estado.acento)
}

export function cambiarPreferencia(clave, valor, { sincronizar = true } = {}) {
  if (estado[clave] === valor) return
  estado = { ...estado, [clave]: valor }
  guardar('preferencias', estado)
  aplicarAlDocumento()
  oyentes.forEach((f) => f())
  // El acento acompaña a la cuenta en todos los dispositivos.
  if (clave === 'acento' && sincronizar && supabase) supabase.auth.updateUser({ data: { acento: valor } }).catch(() => {})
}

// Vuelve a cómo se ve la lista por defecto (para salir de una vista que falla); el tema, el acento y lo demás quedan.
const DE_LA_LISTA = ['vista', 'agrupar', 'orden', 'ordenBanda', 'formato', 'generosFiltro']
export function restablecerLista() {
  estado = { ...estado, ...Object.fromEntries(DE_LA_LISTA.map((clave) => [clave, POR_DEFECTO[clave]])) }
  guardar('preferencias', estado)
  oyentes.forEach((f) => f())
}

export function usePreferencias() {
  const valor = useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    () => estado,
  )
  const cambiar = useCallback((clave, v) => cambiarPreferencia(clave, v), [])
  return [valor, cambiar]
}

aplicarAlDocumento()
