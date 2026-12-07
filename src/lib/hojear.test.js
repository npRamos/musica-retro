import { describe, expect, it } from 'vitest'
import { ANGULO_BORDE, ANGULO_MAXIMO, ASOMA, SEPARACION_MINIMA, SEPARACION_TOQUE, VELOCIDAD_PLENA, aperturaDeVelocidad, primeroDesde, separacionPara, suavizar, transformarPieza } from './hojear.js'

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
  it('un dt negativo no se pasa de largo ni deja la apertura fuera de 0 a 1', () => {
    expect(suavizar(0, 0.8, -12)).toBe(0)
    expect(suavizar(0.5, 1, -30)).toBe(0.5)
  })
  it('con el tiempo llega al objetivo', () => {
    let a = 1
    for (let i = 0; i < 200; i++) a = suavizar(a, 0, 16)
    expect(a).toBeLessThan(0.001)
  })
})

describe('transformarPieza', () => {
  it('cerrado, todo plano', () => {
    const p = transformarPieza(-120, 400, { apertura: 0 })
    expect(p.angulo).toBe(0)
    expect(p.x).toBeCloseTo(0)
    expect(p.z).toBeCloseTo(0)
  })
  it('abierto: el del centro casi de frente y los de los bordes, menos, según dónde se ven ya separados', () => {
    expect(transformarPieza(0, 400, { apertura: 1 }).angulo).toBe(ANGULO_MAXIMO)
    // Con separación 3, un disco a 50 px se ve a 200 px: a media pantalla.
    const medio = transformarPieza(50, 400, { apertura: 1 }, 3)
    expect(medio.x).toBe(150)
    expect(medio.angulo).toBeCloseTo(ANGULO_MAXIMO * (1 - (1 - ANGULO_BORDE) / 2))
    expect(transformarPieza(-400, 400, { apertura: 1 }).angulo).toBeCloseTo(ANGULO_MAXIMO * ANGULO_BORDE)
    expect(transformarPieza(900, 400, { apertura: 1 }).angulo).toBeCloseTo(ANGULO_MAXIMO * ANGULO_BORDE)
  })
  it('las tapas miran al centro y los discos se alejan de él', () => {
    expect(transformarPieza(-100, 400, { apertura: 1 }).lado).toBe('derecha')
    expect(transformarPieza(100, 400, { apertura: 1 }).lado).toBe('izquierda')
    expect(transformarPieza(-100, 400, { apertura: 1 }).x).toBeLessThan(0)
    expect(transformarPieza(100, 400, { apertura: 1 }).x).toBeGreaterThan(0)
  })
  it('curva: los bordes más lejos que el centro, igual de los dos lados', () => {
    const centro = transformarPieza(0, 400, { apertura: 1 }).z
    const borde = transformarPieza(120, 400, { apertura: 1 }).z
    expect(borde).toBeLessThan(centro)
    expect(transformarPieza(-120, 400, { apertura: 1 }).z).toBeCloseTo(borde)
  })
  it('tocar solo separa, alrededor del dedo: no gira ni curva, y el de abajo del dedo no se mueve', () => {
    const p = transformarPieza(-30, 400, { toque: 1 }, 9)
    expect(p.x).toBeCloseTo(-30 * SEPARACION_TOQUE)
    expect(p.angulo).toBe(0)
    expect(p.z).toBeCloseTo(0)
    expect(transformarPieza(0, 400, { toque: 1 }, 9).x).toBeCloseTo(0)
  })
  it('deslizando con el dedo apoyado, se separa lo que más separe', () => {
    expect(transformarPieza(20, 400, { apertura: 1, toque: 1 }, 9).x).toBeCloseTo(180)
    expect(transformarPieza(20, 400, { apertura: 0.01, toque: 1 }, 9).x).toBeCloseTo(20 * SEPARACION_TOQUE)
  })
  it('la curva aparece enseguida al deslizar, aunque sea despacio', () => {
    // Sin separación, para comparar el mismo lugar: a un cuarto de la velocidad, ya la mitad de la curva.
    const lleno = transformarPieza(200, 400, { apertura: 1 }, 0).z
    expect(lleno).toBeLessThan(0)
    expect(transformarPieza(200, 400, { apertura: 0.25 }, 0).z / lleno).toBeCloseTo(0.5)
  })
  it('a medio abrir: gira la mitad, pero ya se separó más de la mitad', () => {
    expect(transformarPieza(0, 400, { apertura: 0.5 }).angulo).toBeCloseTo(ANGULO_MAXIMO / 2)
    const lleno = transformarPieza(20, 400, { apertura: 1 }, 4).x
    expect(transformarPieza(20, 400, { apertura: 0.25 }, 4).x).toBeCloseTo(lleno / 2)
    expect(transformarPieza(20, 400, { apertura: 0.5 }, 4).x).toBeGreaterThan(lleno * 0.7)
  })
})

describe('separacionPara', () => {
  it('con tapas grandes se separan más: entre vecinos queda ASOMA de tapa', () => {
    // Lomos cada 26 px y tapas de 520 px: 26 × (1 + s) = ASOMA × 520.
    expect(separacionPara(520, 26)).toBeCloseTo((ASOMA * 520) / 26 - 1)
    expect(separacionPara(520, 26)).toBeGreaterThan(separacionPara(260, 26))
  })
  it('con pocos discos, hasta una tapa entera si entran en la pantalla', () => {
    // 3 lomos cada 26 px, tapas de 260 px, pantalla de 844: sobra lugar para tapas enteras (26 × (1 + 9) = 260).
    expect(separacionPara(260, 26, { cantidad: 3, ancho: 844 })).toBeCloseTo(9)
    // Pantalla angosta: lo que entre, y nunca menos que ASOMA de tapa.
    expect(separacionPara(260, 26, { cantidad: 3, ancho: 500 })).toBeCloseTo(separacionPara(260, 26))
    // Muchos discos: ASOMA de tapa, como siempre.
    expect(separacionPara(260, 26, { cantidad: 300, ancho: 844 })).toBeCloseTo(separacionPara(260, 26))
  })
  it('nunca menos que el mínimo', () => {
    expect(separacionPara(60, 26)).toBe(SEPARACION_MINIMA)
    expect(separacionPara(300, 0)).toBe(SEPARACION_MINIMA)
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
