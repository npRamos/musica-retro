import { describe, expect, it } from 'vitest'
import { agruparPorGenero, bandasDeFormato, filtrarPorGenero, ordenarBandas, ordenarDiscos, titulosDeBanda } from './catalogo.js'
import { discosEnEstante, formatosMezclados, lomosDeDiscos, lomosDeFicha, marcasDeGuia, secuenciaEstante } from './estante.js'
import { criterioDe } from './indice.js'

const bandas = [
  { id: 'dio', nombre: 'Dio', generos: ['heavy metal'] },
  { id: 'mega', nombre: 'Megadeth', generos: ['thrash metal', 'heavy metal'] },
  { id: 'soda', nombre: 'Soda Stereo', generos: ['rock'] },
]
const bandasPorId = new Map(bandas.map((b) => [b.id, b]))
const discos = [
  { id: 'last', banda_id: 'dio', titulo: 'The Last in Line', anio: 1984, formato: 'vinilo', fecha_carga: '2026-11-03T12:00:00Z' },
  { id: 'holy', banda_id: 'dio', titulo: 'Holy Diver', anio: 1983, formato: 'vinilo', fecha_carga: '2026-11-20T12:00:00Z' },
  { id: 'rust', banda_id: 'mega', titulo: 'Rust in Peace', anio: 1990, formato: 'vinilo', fecha_carga: '2026-12-02T12:00:00Z' },
  { id: 'signos-v', banda_id: 'soda', titulo: 'Signos', titulo_norm: 'signos', anio: 1986, formato: 'vinilo', fecha_carga: '2026-10-10T12:00:00Z' },
  { id: 'signos-c', banda_id: 'soda', titulo: 'Signos', titulo_norm: 'signos', anio: 1986, formato: 'cd', fecha_carga: '2026-10-11T12:00:00Z' },
]

// Lo mismo que arma Inicio para la cuadrícula, y de ahí la secuencia del estante.
function estante({ agrupar = 'bandas', orden = 'az', filtro = [] } = {}) {
  const items = ordenarBandas(bandasDeFormato(bandas, discos, 'vinilo'), orden)
  const sonDiscos = agrupar === 'discos'
  const elementos = sonDiscos ? ordenarDiscos(discos.filter((d) => d.formato === 'vinilo'), orden, bandasPorId) : items
  const bandaDe = sonDiscos ? (d) => bandasPorId.get(d.banda_id) : (i) => i.banda
  const visibles = filtrarPorGenero(elementos, bandaDe, filtro)
  const secciones = agrupar === 'generos' ? agruparPorGenero(items) : []
  return secuenciaEstante({ elementos: visibles, secciones, sonDiscos, criterio: criterioDe(orden, agrupar), bandasPorId })
}

// 'D', 'holy', 'last', 'M', 'rust'… y un + delante del lomo que empieza otra banda pegado a la anterior.
const ver = (secuencia) => secuencia.map((e) => (e.tipo === 'separador' ? `[${e.marca}]` : `${e.nuevaBanda ? '+' : ''}${e.disco.id}`))

describe('secuenciaEstante', () => {
  it('por banda, A → Z: separador por letra y los discos de cada banda por año', () => {
    expect(ver(estante())).toEqual(['[D]', 'holy', 'last', '[M]', 'rust', '[S]', 'signos-v'])
  })

  it('por banda, Z → A', () => {
    expect(ver(estante({ orden: 'za' }))).toEqual(['[S]', 'signos-v', '[M]', 'rust', '[D]', 'holy', 'last'])
  })

  it('espacio angosto entre bandas del mismo tramo, no después de un separador', () => {
    const conDos = [...bandas, { id: 'dokken', nombre: 'Dokken', generos: [] }]
    const items = ordenarBandas(bandasDeFormato(conDos, [...discos, { id: 'tooth', banda_id: 'dokken', titulo: 'Tooth and Nail', formato: 'vinilo' }], 'vinilo'), 'az')
    const secuencia = secuenciaEstante({ elementos: items, sonDiscos: false, criterio: 'letra', bandasPorId })
    expect(ver(secuencia)).toEqual(['[D]', 'holy', 'last', '+tooth', '[M]', 'rust', '[S]', 'signos-v'])
  })

  it('por género: un disco aparece en cada género de su banda, con claves distintas', () => {
    const secuencia = estante({ agrupar: 'generos' })
    expect(ver(secuencia)).toEqual(['[heavy metal]', 'holy', 'last', '+rust', '[rock]', 'signos-v', '[thrash metal]', 'rust'])
    const claves = secuencia.map((e) => e.clave)
    expect(new Set(claves).size).toBe(claves.length)
    expect(discosEnEstante(secuencia)).toBe(4)
  })

  it('última compra: separadores por mes y el más reciente primero', () => {
    expect(ver(estante({ agrupar: 'discos', orden: 'reciente' }))).toEqual(['[dic 2026]', 'rust', '[nov 2026]', 'holy', 'last', '[oct 2026]', 'signos-v'])
  })

  it('todos los discos A → Z: por banda y año, sin espacios entre bandas', () => {
    expect(ver(estante({ agrupar: 'discos' }))).toEqual(['[D]', 'holy', 'last', '[M]', 'rust', '[S]', 'signos-v'])
  })

  it('con filtro de género: solo las bandas con ese género', () => {
    expect(ver(estante({ filtro: ['thrash metal'] }))).toEqual(['[M]', 'rust'])
    expect(ver(estante({ agrupar: 'discos', filtro: ['heavy metal'] }))).toEqual(['[D]', 'holy', 'last', '[M]', 'rust'])
  })

  it('vacío', () => {
    expect(secuenciaEstante({ elementos: [], sonDiscos: false, criterio: 'letra', bandasPorId })).toEqual([])
  })
})

describe('variantes sin separadores', () => {
  it('búsqueda: los resultados en su orden', () => {
    const resultados = ordenarDiscos([discos[2], discos[0]], 'az', bandasPorId)
    expect(ver(lomosDeDiscos(resultados, bandasPorId))).toEqual(['last', 'rust'])
    expect(lomosDeDiscos(resultados, bandasPorId)[1].banda.nombre).toBe('Megadeth')
  })

  it('ficha en "Todos": un título en los dos formatos tiene dos lomos juntos, el vinilo primero', () => {
    const secuencia = lomosDeFicha(titulosDeBanda(discos, 'soda', 'anio'), bandasPorId.get('soda'))
    expect(ver(secuencia)).toEqual(['signos-v', 'signos-c'])
    expect(formatosMezclados(secuencia)).toBe(true)
  })

  it('ficha con un formato', () => {
    const items = ordenarDiscos(discos.filter((d) => d.banda_id === 'dio'), 'anio').map((d) => ({ clave: d.id, discos: [d] }))
    const secuencia = lomosDeFicha(items, bandasPorId.get('dio'))
    expect(ver(secuencia)).toEqual(['holy', 'last'])
    expect(formatosMezclados(secuencia)).toBe(false)
  })
})

describe('marcasDeGuia', () => {
  it('las marcas en orden con el índice de su separador', () => {
    expect(marcasDeGuia(estante())).toEqual([
      { marca: 'D', indice: 0 },
      { marca: 'M', indice: 3 },
      { marca: 'S', indice: 5 },
    ])
  })
  it('sin separadores, ninguna', () => {
    expect(marcasDeGuia(lomosDeDiscos(discos, bandasPorId))).toEqual([])
  })
})
