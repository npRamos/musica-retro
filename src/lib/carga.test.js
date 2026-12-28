import { describe, expect, it } from 'vitest'
import { estadoDeCarga } from './carga.js'

const nuevo = { actualizadoEn: null, sincronizando: false, online: true, error: null }

describe('estadoDeCarga', () => {
  it('con una copia está listo, aunque sea vieja o falle la sincronización', () => {
    const conCopia = { ...nuevo, actualizadoEn: '2026-12-01T10:00:00Z' }
    expect(estadoDeCarga(conCopia)).toBe('listo')
    expect(estadoDeCarga({ ...conCopia, online: false })).toBe('listo')
    expect(estadoDeCarga({ ...conCopia, sincronizando: true, error: 'x' })).toBe('listo')
  })
  it('sin copia, carga mientras se intenta', () => {
    expect(estadoDeCarga(nuevo)).toBe('cargando')
    expect(estadoDeCarga({ ...nuevo, sincronizando: true })).toBe('cargando')
  })
  it('sin copia, falla sin conexión o con un error', () => {
    expect(estadoDeCarga({ ...nuevo, online: false })).toBe('fallo')
    expect(estadoDeCarga({ ...nuevo, error: 'x' })).toBe('fallo')
  })
  it('al reintentar vuelve a cargar', () => {
    expect(estadoDeCarga({ ...nuevo, sincronizando: true, online: false })).toBe('cargando')
    expect(estadoDeCarga({ ...nuevo, sincronizando: true, error: 'x' })).toBe('cargando')
  })
})
