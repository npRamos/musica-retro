import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contraste } from './color.js'

const css = readFileSync('src/index.css', 'utf8')

// Los colores (#rrggbb) y el brillo de un bloque de index.css. Cada tema define todos los suyos.
function tokens(selector) {
  const desde = css.indexOf(`${selector} {`)
  if (desde === -1) throw new Error(`No está ${selector} en index.css`)
  const bloque = css.slice(desde, css.indexOf('}', desde))
  return Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6}|\d+%);/g)].map(([, nombre, valor]) => [nombre, valor]))
}

// La luz del acento sobre el fondo, en su punto más fuerte (body::before).
function luz(acento, fondo, brillo) {
  const canal = (hex, i) => parseInt(hex.slice(i, i + 2), 16)
  const parte = parseInt(brillo, 10) / 100
  return `#${[1, 3, 5].map((i) => Math.round(canal(acento, i) * parte + canal(fondo, i) * (1 - parte)).toString(16).padStart(2, '0')).join('')}`
}

const TEMAS = {
  oscuro: ':root',
  'claro por el sistema': ':root:not([data-theme="oscuro"])',
  'claro elegido': ':root[data-theme="claro"]',
}

describe.each(Object.entries(TEMAS))('contraste en el tema %s', (_, selector) => {
  const t = tokens(selector)
  it.each(['violeta', 'rojo'])('las líneas tienen al menos 3:1 con el acento %s', (acento) => {
    for (const fondo of [t.fondo, t['superficie-solida'], luz(t[acento], t.fondo, t.brillo)]) {
      expect(contraste(t.control, fondo)).toBeGreaterThanOrEqual(3)
      expect(contraste(t[`${acento}-texto`], fondo)).toBeGreaterThanOrEqual(3)
    }
  })
  it.each(['violeta', 'rojo'])('los textos tienen al menos 4,5:1 con el acento %s', (acento) => {
    for (const fondo of [t.fondo, luz(t[acento], t.fondo, t.brillo)]) {
      for (const texto of ['texto', 'texto-suave', `${acento}-texto`]) expect(contraste(t[texto], fondo)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
