import { describe, expect, it } from 'vitest'
import { buscarDeseados, motivoParaNoAgregar, ordenarDeseados, pendientesDeBanda, rutaCargar } from './deseados.js'

const porId = new Map([
  ['soda', { id: 'soda', nombre: 'Soda Stereo' }],
  ['sumo', { id: 'sumo', nombre: 'Sumo' }],
  ['acdc', { id: 'acdc', nombre: 'AC/DC' }],
])

describe('ordenarDeseados', () => {
  it('por banda y título, sin cambiar la lista original', () => {
    const lista = [
      { id: 1, banda_id: 'sumo', titulo: 'Divididos' },
      { id: 2, banda_id: 'soda', titulo: 'Signos' },
      { id: 3, banda_id: 'soda', titulo: 'Dynamo' },
      { id: 4, banda_id: 'acdc', titulo: 'Powerage' },
    ]
    expect(ordenarDeseados(lista, porId).map((d) => d.id)).toEqual([4, 3, 2, 1])
    expect(lista[0].id).toBe(1)
  })
  it('por disco, y si se repite el título, por banda', () => {
    const lista = [
      { id: 1, banda_id: 'sumo', titulo: 'En Vivo' },
      { id: 2, banda_id: 'soda', titulo: 'Signos' },
      { id: 3, banda_id: 'acdc', titulo: 'en vivo' },
      { id: 4, banda_id: 'sumo', titulo: 'Álbum' },
    ]
    expect(ordenarDeseados(lista, porId, 'titulo').map((d) => d.id)).toEqual([4, 3, 1, 2])
  })
  it('recientes: el último agregado primero, y los que no tienen fecha al final', () => {
    const lista = [
      { id: 1, banda_id: 'sumo', titulo: 'A', creado_en: '2026-11-10T10:00:00Z' },
      { id: 2, banda_id: 'soda', titulo: 'B' },
      { id: 3, banda_id: 'acdc', titulo: 'C', creado_en: '2026-12-01T10:00:00Z' },
    ]
    expect(ordenarDeseados(lista, porId, 'reciente').map((d) => d.id)).toEqual([3, 1, 2])
  })
  it('un orden desconocido cae en el de por defecto', () => {
    const lista = [{ id: 1, banda_id: 'sumo', titulo: 'A' }, { id: 2, banda_id: 'acdc', titulo: 'B' }]
    expect(ordenarDeseados(lista, porId, 'otro').map((d) => d.id)).toEqual([2, 1])
  })
})

describe('buscarDeseados', () => {
  const lista = [
    { id: 1, banda_id: 'soda', titulo: 'Canción Animal' },
    { id: 2, banda_id: 'soda', titulo: 'Signos' },
    { id: 3, banda_id: 'sumo', titulo: 'After Chabón' },
    { id: 4, banda_id: 'acdc', titulo: 'Powerage' },
  ]
  const ids = (texto) => buscarDeseados(lista, porId, texto).map((d) => d.id)
  it('por título o banda, sin importar tildes, mayúsculas ni espacios', () => {
    expect(ids('cancion  ANIMAL ')).toEqual([1])
    expect(ids('soda')).toEqual([1, 2])
    expect(ids('zzz')).toEqual([])
  })
  it('por banda y disco juntos, y sin los signos del nombre', () => {
    expect(ids('soda signos')).toEqual([2])
    expect(ids('signos soda')).toEqual([2])
    for (const texto of ['acdc', 'ac dc', 'ac/dc']) expect(ids(texto)).toEqual([4])
  })
  it('sin texto, todos', () => {
    expect(ids('  ')).toEqual([1, 2, 3, 4])
  })
})

describe('pendientesDeBanda', () => {
  const lista = [
    { id: 'vinilo', banda_id: 'soda', titulo: 'Signos', formato: 'vinilo', anio: 1986 },
    { id: 'cd', banda_id: 'soda', titulo: 'Dynamo', formato: 'cd', anio: 1992 },
    { id: 'libre', banda_id: 'soda', titulo: 'Sueño Stereo', formato: null, anio: 1995 },
    { id: 'sinAnio', banda_id: 'soda', titulo: 'Ruido Blanco', formato: null },
    { id: 'otra', banda_id: 'sumo', titulo: 'After Chabón', formato: 'cd' },
  ]
  it('con el formato de la pestaña o sin formato, por año', () => {
    expect(pendientesDeBanda(lista, 'soda', 'cd').map((d) => d.id)).toEqual(['cd', 'libre', 'sinAnio'])
    expect(pendientesDeBanda(lista, 'soda', 'vinilo').map((d) => d.id)).toEqual(['vinilo', 'libre', 'sinAnio'])
  })
  it('un deseado de otro formato no aparece', () => {
    expect(pendientesDeBanda(lista, 'sumo', 'vinilo')).toEqual([])
  })
  it('con todos, los de cualquier formato', () => {
    expect(pendientesDeBanda(lista, 'soda', 'todos').map((d) => d.id)).toEqual(['vinilo', 'cd', 'libre', 'sinAnio'])
    expect(pendientesDeBanda(lista, 'sumo', 'todos').map((d) => d.id)).toEqual(['otra'])
  })
})

describe('motivoParaNoAgregar', () => {
  const discos = [{ banda_id: 'soda', titulo: 'Signos', titulo_norm: 'signos', formato: 'cd' }]
  const deseados = [
    { banda_id: 'soda', titulo: 'Dynamo', titulo_norm: 'dynamo', formato: 'vinilo' },
    { banda_id: 'soda', titulo: 'Sueño Stereo', titulo_norm: 'sueno stereo', formato: null },
  ]
  const motivo = (titulo, formato) => motivoParaNoAgregar({ bandaId: 'soda', titulo, formato }, discos, deseados)

  it('ya lo tiene en ese formato o, sin formato, en cualquiera', () => {
    expect(motivo('signos', 'cd')).toBe('ya-lo-tenes')
    expect(motivo('Signos', null)).toBe('ya-lo-tenes')
  })
  it('lo tiene en otro formato: se puede agregar', () => {
    expect(motivo('Signos', 'vinilo')).toBeNull()
  })
  it('ya está en deseados con ese formato o sin formato', () => {
    expect(motivo('Dynamo', 'vinilo')).toBe('ya-esta')
    expect(motivo('Sueño Stereo', 'cd')).toBe('ya-esta')
  })
  it('en deseados con otro formato: se puede agregar', () => {
    expect(motivo('Dynamo', 'cd')).toBeNull()
    expect(motivo('Dynamo', null)).toBeNull()
  })
  it('banda nueva: nunca hay motivo', () => {
    expect(motivoParaNoAgregar({ bandaId: null, titulo: 'Signos', formato: 'cd' }, discos, deseados)).toBeNull()
  })
})

describe('rutaCargar', () => {
  it('lleva al alta con los datos, codificados, y el deseado', () => {
    const consulta = new URLSearchParams(rutaCargar({ id: 'x', titulo: 'Uno & Dos', formato: 'vinilo' }, { nombre: 'AC/DC' }).split('?')[1])
    expect(Object.fromEntries(consulta)).toEqual({ banda: 'AC/DC', titulo: 'Uno & Dos', deseado: 'x', formato: 'vinilo' })
  })
  it('sin formato, no lo manda', () => {
    expect(rutaCargar({ id: 'x', titulo: 'Signos', formato: null }, { nombre: 'Soda' })).not.toContain('formato')
  })
})
