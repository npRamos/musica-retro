import { describe, expect, it } from 'vitest'
import {
  armarBombo,
  cambiarFiltros,
  claveFiltros,
  contarGeneros,
  discoVisible,
  elegir,
  empezarDeNuevo,
  formatosSorteo,
  leerFiltros,
  nuevaVisita,
  ordenarChips,
  rondaDe,
  sacar,
  secuenciaBatea,
  tiemposBatea,
} from './sorteo.js'

const bandas = [
  { id: 'meg', nombre: 'Megadeth', generos: ['thrash metal', 'heavy metal', 'speed metal'] },
  { id: 'sod', nombre: 'Soda Stereo', generos: ['new wave', 'pop rock'] },
  { id: 'sum', nombre: 'Sumo', generos: [] },
]
const bandasPorId = new Map(bandas.map((b) => [b.id, b]))
const disco = (id, banda_id, titulo, formato, copias = 1) => ({ id, banda_id, titulo, titulo_norm: titulo.toLowerCase(), formato, copias })
const discos = [
  disco('1', 'meg', 'Rust in Peace', 'cd'),
  disco('2', 'meg', 'Peace Sells', 'vinilo', 3),
  disco('3', 'sod', 'Signos', 'cd'),
  disco('4', 'sod', 'Signos', 'vinilo'),
  disco('5', 'sum', 'Llegando los Monos', 'vinilo'),
]
const titulos = (bolas) => bolas.map((b) => b.discos[0].titulo).sort()

describe('armarBombo', () => {
  it('con Todos, un mismo título en vinilo y CD es una sola bola, con el vinilo primero', () => {
    const bombo = armarBombo(discos, bandasPorId)
    expect(bombo).toHaveLength(4)
    const signos = bombo.find((b) => b.discos[0].titulo === 'Signos')
    expect(signos.discos.map((d) => d.formato)).toEqual(['vinilo', 'cd'])
  })

  it('las copias no cuentan', () => {
    expect(armarBombo(discos, bandasPorId).filter((b) => b.discos[0].titulo === 'Peace Sells')).toHaveLength(1)
  })

  it('filtra por formato', () => {
    expect(titulos(armarBombo(discos, bandasPorId, { formato: 'cd' }))).toEqual(['Rust in Peace', 'Signos'])
    expect(titulos(armarBombo(discos, bandasPorId, { formato: 'vinilo' }))).toEqual(['Llegando los Monos', 'Peace Sells', 'Signos'])
  })

  it('con varios géneros entra la banda que tenga alguno, sin importar cómo están escritos', () => {
    expect(titulos(armarBombo(discos, bandasPorId, { generos: ['Speed Metal', 'pop rock'] }))).toEqual(['Peace Sells', 'Rust in Peace', 'Signos'])
  })

  it('con géneros elegidos, las bandas sin géneros quedan afuera', () => {
    expect(titulos(armarBombo(discos, bandasPorId, { formato: 'vinilo', generos: ['thrash metal'] }))).toEqual(['Peace Sells'])
  })
})

describe('contarGeneros', () => {
  it('cuenta bolas por género en el formato, del más usado al menos usado', () => {
    const { generos, sinGenero } = contarGeneros(discos, bandasPorId, 'todos')
    expect(generos.slice(0, 3)).toEqual([
      { nombre: 'heavy metal', cantidad: 2 },
      { nombre: 'speed metal', cantidad: 2 },
      { nombre: 'thrash metal', cantidad: 2 },
    ])
    expect(generos.find((g) => g.nombre === 'new wave').cantidad).toBe(1)
    expect(sinGenero).toBe(1)
  })

  it('solo ofrece los géneros de las bandas con discos en ese formato', () => {
    const { generos, sinGenero } = contarGeneros(discos, bandasPorId, 'cd')
    expect(generos.map((g) => g.nombre)).toContain('pop rock')
    expect(sinGenero).toBe(0)
  })
})

