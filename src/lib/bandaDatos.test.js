import { describe, expect, it } from 'vitest'
import {
  camposCorregidos,
  codigoDePais,
  correccionesAlGuardar,
  datosVisibles,
  edicionDe,
  filaNueva,
  integrantesOrdenados,
  leerEdicion,
  leerPeriodos,
  leerRoles,
  lineaDeDatos,
  listaDePaises,
  nombrePais,
  textoPeriodos,
  tieneDatos,
} from './bandaDatos.js'

const cerati = { nombre: 'Gustavo Cerati', mbid: 'c', roles: ['voz', 'guitarra'], periodos: [{ inicio: 1982, fin: 1997, sigue: false }] }
const soda = { tipo: 'grupo', pais: 'AR', zona: 'Buenos Aires', inicio: 1982, fin: 1997, terminada: true, integrantes: [cerati] }

describe('datosVisibles', () => {
  it('sin datos ni correcciones, todo vacío', () => {
    const datos = datosVisibles({})
    expect(datos).toEqual({ tipo: null, pais: null, zona: null, inicio: null, fin: null, integrantes: [], terminada: false })
    expect(tieneDatos(datos)).toBe(false)
  })

  it('lo corregido gana, también corregido a vacío', () => {
    const datos = datosVisibles({ mb_datos: { ...soda, pais: 'US' }, correcciones: { pais: 'AR', zona: null } })
    expect(datos).toMatchObject({ pais: 'AR', zona: null, inicio: 1982, fin: 1997 })
  })

  it('"terminada" solo vale si el fin no se corrigió', () => {
    const mb = { inicio: 1995, fin: null, terminada: true }
    expect(datosVisibles({ mb_datos: mb }).terminada).toBe(true)
    expect(datosVisibles({ mb_datos: mb, correcciones: { fin: null } }).terminada).toBe(false)
  })
})

describe('lineaDeDatos', () => {
  it('tipo, origen en castellano y años', () => {
    expect(lineaDeDatos(datosVisibles({ mb_datos: soda }))).toBe('Grupo · Buenos Aires, Argentina · 1982–1997')
  })
  it('activa, separada sin fecha y solo con lo que hay', () => {
    expect(lineaDeDatos(datosVisibles({ mb_datos: { inicio: 1981 } }))).toBe('1981–hoy')
    expect(lineaDeDatos(datosVisibles({ mb_datos: { inicio: 1995, terminada: true } }))).toBe('1995–?')
    expect(lineaDeDatos(datosVisibles({ correcciones: { zona: 'Rosario', pais: 'AR', inicio: 1995 } }))).toBe('Rosario, Argentina · 1995–hoy')
    expect(lineaDeDatos(datosVisibles({ mb_datos: { tipo: 'solista', pais: 'AR' } }))).toBe('Solista · Argentina')
    expect(lineaDeDatos(datosVisibles({}))).toBe('')
  })
})

describe('países', () => {
  it('nombra en castellano y deja como está un código desconocido', () => {
    expect(nombrePais('US')).toBe('Estados Unidos')
    expect(nombrePais('QQ')).toBe('QQ')
    expect(nombrePais(null)).toBeNull()
    expect(nombrePais('Escocia')).toBe('Escocia')
  })
  it('el código a partir del nombre escrito; si no es un país de la lista, el texto', () => {
    expect(codigoDePais(' argentina ')).toBe('AR')
    expect(codigoDePais('Mexico')).toBe('MX')
    expect(codigoDePais('Escocia')).toBe('Escocia')
    expect(codigoDePais('')).toBeNull()
  })
  it('la lista para elegir tiene los países por nombre, sin la Unión Europea', () => {
    const lista = listaDePaises()
    expect(lista.find((p) => p.codigo === 'AR')?.nombre).toBe('Argentina')
    expect(lista.some((p) => p.codigo === 'EU')).toBe(false)
    expect(lista.length).toBeGreaterThan(200)
  })
})

describe('integrantes', () => {
  it('los años de cada uno', () => {
    expect(textoPeriodos([{ inicio: 1983, fin: 1990 }, { inicio: 2004, fin: null, sigue: true }])).toBe('1983–1990, 2004–hoy')
    expect(textoPeriodos([{ inicio: null, fin: null, sigue: true }])).toBe('')
  })
  it('los actuales primero, después por año de entrada', () => {
    const lista = [
      { nombre: 'B', periodos: [{ inicio: 1983, fin: 1990 }] },
      { nombre: 'C', periodos: [{ inicio: 2010, sigue: true }] },
      { nombre: 'A', periodos: [{ inicio: 1981, fin: 2002 }] },
    ]
    expect(integrantesOrdenados(lista).map((i) => i.nombre)).toEqual(['C', 'A', 'B'])
  })
})

