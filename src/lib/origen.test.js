import { describe, expect, it } from 'vitest'
import { datosDeOrigen, leerOrigen, textoOrigen } from './origen.js'

describe('textoOrigen', () => {
  it('compra, regalo con y sin nombre, y sin origen', () => {
    expect(textoOrigen({ origen: 'compra' })).toBe('Compra')
    expect(textoOrigen({ origen: 'regalo', regalo_de: 'Juan' })).toBe('Regalo de Juan')
    expect(textoOrigen({ origen: 'regalo', regalo_de: null })).toBe('Regalo')
    expect(textoOrigen({})).toBe('')
  })
})

describe('datosDeOrigen', () => {
  it('quién lo regaló solo va con un regalo', () => {
    expect(datosDeOrigen('regalo', ' Juan ')).toEqual({ origen: 'regalo', regalo_de: 'Juan' })
    expect(datosDeOrigen('regalo', '  ')).toEqual({ origen: 'regalo', regalo_de: null })
    expect(datosDeOrigen('compra', 'Juan')).toEqual({ origen: 'compra', regalo_de: null })
    expect(datosDeOrigen(null, 'Juan')).toEqual({ origen: null, regalo_de: null })
  })
})

describe('leerOrigen', () => {
  it('sin distinguir mayúsculas; un nombre solo es un regalo', () => {
    expect(leerOrigen('COMPRA')).toEqual({ origen: 'compra', regalo_de: null })
    expect(leerOrigen('regalo', 'Juan')).toEqual({ origen: 'regalo', regalo_de: 'Juan' })
    expect(leerOrigen('', 'Juan')).toEqual({ origen: 'regalo', regalo_de: 'Juan' })
    expect(leerOrigen('')).toEqual({ origen: null, regalo_de: null })
  })
  it('inválidos, con motivo', () => {
    expect(leerOrigen('Canje').error).toMatch(/Canje/)
    expect(leerOrigen('Compra', 'Juan').error).toMatch(/Regalo de/)
    expect(leerOrigen('Regalo', 'x'.repeat(101)).error).toMatch(/100/)
  })
})