describe('elegir', () => {
  const bombo = armarBombo(discos, bandasPorId)

  it('elige con el azar entre las que no salieron', () => {
    const salidas = new Set([bombo[0].clave])
    expect(elegir(bombo, salidas, () => 0)).toBe(bombo[1])
    expect(elegir(bombo, salidas, (n) => n - 1)).toBe(bombo.at(-1))
  })

  it('devuelve null cuando ya salieron todas', () => {
    expect(elegir(bombo, new Set(bombo.map((b) => b.clave)))).toBeNull()
  })

  it('con el azar por defecto devuelve alguna bola', () => {
    expect(bombo).toContain(elegir(bombo))
  })
})

describe('ronda', () => {
  const bombo = armarBombo(discos, bandasPorId, { formato: 'cd' })
  const filtros = claveFiltros('cd', [])

  it('no repite hasta agotar y después se puede empezar de nuevo', () => {
    empezarDeNuevo(filtros)
    const primera = sacar(bombo, filtros)
    const segunda = sacar(bombo, filtros)
    expect(segunda).not.toBe(primera)
    expect(sacar(bombo, filtros)).toBeNull()
    expect(rondaDe(filtros).agotada).toBe(true)
    empezarDeNuevo(filtros)
    expect(rondaDe(filtros).salidas.size).toBe(0)
    expect(sacar(bombo, filtros)).not.toBeNull()
  })

  it('se conserva con los mismos filtros (ir al detalle y volver)', () => {
    empezarDeNuevo(filtros)
    const bola = sacar(bombo, filtros)
    expect(rondaDe(filtros).actual).toBe(bola.clave)
    expect(rondaDe(filtros).salidas.has(bola.clave)).toBe(true)
  })

  it('cambiar los filtros empieza de cero', () => {
    sacar(bombo, filtros)
    const otra = rondaDe(claveFiltros('vinilo', []))
    expect(otra.salidas.size).toBe(0)
    expect(otra.actual).toBeNull()
  })

  it('la clave no depende del orden ni de cómo están escritos los géneros', () => {
    expect(claveFiltros('todos', ['Thrash Metal', 'pop rock'])).toBe(claveFiltros('todos', ['pop rock', 'thrash metal']))
  })
})

describe('formatosSorteo', () => {
  it('Todos, Vinilos y CDs; Cassettes solo si hay alguno', () => {
    expect(formatosSorteo(discos)).toEqual({ todos: 'Todos', vinilo: 'Vinilos', cd: 'CDs' })
    const conCassette = [...discos, disco('6', 'sum', 'Divididos por la felicidad', 'cassette')]
    expect(Object.keys(formatosSorteo(conCassette))).toEqual(['todos', 'vinilo', 'cd', 'cassette'])
    expect(armarBombo(conCassette, bandasPorId, { formato: 'cassette' }).map((b) => b.discos[0].id)).toEqual(['6'])
  })

  it('un título en vinilo y cassette es una bola, con el vinilo primero', () => {
    const conCassette = [...discos, disco('7', 'sum', 'Llegando los Monos', 'cassette')]
    const bola = armarBombo(conCassette, bandasPorId).find((b) => b.discos[0].titulo === 'Llegando los Monos')
    expect(bola.discos.map((d) => d.formato)).toEqual(['vinilo', 'cassette'])
  })
})

describe('filtros de la visita', () => {
  it('arrancan en Todos y sin géneros', () => {
    nuevaVisita()
    expect(leerFiltros()).toEqual({ formato: 'todos', generos: [] })
  })

  it('se mantienen al cambiar una parte', () => {
    nuevaVisita()
    cambiarFiltros({ formato: 'cd' })
    cambiarFiltros({ generos: ['thrash metal'] })
    expect(leerFiltros()).toEqual({ formato: 'cd', generos: ['thrash metal'] })
  })

  it('nuevaVisita los limpia', () => {
    cambiarFiltros({ formato: 'vinilo', generos: ['new wave'] })
    nuevaVisita()
    expect(leerFiltros()).toEqual({ formato: 'todos', generos: [] })
  })

  it('al limpiarlos, la ronda empieza de cero', () => {
    nuevaVisita()
    const { formato, generos } = cambiarFiltros({ formato: 'cd', generos: ['thrash metal'] })
    const conFiltros = claveFiltros(formato, generos)
    empezarDeNuevo(conFiltros)
    sacar(armarBombo(discos, bandasPorId, { formato, generos }), conFiltros)
    expect(rondaDe(conFiltros).actual).not.toBeNull()
    nuevaVisita()
    const limpia = rondaDe(claveFiltros(leerFiltros().formato, leerFiltros().generos))
    expect(limpia.salidas.size).toBe(0)
    expect(limpia.actual).toBeNull()
  })
})

