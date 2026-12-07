import { describe, expect, it } from 'vitest'
import { ANGULO_BORDE, ANGULO_MAXIMO, VELOCIDAD_PLENA, aperturaDeVelocidad, primeroDesde, suavizar, transformarPieza } from './hojear.js'

describe('aperturaDeVelocidad', () => {
  it('quieto, cerrado; más rápido, más abierto; tope en 1; igual para los dos lados', () => {
    expect(aperturaDeVelocidad(0)).toBe(0)
    expect(aperturaDeVelocidad(VELOCIDAD_PLENA / 4)).toBeCloseTo(0.25)
    expect(aperturaDeVelocidad(-VELOCIDAD_PLENA / 2)).toBeCloseTo(0.5)
    expect(aperturaDeVelocidad(VELOCIDAD_PLENA * 5)).toBe(1)
  })
})

describe('suavizar', () => {
  it('se acerca al objetivo sin pasarse, y abre más rápido de lo que cierra', () => {
    const abre = suavizar(0, 1, 16)
    const cierra = 1 - suavizar(1, 0, 16)
    expect(abre).toBeGreaterThan(0)
    expect(abre).toBeLessThan(1)
    expect(abre).toBeGreaterThan(cierra)
  })
  it('con el tiempo llega al objetivo', () => {
    let a = 1
    for (let i = 0; i < 200; i++) a = suavizar(a, 0, 16)
    expect(a).toBeLessThan(0.001)
  })
})

describe('transformarPieza', () => {
  it('cerrado, todo plano', () => {
    const p = transformarPieza(-120, 400, 0)
    expect(p.angulo).toBe(0)
    expect(p.x).toBeCloseTo(0)
    expect(p.z).toBeCloseTo(0)
  })
  it('abierto: el del centro casi de frente y los de los bordes, menos', () => {
    expect(transformarPieza(0, 400, 1).angulo).toBe(ANGULO_MAXIMO)
    expect(transformarPieza(-400, 400, 1).angulo).toBeCloseTo(ANGULO_MAXIMO * ANGULO_BORDE)
    expect(transformarPieza(200, 400, 1).angulo).toBeLessThan(ANGULO_MAXIMO)
    expect(transformarPieza(200, 400, 1).angulo).toBeGreaterThan(ANGULO_MAXIMO * ANGULO_BORDE)
    expect(transformarPieza(900, 400, 1).angulo).toBeCloseTo(ANGULO_MAXIMO * ANGULO_BORDE)
  })
  it('las tapas miran al centro y los discos se alejan de él', () => {
    expect(transformarPieza(-100, 400, 1).lado).toBe('derecha')
    expect(transformarPieza(100, 400, 1).lado).toBe('izquierda')
    expect(transformarPieza(-100, 400, 1).x).toBeLessThan(0)
    expect(transformarPieza(100, 400, 1).x).toBeGreaterThan(0)
  })
  it('curva: los bordes más lejos que el centro, igual de los dos lados', () => {
    const centro = transformarPieza(0, 400, 1).z
    const borde = transformarPieza(400, 400, 1).z
    expect(borde).toBeLessThan(centro)
    expect(transformarPieza(-400, 400, 1).z).toBeCloseTo(borde)
  })
  it('a medio abrir, a mitad de camino', () => {
    expect(transformarPieza(0, 400, 0.5).angulo).toBeCloseTo(ANGULO_MAXIMO / 2)
  })
})

describe('primeroDesde', () => {
  it('búsqueda binaria del primer borde >= x', () => {
    const bordes = [0, 26, 52, 88, 114]
    expect(primeroDesde(bordes, -5)).toBe(0)
    expect(primeroDesde(bordes, 26)).toBe(1)
    expect(primeroDesde(bordes, 60)).toBe(3)
    expect(primeroDesde(bordes, 500)).toBe(5)
    expect(primeroDesde([], 10)).toBe(0)
  })
})
