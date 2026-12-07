import { describe, expect, it } from 'vitest'
import { colorDeTexto, colorDominante, contraste } from './color.js'

// n píxeles de un color [r, g, b, a]
const pixeles = (...tramos) => Uint8ClampedArray.from(tramos.flatMap(([n, color]) => Array.from({ length: n }, () => color).flat()))
const transparente = [0, 0, 0, 0]

describe('colorDominante', () => {
  it('tapa blanca con un detalle chico: blanco', () => {
    expect(colorDominante(pixeles([90, [255, 255, 255, 255]], [10, [200, 20, 30, 255]]))).toBe('#ffffff')
  })
  it('tapa oscura: el oscuro', () => {
    expect(colorDominante(pixeles([70, [18, 16, 20, 255]], [30, [230, 220, 200, 255]]))).toBe('#121014')
  })
  it('dos colores: el que más ocupa, no el promedio', () => {
    expect(colorDominante(pixeles([40, [0, 0, 0, 255]], [60, [200, 30, 40, 255]]))).toBe('#c81e28')
  })
  it('promedia los píxeles parecidos del mismo bin', () => {
    expect(colorDominante(pixeles([1, [160, 32, 48, 255]], [1, [170, 40, 56, 255]]))).toBe('#a52434')
  })
  it('ignora lo transparente', () => {
    expect(colorDominante(pixeles([80, transparente], [20, [30, 60, 200, 255]]))).toBe('#1e3cc8')
  })
  it('imagen toda transparente: null', () => {
    expect(colorDominante(pixeles([50, transparente]))).toBeNull()
    expect(colorDominante(new Uint8ClampedArray())).toBeNull()
  })
})

describe('colorDeTexto', () => {
  it('sobre blanco, oscuro', () => {
    expect(colorDeTexto('#ffffff')).toBe('#141214')
  })
  it('sobre oscuro, blanco', () => {
    expect(colorDeTexto('#121014')).toBe('#ffffff')
    expect(colorDeTexto('#1e3cc8')).toBe('#ffffff')
  })
  it('siempre al menos 4,5:1, también en los tonos medios', () => {
    for (let v = 0; v < 256; v += 3) {
      for (const fondo of [`#${v.toString(16).padStart(2, '0').repeat(3)}`, `#${v.toString(16).padStart(2, '0')}4080`, '#8a8f98', '#9c5b3a']) {
        expect(contraste(fondo, colorDeTexto(fondo))).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
