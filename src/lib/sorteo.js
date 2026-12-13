import { agruparTitulos } from './catalogo.js'
import { formatosConDiscos, nombre } from './formatos.js'
import { mismoGenero } from './generos.js'
import { normalizar } from './texto.js'

// Sorteo de discos. El "bombo" son las bolas que entran con los filtros: cada bola es un título de una banda
// con sus discos (uno por formato), para que tenerlo en vinilo y en CD no le dé el doble de chances.

// Todos o un formato (los que se ofrecen siempre, y los demás si hay discos): { todos: 'Todos', vinilo: 'Vinilos', … }.
export const formatosSorteo = (discos) => ({ todos: 'Todos', ...Object.fromEntries(formatosConDiscos(discos).map((f) => [f, nombre(f)])) })
export const textoFormatoSorteo = (formato) => (formato === 'todos' ? 'Todos' : nombre(formato))

const comparar = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base', numeric: true })

const delFormato = (discos, formato) => (formato === 'todos' ? discos : discos.filter((d) => d.formato === formato))
const generosDe = (bola, bandasPorId) => bandasPorId.get(bola.banda_id)?.generos ?? []

// Cada bola es un título, con sus discos en el orden del registro: el primero es el que abre "Ver disco".
const agrupar = agruparTitulos

// Con géneros elegidos entra la bola cuya banda tenga alguno; las bandas sin géneros quedan afuera.
export function armarBombo(discos, bandasPorId, { formato = 'todos', generos = [] } = {}) {
  const bolas = agrupar(delFormato(discos, formato))
  if (!generos.length) return bolas
  return bolas.filter((bola) => generosDe(bola, bandasPorId).some((g) => generos.some((e) => mismoGenero(g, e))))
}

// Géneros presentes en el formato con cuántas bolas los tienen (del más usado al menos usado),
// y cuántas bolas no tienen géneros (no entran si se filtra por género).
export function contarGeneros(discos, bandasPorId, formato = 'todos') {
  const porClave = new Map()
  let sinGenero = 0
  for (const bola of agrupar(delFormato(discos, formato))) {
    const generos = generosDe(bola, bandasPorId)
    if (!generos.length) sinGenero++
    for (const g of generos) {
      const visto = porClave.get(normalizar(g))
      if (visto) visto.cantidad++
      else porClave.set(normalizar(g), { nombre: g, cantidad: 1 })
    }
  }
  const generos = [...porClave.values()].sort((a, b) => b.cantidad - a.cantidad || comparar(a.nombre, b.nombre))
  return { generos, sinGenero }
}

export function azarSeguro(n) {
  const [valor] = crypto.getRandomValues(new Uint32Array(1))
  return valor % n
}

// Una bola al azar, con la misma probabilidad, entre las que todavía no salieron. null si ya salieron todas.
export function elegir(bolas, salidas = new Set(), azar = azarSeguro) {
  const quedan = bolas.filter((b) => !salidas.has(b.clave))
  return quedan.length ? quedan[azar(quedan.length)] : null
}

// Chips de género con la lista recortada: los elegidos primero (en el orden por cantidad) y los demás hasta
// completar `cuantos`. Si hay más elegidos que `cuantos`, se ven todos: ninguno queda escondido.
export function ordenarChips(disponibles, elegidos, cuantos) {
  const esElegido = (g) => elegidos.some((e) => mismoGenero(e, g.nombre))
  const primeros = disponibles.filter(esElegido)
  const resto = disponibles.filter((g) => !esElegido(g))
  return [...primeros, ...resto.slice(0, Math.max(0, cuantos - primeros.length))]
}

export const claveFiltros = (formato, generos) => [formato, ...generos.map(normalizar).sort()].join('|')

// Filtros de la visita al sorteo. Viven en el módulo, como la ronda, para sobrevivir a ir al disco, a la banda
// o a "Completar géneros" y volver; no se guardan en el dispositivo. Cada entrada al sorteo llama a nuevaVisita().
const SIN_FILTROS = { formato: 'todos', generos: [] }
let filtrosVisita = SIN_FILTROS

export const leerFiltros = () => filtrosVisita

export function cambiarFiltros(parcial) {
  filtrosVisita = { ...filtrosVisita, ...parcial }
  return filtrosVisita
}

export function nuevaVisita() {
  filtrosVisita = SIN_FILTROS
}

// Ronda en curso: las bolas que ya salieron y la que se está mostrando. Vive en el módulo, no en la pantalla,
// para sobrevivir a ir al detalle del disco y volver; recargar la app empieza de cero.
// Con otros filtros es otra ronda.
let ronda = { filtros: null, salidas: new Set(), actual: null, agotada: false }

export function rondaDe(filtros) {
  if (ronda.filtros !== filtros) ronda = { filtros, salidas: new Set(), actual: null, agotada: false }
  return ronda
}

// Saca la siguiente bola de la ronda; si no queda ninguna, la marca agotada.
export function sacar(bombo, filtros, azar) {
  const r = rondaDe(filtros)
  const bola = elegir(bombo, r.salidas, azar)
  r.actual = bola?.clave ?? null
  r.agotada = !bola
  if (bola) r.salidas.add(bola.clave)
  return bola
}

export function empezarDeNuevo(filtros) {
  const r = rondaDe(filtros)
  r.salidas.clear()
  r.actual = null
  r.agotada = false
}

// ─── Batea ──────────────────────────────────────────────────────────────

// El disco que se ve de una bola: el primero que tiene tapa (en el orden del registro); si ninguno tiene, el primero.
export const discoVisible = (bola) => bola.discos.find((d) => d.tapa_path) ?? bola.discos[0]

// Tapas que pasan por la batea: al azar del bombo (primero las que tienen tapa, que se ven mejor), sin repetir
// dos seguidas, y siempre termina en la elegida. Con un solo disco, solo la elegida. No cambia las chances:
// la elegida ya salió antes de animar.
export function secuenciaBatea(bombo, elegida, azar = azarSeguro, largo = 16) {
  if (bombo.length <= 1) return [elegida]
  const conTapa = bombo.filter((b) => b.discos.some((d) => d.tapa_path))
  const fuente = conTapa.length >= 2 ? conTapa : bombo
  // Se arma de atrás para adelante: cada una distinta de la que le sigue, empezando por la elegida.
  const previas = []
  let siguiente = elegida
  while (previas.length < largo - 1) {
    const candidatas = fuente.filter((b) => b !== siguiente)
    siguiente = candidatas[azar(candidatas.length)]
    previas.push(siguiente)
  }
  return [...previas.reverse(), elegida]
}

// Duración de cada caída: rápidas al principio y cada vez más lentas (de 60 a 400 ms).
export function tiemposBatea(caidas) {
  return Array.from({ length: caidas }, (_, i) => Math.round(60 + 340 * (caidas === 1 ? 1 : i / (caidas - 1)) ** 2.2))
}
