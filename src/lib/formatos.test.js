import { describe, expect, it } from 'vitest'
import {
  FORMATOS,
  ORDEN,
  PESTANAS,
  cantidadDe,
  contarPorPestana,
  etiquetaDe,
  esFormato,
  formatoDeAlias,
  formatosConDiscos,
  formatosDePestana,
  nombre,
  ordenFormato,
  pestanaDe,
  pestanaDeSlug,
  pestanaVigente,
  pestanasVisibles,
  singular,
  slugDeFormato,
  slugDePestana,
  textoDePestana,
} from './formatos.js'

describe('registro de formatos', () => {
  it('cada formato está en el orden y en una pestaña que lo lista', () => {
    expect([...ORDEN].sort()).toEqual(Object.keys(FORMATOS).sort())
    for (const f of ORDEN) expect(formatosDePestana(pestanaDe(f))).toContain(f)
  })

  it('cada pestaña vuelve a sí misma desde su slug: la ruta de la ficha de una banda depende de esto', () => {
    for (const p of Object.keys(PESTANAS)) expect(pestanaDeSlug(slugDePestana(p))).toBe(p)
    expect(pestanaDeSlug('banda')).toBeNull()
  })

  it('nombres y slugs de vinilo y CD', () => {
    expect(nombre('vinilo')).toBe('Vinilos')
    expect(singular('cd')).toBe('CD')
    expect(slugDeFormato('vinilo')).toBe('vinilos')
    expect(slugDeFormato('cd')).toBe('cd')
    expect(esFormato('cd')).toBe(true)
    expect(esFormato('todos')).toBe(false)
    expect(esFormato('toString')).toBe(false)
  })

  it('cantidades dentro de una frase', () => {
    expect(cantidadDe(1, 'vinilo')).toBe('1 vinilo')
    expect(cantidadDe(8, 'vinilo')).toBe('8 vinilos')
    expect(cantidadDe(5, 'cd')).toBe('5 CDs')
    expect(cantidadDe(2, 'cassette')).toBe('2 cassettes')
  })

  it('como opción de un selector', () => {
    expect(etiquetaDe('vinilo')).toBe('Vinilo')
    expect(etiquetaDe('cd')).toBe('CD')
    expect(etiquetaDe('cassette')).toBe('Cassette')
  })

  it('ordena con el vinilo primero', () => {
    expect(['cassette', 'cd', 'vinilo'].sort(ordenFormato)).toEqual(['vinilo', 'cd', 'cassette'])
  })

  it('una pestaña de un solo formato se nombra con ese formato en una frase', () => {
    expect(textoDePestana('cd')).toBe('CD')
    expect(textoDePestana('vinilo')).toBe('vinilo')
  })
})

describe('pestañas', () => {
  const discos = [{ formato: 'vinilo' }, { formato: 'vinilo' }, { formato: 'cd' }]

  it('cuenta los discos de cada pestaña', () => {
    expect(contarPorPestana(discos)).toEqual({ vinilo: 2, cd: 1, otros: 0 })
    expect(contarPorPestana([...discos, { formato: 'cassette' }])).toEqual({ vinilo: 2, cd: 1, otros: 1 })
  })

  it('las pestañas fijas se muestran aunque no tengan discos', () => {
    expect(pestanasVisibles({ vinilo: 0, cd: 0, otros: 0 })).toEqual(['vinilo', 'cd'])
    expect(pestanaVigente('cd', { vinilo: 0, cd: 0, otros: 0 })).toBe('cd')
  })

  it('Otros aparece solo con un cassette, y si se vacía se abre en Vinilos', () => {
    expect(pestanasVisibles({ vinilo: 3, cd: 2, otros: 1 })).toEqual(['vinilo', 'cd', 'otros'])
    expect(pestanaVigente('otros', { vinilo: 3, cd: 2, otros: 1 })).toBe('otros')
    expect(pestanaVigente('otros', { vinilo: 3, cd: 2, otros: 0 })).toBe('vinilo')
  })

  it('el cassette va en Otros, con su ruta', () => {
    expect(pestanaDe('cassette')).toBe('otros')
    expect(slugDeFormato('cassette')).toBe('otros')
    expect(pestanaDeSlug('otros')).toBe('otros')
  })

  it('una pestaña de varios formatos se nombra por el formato si las coincidencias son de uno solo', () => {
    expect(textoDePestana('otros')).toBe('cassette')
    expect(textoDePestana('otros', ['cassette'])).toBe('cassette')
  })

  it('una pestaña desconocida cae en Vinilos', () => {
    expect(pestanaVigente('dvd', { vinilo: 1, cd: 1 })).toBe('vinilo')
  })

  it('los formatos para elegir en un filtro: Cassettes solo si hay alguno', () => {
    expect(formatosConDiscos([])).toEqual(['vinilo', 'cd'])
    expect(formatosConDiscos([{ formato: 'cassette' }])).toEqual(['vinilo', 'cd', 'cassette'])
  })
})

describe('formatoDeAlias', () => {
  it('reconoce los alias sin mayúsculas ni tildes', () => {
    expect(formatoDeAlias('LP')).toBe('vinilo')
    expect(formatoDeAlias(' Vinilo ')).toBe('vinilo')
    expect(formatoDeAlias('c')).toBe('cd')
    expect(formatoDeAlias('dvd')).toBeNull()
    expect(formatoDeAlias(undefined)).toBeNull()
  })
})