describe('ordenarChips', () => {
  const generos = (...nombres) => nombres.map((nombre, i) => ({ nombre, cantidad: 100 - i }))
  const nombres = (chips) => chips.map((g) => g.nombre)
  const veinte = generos(...Array.from({ length: 20 }, (_, i) => `g${i + 1}`))

  it('sin elegidos, los primeros por cantidad', () => {
    expect(nombres(ordenarChips(veinte, [], 8))).toEqual(['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'])
  })

  it('un elegido fuera de los primeros va al principio', () => {
    expect(nombres(ordenarChips(veinte, ['g15'], 8))).toEqual(['g15', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'])
  })

  it('los elegidos van en su orden por cantidad, sin importar cómo están escritos', () => {
    expect(nombres(ordenarChips(veinte, ['G12', 'g3'], 4))).toEqual(['g3', 'g12', 'g1', 'g2'])
  })

  it('con más elegidos que lugares, se ven todos los elegidos', () => {
    const elegidos = ['g2', 'g4', 'g6', 'g8', 'g10', 'g12', 'g14', 'g16', 'g18']
    expect(nombres(ordenarChips(veinte, elegidos, 8))).toEqual(elegidos)
  })

  it('con pocos géneros, todos', () => {
    expect(nombres(ordenarChips(generos('a', 'b', 'c'), ['c'], 8))).toEqual(['c', 'a', 'b'])
  })
})

describe('batea', () => {
  const conTapas = discos.map((d) => (d.id === '5' ? d : { ...d, tapa_path: `tapas/${d.id}.webp` }))
  const bombo = armarBombo(conTapas, bandasPorId)
  const elegida = bombo.find((b) => b.discos[0].titulo === 'Llegando los Monos') // la única sin tapa

  it('termina siempre en la elegida y tiene el largo pedido', () => {
    const secuencia = secuenciaBatea(bombo, elegida, undefined, 16)
    expect(secuencia).toHaveLength(16)
    expect(secuencia.at(-1)).toBe(elegida)
  })

  it('nunca repite dos seguidas', () => {
    for (let vez = 0; vez < 20; vez++) {
      const secuencia = secuenciaBatea(bombo, elegida)
      secuencia.slice(1).forEach((b, i) => expect(b).not.toBe(secuencia[i]))
    }
  })

  it('antes de la elegida pasan las que tienen tapa', () => {
    expect(secuenciaBatea(bombo, elegida).slice(0, -1).every((b) => b.discos.some((d) => d.tapa_path))).toBe(true)
  })

  it('con dos discos alterna, y con uno solo va directo a la elegida', () => {
    const dos = armarBombo(conTapas, bandasPorId, { formato: 'cd' })
    const secuencia = secuenciaBatea(dos, dos[0], undefined, 5)
    expect(secuencia).toEqual([dos[0], dos[1], dos[0], dos[1], dos[0]])
    expect(secuenciaBatea([elegida], elegida)).toEqual([elegida])
  })

  it('muestra el disco con tapa, el vinilo primero', () => {
    const signos = bombo.find((b) => b.discos[0].titulo === 'Signos')
    expect(discoVisible(signos).formato).toBe('vinilo')
    expect(discoVisible(elegida).id).toBe('5')
  })

  it('las caídas frenan y suman entre 2,2 y 3 segundos', () => {
    const tiempos = tiemposBatea(15)
    expect(tiempos[0]).toBe(60)
    expect(tiempos.at(-1)).toBe(400)
    tiempos.slice(1).forEach((t, i) => expect(t).toBeGreaterThanOrEqual(tiempos[i]))
    const total = tiempos.reduce((a, b) => a + b, 0)
    expect(total).toBeGreaterThan(2200)
    expect(total).toBeLessThan(3000)
    expect(tiemposBatea(0)).toEqual([])
  })
})
