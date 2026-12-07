import { describe, expect, it } from 'vitest'
import { APERTURA_DOBLE_TOQUE, ASOMA, CASI_DE_FRENTE, DOBLE_TOQUE, INCLINACION, INCLINACION_PASANDO, casiDeFrente, esDobleToque, SEPARACION_MINIMA, TAPA_PANTALLA, anclar, avanzar, easeInOut, estiramiento, frenar, limites, primeroDesde, separacionPara, tamTapa, transformarPieza } from './hojear.js'

describe('easeInOut', () => {
  it('lento al principio y al final, rápido en el medio, de 0 a 1', () => {
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(0.5)).toBeCloseTo(0.5)
    expect(easeInOut(0.1)).toBeLessThan(0.1 / 2)
    expect(1 - easeInOut(0.9)).toBeLessThan(0.1 / 2)
    expect(easeInOut(0.55) - easeInOut(0.45)).toBeGreaterThan(0.1)
  })
})

describe('avanzar', () => {
  it('recorre todo en la duración, lineal, sin pasarse del objetivo', () => {
    expect(avanzar(0, 1, 350, 700)).toBeCloseTo(0.5)
    expect(avanzar(0.9, 1, 350, 700)).toBe(1)
    expect(avanzar(1, 0, 450, 900)).toBeCloseTo(0.5)
    expect(avanzar(0.1, 0, 450, 900)).toBe(0)
  })
  it('un dt negativo no mueve nada', () => {
    expect(avanzar(0.3, 1, -20, 700)).toBe(0.3)
  })
})

describe('anclar', () => {
  it('al estirarse, el punto bajo el dedo queda donde estaba', () => {
    const [m, ancla, mitad] = [1000, 100, 400]
    const enPantalla = (p, mm, k) => mitad + (p - mm) * k
    const bajoElDedo = m + (ancla - mitad) / 1 // con k = 1, en p
    const nuevo = anclar(m, ancla, mitad, 1, 6)
    expect(enPantalla(bajoElDedo, nuevo, 6)).toBeCloseTo(ancla)
  })
  it('con el ancla en el medio, m no cambia', () => {
    expect(anclar(1000, 400, 400, 1, 6)).toBeCloseTo(1000)
  })
})

describe('limites', () => {
  const medidas = { ancho: 800, total: 5000, primero: 30, ultimo: 4970 }
  it('quieto, como un scroll: de borde a borde', () => {
    expect(limites(medidas, 0)).toEqual([400, 4600])
  })
  it('abierto, hasta que el primer o el último disco quede en el medio', () => {
    expect(limites(medidas, 1)).toEqual([30, 4970])
  })
  it('estante más chico que la pantalla: quieto, centrado', () => {
    expect(limites({ ancho: 800, total: 300, primero: 30, ultimo: 270 }, 0)).toEqual([150, 150])
    expect(limites({ ancho: 800, total: 300, primero: 30, ultimo: 270 }, 1)).toEqual([30, 270])
  })
})

describe('frenar', () => {
  it('la inercia pierde velocidad con el tiempo, para los dos lados', () => {
    expect(Math.abs(frenar(2, 16))).toBeLessThan(2)
    expect(frenar(-2, 16)).toBeLessThan(0)
    expect(Math.abs(frenar(2, 3000))).toBeLessThan(0.001)
    expect(frenar(2, -10)).toBe(2)
  })
})

describe('estiramiento', () => {
  it('se separan antes de girar: a un cuarto de apertura, media separación', () => {
    expect(estiramiento(0, 9)).toBe(0)
    expect(estiramiento(0.25, 8)).toBeCloseTo(4)
    expect(estiramiento(1, 8)).toBe(8)
  })
})

