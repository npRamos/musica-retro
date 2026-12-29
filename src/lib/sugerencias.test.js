import { describe, expect, it } from 'vitest'
import { siguienteOpcion } from './sugerencias.js'

const ids = ['a', 'b', 'c']

describe('siguienteOpcion', () => {
  it('sin marca, abajo va a la primera y arriba a la última', () => {
    expect(siguienteOpcion(ids, null, 'ArrowDown')).toBe('a')
    expect(siguienteOpcion(ids, null, 'ArrowUp')).toBe('c')
  })

  it('recorre en orden', () => {
    expect(siguienteOpcion(ids, 'a', 'ArrowDown')).toBe('b')
    expect(siguienteOpcion(ids, 'c', 'ArrowUp')).toBe('b')
  })

  it('da la vuelta en los extremos', () => {
    expect(siguienteOpcion(ids, 'c', 'ArrowDown')).toBe('a')
    expect(siguienteOpcion(ids, 'a', 'ArrowUp')).toBe('c')
  })

  it('si la marcada ya no está, empieza de nuevo', () => {
    expect(siguienteOpcion(ids, 'x', 'ArrowDown')).toBe('a')
    expect(siguienteOpcion(ids, 'x', 'ArrowUp')).toBe('c')
  })

  it('sin opciones no marca nada', () => {
    expect(siguienteOpcion([], null, 'ArrowDown')).toBeNull()
    expect(siguienteOpcion([], 'a', 'ArrowUp')).toBeNull()
  })
})
