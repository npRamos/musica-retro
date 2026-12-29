import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TEMAS, acentoValido, esColor, mezclar, tonosDe, variablesDe } from './acento.js'
import { contraste } from './color.js'

const css = readFileSync('src/index.css', 'utf8')
const bloque = (selector) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)))

const EXTREMOS = ['#000000', '#ffffff', '#ffff00', '#0000ff', '#00ff00', '#ff0000', '#808080', '#0d0c0f', '#efe9dd']
const canales = ['00', '33', '66', '99', 'cc', 'ff']
const RECORRIDO = canales.flatMap((r) => canales.flatMap((g) => canales.map((b) => `#${r}${g}${b}`)))

describe('tonosDe', () => {
  it.each(Object.keys(TEMAS))('en el tema %s, cualquier color se lee', (tema) => {
    const { fondo, superficie, suave, control, brillo: maximo } = TEMAS[tema]
    for (const color of [...EXTREMOS, ...RECORRIDO]) {
      const { relleno, texto, sobre, brillo } = tonosDe(color)[tema]
      const luz = mezclar(relleno, fondo, brillo / 100)
      expect(brillo).toBeLessThanOrEqual(maximo)
      for (const f of [fondo, superficie, luz]) expect(contraste(texto, f), `${color} texto`).toBeGreaterThanOrEqual(4.5)
      expect(contraste(suave, luz), `${color} suave`).toBeGreaterThanOrEqual(4.5)
      expect(contraste(control, luz), `${color} control`).toBeGreaterThanOrEqual(3)
      expect(contraste(relleno, fondo), `${color} relleno`).toBeGreaterThanOrEqual(3)
      expect(contraste(sobre, relleno), `${color} sobre`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('al aclarar un azul oscuro sigue siendo azul, no gris', () => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(tonosDe('#0a0a50').oscuro.texto.slice(i, i + 2), 16))
    expect(b - Math.max(r, g)).toBeGreaterThan(80)
  })

  it('un color que ya se lee queda como se eligió', () => {
    expect(tonosDe('#2FBF71').oscuro).toMatchObject({ relleno: '#2fbf71', texto: '#2fbf71', brillo: 16 })
    expect(tonosDe('#14532d').claro).toMatchObject({ relleno: '#14532d', texto: '#14532d', brillo: 12 })
  })
})

describe('los colores de los temas', () => {
  it.each([
    ['oscuro', ':root'],
    ['claro', ':root:not([data-theme="oscuro"])'],
    ['claro', ':root[data-theme="claro"]'],
  ])('%s: son los de %s en index.css', (tema, selector) => {
    const { fondo, superficie, suave, control, brillo } = TEMAS[tema]
    for (const linea of [`--fondo: ${fondo};`, `--superficie-solida: ${superficie};`, `--texto-suave: ${suave};`, `--control: ${control};`, `--brillo: ${brillo}%;`])
      expect(bloque(selector)).toContain(linea)
  })

  it('index.css usa todas las variables del color propio', () => {
    for (const variable of Object.keys(variablesDe('#2fbf71'))) expect(css).toContain(`var(${variable})`)
  })
})

describe('acentoValido', () => {
  it('acepta los de la app y un color; lo demás es violeta', () => {
    expect(['rojo', 'violeta', '#12abEF'].map(acentoValido)).toEqual(['rojo', 'violeta', '#12abEF'])
    expect(['propio', '#123', 'red;', null, undefined, 7].map(acentoValido)).toEqual(Array(6).fill('violeta'))
    expect(esColor('#12abzz')).toBe(false)
  })
})
