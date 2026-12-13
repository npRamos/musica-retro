import { normalizar } from './texto.js'

// Registro de formatos y pestañas. Sumar un formato es agregar su entrada acá (y sus dibujos en los componentes).
// nombre: plural, para pestañas y opciones ("Vinilos"); singular: dentro de una frase ("en vinilo", "También en CD").
// pestana: dónde se lista en la pantalla principal. estados: las etiquetas que acepta (valores de la base).
// alias: cómo se puede escribir al importar (se comparan sin tildes ni mayúsculas). csv: la columna Formato de la planilla.
// mb: cómo se reconoce en el formato de una edición de MusicBrainz.
export const FORMATOS = {
  vinilo: {
    nombre: 'Vinilos',
    singular: 'vinilo',
    pestana: 'vinilo',
    estados: ['rayado', 'muy_rayado', 'tapa_rota', 'necesita_funda'],
    alias: ['vinilo', 'vinil', 'lp', 'v'],
    csv: 'Vinilo',
    mb: /vinyl/i,
  },
  cd: {
    nombre: 'CDs',
    singular: 'CD',
    pestana: 'cd',
    estados: ['rayado', 'muy_rayado', 'caja_rota', 'sin_caja'],
    alias: ['cd', 'c'],
    csv: 'CD',
    mb: /\bCD\b/i,
  },
  cassette: {
    nombre: 'Cassettes',
    singular: 'cassette',
    pestana: 'otros',
    estados: ['cinta_enredada', 'caja_rota', 'sin_caja', 'sin_caratula'],
    alias: ['cassette', 'casete', 'k7', 'cas'],
    csv: 'Cassette',
    mb: /cassette/i,
  },
}

// Orden de presentación, y cuál va primero cuando un título está en varios formatos (el que se abre, el que asoma).
export const ORDEN = ['vinilo', 'cd', 'cassette']

// Pestañas de la pantalla principal. slug: el de la ruta (#/vinilos/banda/:id). soloSiHay: se muestra solo con
// discos de sus formatos. conFormato: cada tarjeta muestra su formato (cuando la pestaña junta varios).
export const PESTANAS = {
  vinilo: { nombre: 'Vinilos', slug: 'vinilos', formatos: ['vinilo'] },
  cd: { nombre: 'CDs', slug: 'cd', formatos: ['cd'] },
  // Los formatos sin pestaña propia (por ahora, el cassette).
  otros: { nombre: 'Otros', slug: 'otros', formatos: ['cassette'], soloSiHay: true, conFormato: true },
}
export const ORDEN_PESTANAS = Object.keys(PESTANAS)
export const PESTANA_POR_DEFECTO = 'vinilo'

export const esFormato = (formato) => Object.hasOwn(FORMATOS, formato ?? '')
export const nombre = (formato) => FORMATOS[formato]?.nombre ?? ''
export const singular = (formato) => FORMATOS[formato]?.singular ?? ''
// Como opción de un selector: "Vinilo", "CD".
export const etiquetaDe = (formato) => singular(formato).charAt(0).toUpperCase() + singular(formato).slice(1)
// "1 vinilo", "5 CDs", "2 cassettes": el plural dentro de una frase es el singular con s.
export const cantidadDe = (n, formato) => `${n} ${singular(formato)}${n === 1 ? '' : 's'}`
export const ordenFormato = (a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b)
// "vinilo o CD", "vinilo, CD o cassette": para las ayudas que nombran todos los formatos.
export const formatosEnTexto = () => new Intl.ListFormat('es', { type: 'disjunction' }).format(ORDEN.map(singular))

export const pestanaDe = (formato) => FORMATOS[formato]?.pestana ?? null
export const formatosDePestana = (pestana) => PESTANAS[pestana]?.formatos ?? []
export const slugDePestana = (pestana) => PESTANAS[pestana]?.slug ?? PESTANAS[PESTANA_POR_DEFECTO].slug
export const pestanaDeSlug = (slug) => ORDEN_PESTANAS.find((p) => PESTANAS[p].slug === slug) ?? null
// La ruta de la pestaña donde se lista un formato (para ir a la ficha de la banda de un disco).
export const slugDeFormato = (formato) => slugDePestana(pestanaDe(formato))
// Cómo se nombra una pestaña dentro de una frase ("No lo tenés en vinilo"): con un solo formato, el de ese formato.
export const textoDePestana = (pestana, formatos = formatosDePestana(pestana)) =>
  formatos.length === 1 ? singular(formatos[0]) : (PESTANAS[pestana]?.nombre ?? '')

// Cuántos discos hay en cada pestaña: { vinilo: 8, cd: 5 }.
export function contarPorPestana(discos) {
  const cuenta = Object.fromEntries(ORDEN_PESTANAS.map((p) => [p, 0]))
  for (const d of discos) {
    const p = pestanaDe(d.formato)
    if (p) cuenta[p] += 1
  }
  return cuenta
}

// Las pestañas que se muestran: las fijas siempre, y las soloSiHay con algún disco.
export const pestanasVisibles = (cuenta) => ORDEN_PESTANAS.filter((p) => !PESTANAS[p].soloSiHay || cuenta[p] > 0)

// La pestaña recordada, si se sigue mostrando; si no, la de por defecto.
export const pestanaVigente = (pestana, cuenta) => (pestanasVisibles(cuenta).includes(pestana) ? pestana : PESTANA_POR_DEFECTO)

// Los formatos que se ofrecen para elegir en un filtro (sorteo, exportar): los de las pestañas fijas siempre,
// los de las soloSiHay solo si hay discos de ese formato.
export function formatosConDiscos(discos) {
  const hay = new Set(discos.map((d) => d.formato))
  return ORDEN.filter((f) => !PESTANAS[pestanaDe(f)]?.soloSiHay || hay.has(f))
}

// Formato escrito a mano (importar): su clave, o null si no se reconoce.
const POR_ALIAS = new Map(ORDEN.flatMap((f) => FORMATOS[f].alias.map((a) => [normalizar(a), f])))
export const formatoDeAlias = (texto) => POR_ALIAS.get(normalizar(texto ?? '')) ?? null
