import { SIN_GENERO, ordenarDiscos } from './catalogo.js'
import { marcaDe } from './indice.js'

// Vista estante: una secuencia plana de lomos y separadores, armada a partir de lo mismo que lista la pantalla.
//   { tipo: 'separador', clave, marca }
//   { tipo: 'lomo', clave, disco, banda, nuevaBanda }
// Los separadores son elementos de la secuencia (y no decoración) para que la guía los encuentre por posición.
// nuevaBanda: el lomo empieza otra banda pegado a la anterior (lleva un espacio angosto antes).

const separador = (marca, n) => ({ tipo: 'separador', clave: `s${n}|${marca}`, marca })

// Por banda, los discos de cada banda van por año (los que no tienen, al final) y título, como su discografía.
const discosDeItem = (item) => ordenarDiscos(item.discos, 'anio')

// Agrega a `secuencia` los lomos de una lista de elementos (bandas con sus discos, o discos sueltos).
function sumarLomos(secuencia, elementos, { sonDiscos, bandasPorId, prefijo = '' }) {
  for (const item of elementos) {
    const banda = sonDiscos ? bandasPorId.get(item.banda_id) : item.banda
    for (const disco of sonDiscos ? [item] : discosDeItem(item)) secuencia.push({ tipo: 'lomo', clave: `${prefijo}${disco.id}`, disco, banda, nuevaBanda: false })
  }
}

// Por banda y por género, el espacio angosto entre bandas: el lomo sigue a otro de otra banda (no a un separador).
function marcarBandas(secuencia) {
  return secuencia.map((e, i) => {
    const previo = secuencia[i - 1]
    return e.tipo === 'lomo' && previo?.tipo === 'lomo' && previo.banda?.id !== e.banda?.id ? { ...e, nuevaBanda: true } : e
  })
}

// elementos: lo que lista la pantalla, ya ordenado y filtrado por género (bandas de bandasDeFormato, o discos sueltos).
// secciones: las de género que ve la pantalla ([{ genero, items }]), o vacío si no se ve por género.
// criterio: el del índice ('letra' | 'mes'), o null por género.
export function secuenciaEstante({ elementos, secciones = [], sonDiscos, criterio, bandasPorId }) {
  const secuencia = []
  if (secciones.length) {
    secciones.forEach((s, n) => {
      const marca = s.genero ?? SIN_GENERO
      secuencia.push(separador(marca, n))
      // Un disco aparece en cada género de su banda: la clave lleva la sección.
      sumarLomos(secuencia, s.items, { sonDiscos, bandasPorId, prefijo: `${n}|` })
    })
    return sonDiscos ? secuencia : marcarBandas(secuencia)
  }
  let ultima = null
  let n = 0
  for (const item of elementos) {
    if (criterio) {
      const marca = sonDiscos ? marcaDe(bandasPorId.get(item.banda_id), item.fecha_carga, criterio) : marcaDe(item.banda, item.ultima, criterio)
      if (marca !== ultima) secuencia.push(separador(marca, n++))
      ultima = marca
    }
    sumarLomos(secuencia, [item], { sonDiscos, bandasPorId })
  }
  return sonDiscos ? secuencia : marcarBandas(secuencia)
}

// Sin separadores: los resultados de una búsqueda (discos, en su orden).
export const lomosDeDiscos = (discos, bandasPorId) => discos.map((disco) => ({ tipo: 'lomo', clave: disco.id, disco, banda: bandasPorId.get(disco.banda_id), nuevaBanda: false }))

// Sin separadores: la ficha de una banda. items: [{ clave, discos }] en el orden de la ficha; en "Todos", un título
// que está en varios formatos tiene un lomo por formato, uno al lado del otro (en el orden del registro).
export const lomosDeFicha = (items, banda) => items.flatMap((t) => t.discos.map((disco) => ({ tipo: 'lomo', clave: disco.id, disco, banda, nuevaBanda: false })))

// Marcas de la guía: [{ marca, indice }], en orden, con el índice de su separador en la secuencia.
export function marcasDeGuia(secuencia) {
  const marcas = []
  secuencia.forEach((e, indice) => {
    if (e.tipo === 'separador') marcas.push({ marca: e.marca, indice })
  })
  return marcas
}

// Cuántos discos distintos hay en el estante (por género, un disco puede tener varios lomos).
export const discosEnEstante = (secuencia) => new Set(secuencia.filter((e) => e.tipo === 'lomo').map((e) => e.disco.id)).size

// Hay formatos mezclados: cada lomo toma el alto de su formato (el CD más bajo, como un estuche junto a un LP).
export const formatosMezclados = (secuencia) => new Set(secuencia.filter((e) => e.tipo === 'lomo').map((e) => e.disco.formato)).size > 1
