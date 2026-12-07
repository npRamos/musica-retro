import { describe, expect, it } from 'vitest'
import { referenciaGuia, scrollParaReferencia } from './guia.js'

const medidas = { maximo: 5000, ancho: 800, margen: 16 }

describe('referenciaGuia', () => {
  it('al principio, el borde izquierdo (después del margen)', () => {
    expect(referenciaGuia(0, medidas)).toBe(16)
  })
  it('lejos de los extremos, el medio de la pantalla', () => {
    expect(referenciaGuia(2000, medidas)).toBe(2400)
  })
  it('al final, el borde derecho', () => {
    expect(referenciaGuia(5000, medidas)).toBe(5000 + 800 - 16)
  })
  it('crece con el scroll, sin saltos', () => {
    let anterior = -Infinity
    for (let s = 0; s <= 5000; s += 7) {
      const r = referenciaGuia(s, medidas)
      expect(r).toBeGreaterThan(anterior)
      if (s > 0) expect(r - anterior).toBeLessThan(7 * 2.1)
      anterior = r
    }
  })
  it('estante corto: manda el extremo más cercano', () => {
    const corto = { maximo: 300, ancho: 800, margen: 16 }
    expect(referenciaGuia(0, corto)).toBe(16)
    expect(referenciaGuia(300, corto)).toBe(300 + 800 - 16)
  })
})

describe('scrollParaReferencia', () => {
  it('lleva el principio del tramo al punto de referencia', () => {
    for (const x of [16, 200, 900, 3000, 5400, 5700]) {
      const s = scrollParaReferencia(x, medidas)
      expect(referenciaGuia(s, medidas)).toBeGreaterThan(x)
      expect(referenciaGuia(s, medidas)).toBeLessThan(x + 4)
    }
  })
  it('lo que no se puede alcanzar, al final', () => {
    expect(scrollParaReferencia(99999, medidas)).toBe(5000)
  })
})