describe('edición', () => {
  it('lee los años escritos a mano', () => {
    expect(leerPeriodos('1983–1990, 2004-hoy')).toEqual({
      periodos: [
        { inicio: 1983, fin: 1990, sigue: false },
        { inicio: 2004, fin: null, sigue: true },
      ],
    })
    expect(leerPeriodos('1995')).toEqual({ periodos: [{ inicio: 1995, fin: 1995, sigue: false }] })
    expect(leerPeriodos('1995 -')).toEqual({ periodos: [{ inicio: 1995, fin: null, sigue: true }] })
    expect(leerPeriodos('')).toEqual({ periodos: [] })
    expect(leerPeriodos('1995–?')).toEqual({ periodos: [{ inicio: 1995, fin: null, sigue: false }] })
    expect(leerPeriodos('hasta 1997')).toEqual({ periodos: [{ inicio: null, fin: 1997, sigue: false }] })
    expect(leerPeriodos('los 80').error).toMatch(/los 80/)
    expect(leerPeriodos('1990–1980').error).toMatch(/anterior/)
  })
  it('lee los roles separados por coma', () => {
    expect(leerRoles(' voz, guitarra ,, ')).toEqual(['voz', 'guitarra'])
  })
})

describe('correccionesAlGuardar', () => {
  const valores = (cambios = {}) => ({ tipo: 'grupo', pais: 'AR', zona: 'Buenos Aires', inicio: 1982, fin: 1997, integrantes: [cerati], ...cambios })

  it('sin cambios no corrige nada', () => {
    expect(correccionesAlGuardar(soda, valores())).toEqual({})
  })
  it('solo lo que difiere de MusicBrainz', () => {
    expect(correccionesAlGuardar(soda, valores({ pais: 'UY' }))).toEqual({ pais: 'UY' })
  })
  it('vaciar un dato que MusicBrainz tiene es corregirlo a vacío; vaciar uno que no tiene, no', () => {
    expect(correccionesAlGuardar(soda, valores({ zona: '  ' }))).toEqual({ zona: null })
    expect(correccionesAlGuardar({ ...soda, zona: null }, valores({ zona: '' }))).toEqual({})
  })
  it('volver al valor de MusicBrainz saca la corrección', () => {
    expect(correccionesAlGuardar(soda, valores({ pais: 'AR' }))).toEqual({})
  })
  it('la lista de integrantes se corrige entera', () => {
    const zeta = { nombre: 'Zeta Bosio', roles: ['bajo'], periodos: [{ inicio: 1982, fin: 1997, sigue: false }] }
    expect(correccionesAlGuardar(soda, valores({ integrantes: [cerati, zeta] })).integrantes).toEqual([cerati, { ...zeta, mbid: null }])
  })
  it('sin MusicBrainz, todo lo cargado es corrección', () => {
    expect(correccionesAlGuardar(null, { tipo: null, pais: 'AR', zona: 'Rosario', inicio: 1995, fin: null, integrantes: [] })).toEqual({
      pais: 'AR',
      zona: 'Rosario',
      inicio: 1995,
    })
  })
})

describe('formulario', () => {
  const deMb = edicionDe(datosVisibles({ mb_datos: soda }))

  it('pasa los datos a texto', () => {
    expect(deMb).toMatchObject({ tipo: 'grupo', zona: 'Buenos Aires', pais: 'Argentina', inicio: '1982', fin: '1997' })
    expect(deMb.integrantes[0]).toMatchObject({ nombre: 'Gustavo Cerati', roles: 'voz, guitarra', anios: '1982–1997' })
  })

  it('marca como corregido lo que no dice lo mismo que MusicBrainz', () => {
    expect(camposCorregidos(deMb, deMb).size).toBe(0)
    expect([...camposCorregidos({ ...deMb, pais: 'argentina ', zona: 'Rosario' }, deMb)]).toEqual(['zona'])
    // Una fila vacía recién agregada no cuenta.
    expect(camposCorregidos({ ...deMb, integrantes: [...deMb.integrantes, filaNueva()] }, deMb).size).toBe(0)
    expect([...camposCorregidos({ ...deMb, integrantes: [] }, deMb)]).toEqual(['integrantes'])
  })

  it('sin tocar nada, no corrige nada (los integrantes quedan como los trajo MusicBrainz)', () => {
    const { valores } = leerEdicion(deMb, soda)
    expect(correccionesAlGuardar(soda, valores)).toEqual({})
  })

  it('lee lo escrito y avisa lo que no entiende', () => {
    const conZeta = { ...deMb, pais: 'uruguay', fin: '', integrantes: [...deMb.integrantes, { ...filaNueva(), nombre: 'Zeta Bosio', roles: 'bajo', anios: '1982–1997' }] }
    expect(correccionesAlGuardar(soda, leerEdicion(conZeta, soda).valores)).toMatchObject({ pais: 'UY', fin: null, integrantes: [cerati, { nombre: 'Zeta Bosio' }] })
    expect(leerEdicion({ ...deMb, inicio: '82' }, soda).error).toMatch(/Desde/)
    expect(leerEdicion({ ...deMb, inicio: '1999' }, soda).error).toMatch(/anterior/)
    expect(leerEdicion({ ...deMb, integrantes: [{ ...filaNueva(), roles: 'voz' }] }, soda).error).toMatch(/nombre/)
    expect(leerEdicion({ ...deMb, integrantes: [{ ...filaNueva(), nombre: 'X', anios: 'los 80' }] }, soda).error).toMatch(/^X: /)
  })

  it('una banda sin enlazar carga todo a mano', () => {
    const edicion = { ...edicionDe(datosVisibles({})), zona: 'Rosario', pais: 'Argentina', inicio: '1995' }
    expect(correccionesAlGuardar(null, leerEdicion(edicion, null).valores)).toEqual({ zona: 'Rosario', pais: 'AR', inicio: 1995 })
  })
})
