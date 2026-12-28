import { describe, expect, it } from 'vitest'
import { hayCambios, imagenAMano } from './cambios.js'

const FOTO = { foto: 1 }
const TAPA_MB = { foto: 'mb' }
const inicial = { banda: 'Sumo', titulo: '', formato: 'cd', copias: 1, estado: ['rayado', 'caja_rota'], tapa: undefined }

describe('hayCambios', () => {
  it('sin tocar nada, no hay', () => {
    expect(hayCambios(inicial, { ...inicial })).toBe(false)
  })
  it('los datos precargados no cuentan: son lo que había al abrir', () => {
    const deUnDeseado = { ...inicial, titulo: 'Llegando los monos', anio: '1986', disco: 'rg-1' }
    expect(hayCambios(deUnDeseado, { ...deUnDeseado })).toBe(false)
  })
  it('detecta un campo tocado', () => {
    expect(hayCambios(inicial, { ...inicial, titulo: 'After chabón' })).toBe(true)
    expect(hayCambios(inicial, { ...inicial, copias: 2 })).toBe(true)
    expect(hayCambios(inicial, { ...inicial, estado: ['rayado'] })).toBe(true)
  })
  it('un cambio deshecho no cuenta', () => {
    expect(hayCambios(inicial, { ...inicial, banda: 'Sumo ' })).toBe(false)
    expect(hayCambios(inicial, { ...inicial, estado: ['caja_rota', 'rayado'] })).toBe(false)
  })
})

describe('imagenAMano', () => {
  const conTapa = (...args) => hayCambios(inicial, { ...inicial, tapa: imagenAMano(...args) })

  it('la que completa MusicBrainz no cuenta', () => {
    expect(conTapa(false, TAPA_MB, TAPA_MB)).toBe(false)
  })
  it('la elegida a mano cuenta', () => {
    expect(conTapa(true, FOTO, undefined)).toBe(true)
  })
  it('quitar la que tenía el disco, o la de MusicBrainz, cuenta', () => {
    expect(conTapa(true, null, undefined)).toBe(true)
    expect(conTapa(true, undefined, TAPA_MB)).toBe(true)
  })
  it('elegir una y quitarla deja todo como estaba', () => {
    expect(conTapa(true, undefined, undefined)).toBe(false)
  })
})
