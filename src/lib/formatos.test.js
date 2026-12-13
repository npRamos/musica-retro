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
  })

  it('como opción de un selector', () => {
    expect(etiquetaDe('vinilo')).toBe('Vinilo')
    expect(etiquetaDe('cd')).toBe('CD')
  })

  it('ordena con el vinilo primero', () => {
    expect(['cd', 'vinilo'].sort(ordenFormato)).toEqual(['vinilo', 'cd'])
  })

  it('una pestaña de un solo formato se nombra con ese formato en una frase', () => {
    expect(textoDePestana('cd')).toBe('CD')
    expect(textoDePestana('vinilo')).toBe('vinilo')
  })
})

describe('pestañas', () => {
  const discos = [{ formato: 'vinilo' }, { formato: 'vinilo' }, { formato: 'cd' }]

  it('cuenta los discos de cada pestaña', () => {
    expect(contarPorPestana(discos)).toEqual({ vinilo: 2, cd: 1 })
  })

  it('las pestañas fijas se muestran aunque no tengan discos', () => {
    expect(pestanasVisibles({ vinilo: 0, cd: 0 })).toEqual(['vinilo', 'cd'])
    expect(pestanaVigente('cd', { vinilo: 0, cd: 0 })).toBe('cd')
  })

  it('una pestaña desconocida cae en Vinilos', () => {
    expect(pestanaVigente('dvd', { vinilo: 1, cd: 1 })).toBe('vinilo')
  })

  it('los formatos para elegir en un filtro', () => {
    expect(formatosConDiscos([])).toEqual(['vinilo', 'cd'])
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