describe('transformarPieza', () => {
  it('cerrado, todo plano', () => {
    const p = transformarPieza(-120, 400, 0, 9, 0.5, 300)
    expect(p.angulo).toBe(0)
    expect(p.x).toBeCloseTo(0)
    expect(p.z).toBeCloseTo(0)
    expect(p.centrar).toBeCloseTo(0)
  })
  it('abierto: la del medio de frente, y las de los costados miran al medio', () => {
    expect(transformarPieza(0, 400, 1).angulo).toBe(90)
    expect(transformarPieza(-400, 400, 1).angulo).toBeCloseTo(90 - INCLINACION)
    expect(transformarPieza(400, 400, 1).angulo).toBeCloseTo(90 + INCLINACION)
  })
  it('al cruzar el medio, el ángulo cambia de a poco: la tapa gira, no salta', () => {
    const izquierda = transformarPieza(-0.5, 400, 1, 9)
    const derecha = transformarPieza(0.5, 400, 1, 9)
    expect(Math.abs(derecha.angulo - izquierda.angulo)).toBeLessThan(2)
    expect(Math.abs(derecha.x - izquierda.x)).toBeLessThan(10)
  })
  it('pasando, ninguna de frente: todas inclinadas igual, según hacia dónde va el dedo', () => {
    const pasando = (d, sentido) => transformarPieza(d, 400, 1, 9, 1, 0, { frente: 0, sentido }).angulo
    expect(pasando(0, -1)).toBe(90 - INCLINACION_PASANDO)
    expect(pasando(-300, -1)).toBe(90 - INCLINACION_PASANDO)
    expect(pasando(300, -1)).toBe(90 - INCLINACION_PASANDO)
    expect(pasando(0, 1)).toBe(90 + INCLINACION_PASANDO)
  })
  it('detenido a medias, entre pasar y mostrar de frente', () => {
    expect(transformarPieza(0, 400, 1, 9, 1, 0, { frente: 0.5, sentido: -1 }).angulo).toBeCloseTo(90 - INCLINACION_PASANDO / 2)
  })
  it('los discos se alejan del centro', () => {
    expect(transformarPieza(-100, 400, 1).x).toBeLessThan(0)
    expect(transformarPieza(100, 400, 1).x).toBeGreaterThan(0)
  })
  it('curva: los bordes más lejos que el centro, igual de los dos lados', () => {
    const centro = transformarPieza(0, 400, 1).z
    const borde = transformarPieza(120, 400, 1).z
    expect(borde).toBeLessThan(centro)
    expect(transformarPieza(-120, 400, 1).z).toBeCloseTo(borde)
  })
  it('la tapa queda centrada donde va el disco: de frente, se corre media tapa', () => {
    expect(transformarPieza(0, 400, 1, 9, 0.5, 400).centrar).toBeCloseTo(100)
    expect(transformarPieza(400, 400, 1, 9, 0.5, 400).centrar).toBeLessThan(100)
  })
  it('a medio abrir: ya se separó y curvó más de la mitad', () => {
    const lleno = transformarPieza(20, 400, 1, 4).x
    expect(transformarPieza(20, 400, 0.25, 4).x).toBeCloseTo(lleno / 2)
    const curva = transformarPieza(200, 400, 1, 0).z
    expect(transformarPieza(200, 400, 0.25, 0).z / curva).toBeCloseTo(0.5)
  })
})

describe('tamTapa', () => {
  it('celular vertical: el estante es más alto que ancha la pantalla, y la tapa mide media pantalla', () => {
    expect(tamTapa(520, 390)).toBe(390 * TAPA_PANTALLA)
  })
  it('pantalla ancha: la tapa mide lo que el estante', () => {
    expect(tamTapa(300, 1280)).toBe(300)
  })
})

describe('escala al abrir', () => {
  it('quieto, tamaño real; abierto, achicado; se achica a la par de la separación', () => {
    expect(transformarPieza(30, 200, 0, 9, 0.4).escala).toBe(1)
    expect(transformarPieza(30, 200, 1, 9, 0.4).escala).toBeCloseTo(0.4)
    expect(transformarPieza(30, 200, 0.25, 9, 0.4).escala).toBeCloseTo(0.7)
    expect(transformarPieza(30, 200, 1).escala).toBe(1)
  })
})

describe('separacionPara', () => {
  it('con tapas grandes se separan más: entre vecinos queda ASOMA de tapa', () => {
    expect(separacionPara(520, 26)).toBeCloseTo((ASOMA * 520) / 26 - 1)
    expect(separacionPara(520, 26)).toBeGreaterThan(separacionPara(260, 26))
  })
  it('con pocos discos, hasta una tapa entera si entran en la pantalla', () => {
    expect(separacionPara(260, 26, { cantidad: 3, ancho: 844 })).toBeCloseTo(9)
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

describe('doble toque', () => {
  it('casi de frente: cerca de 90° y con el estante bastante abierto', () => {
    expect(casiDeFrente(90, 1)).toBe(true)
    expect(casiDeFrente(90 + CASI_DE_FRENTE - 1, 1)).toBe(true)
    expect(casiDeFrente(90 - CASI_DE_FRENTE - 1, 1)).toBe(false)
    expect(casiDeFrente(90 - INCLINACION_PASANDO, 1)).toBe(false)
    expect(casiDeFrente(90, APERTURA_DOBLE_TOQUE / 2)).toBe(false)
  })
  it('dos toques seguidos y cerca; ni lejos, ni tarde, ni sin uno anterior', () => {
    expect(esDobleToque({ t: 1000, x: 200 }, { t: 1200, x: 210 })).toBe(true)
    expect(esDobleToque({ t: 1000, x: 200 }, { t: 1000 + DOBLE_TOQUE + 1, x: 200 })).toBe(false)
    expect(esDobleToque({ t: 1000, x: 200 }, { t: 1200, x: 260 })).toBe(false)
    expect(esDobleToque(null, { t: 1200, x: 200 })).toBe(false)
  })
})
