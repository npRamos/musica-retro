import { describe, expect, it } from 'vitest'
import { coincidencia, formatearTitulo, normalizar } from './texto.js'

describe('normalizar', () => {
  it('ignora mayúsculas, tildes y espacios sobrantes', () => {
    expect(normalizar('  Él Mató a un  Policía Motorizado ')).toBe('el mato a un policia motorizado')
    expect(normalizar('soda  stéreo ')).toBe(normalizar('Soda Stereo'))
    expect(normalizar('Señales')).toBe('senales')
  })
  it('iguala las comillas tipográficas con las rectas', () => {
    expect(normalizar('Don’t Stop')).toBe(normalizar("Don't Stop"))
    expect(normalizar('“Hola”')).toBe('"hola"')
  })
  it('iguala lo que unaccent iguala en la base: guiones tipográficos, puntos suspensivos y letras como æ', () => {
    expect(normalizar('blink‐182')).toBe('blink-182')
    expect(normalizar('Guns — Roses')).toBe('guns - roses')
    expect(normalizar('Hasta…')).toBe('hasta...')
    expect(normalizar('Ænima')).toBe('aenima')
    expect(normalizar('Motörhead')).toBe('motorhead')
  })
})

describe('formatearTitulo', () => {
  it('capitaliza cada palabra', () => {
    expect(formatearTitulo('los piojos')).toBe('Los Piojos')
  })
  it('deja los conectores en minúscula salvo al inicio', () => {
    expect(formatearTitulo('divididos por la felicidad')).toBe('Divididos por la Felicidad')
    expect(formatearTitulo('el mató a un policía motorizado')).toBe('El Mató a un Policía Motorizado')
  })
  it('respeta siglas', () => {
    expect(formatearTitulo('AC/DC')).toBe('AC/DC')
    expect(formatearTitulo('back in black INXS')).toBe('Back in Black INXS')
  })
  it('formatea todo si está todo en mayúsculas', () => {
    expect(formatearTitulo('SODA STEREO')).toBe('Soda Stereo')
  })
  it('capitaliza después de guiones, barras y paréntesis', () => {
    expect(formatearTitulo('hi-fi (en vivo)')).toBe('Hi-Fi (En Vivo)')
  })
  it('colapsa espacios', () => {
    expect(formatearTitulo('  sumo   ')).toBe('Sumo')
  })
})

describe('coincidencia', () => {
  const coincide = (texto, ...campos) => coincidencia(texto)(...campos)
  it('cada palabra en la banda o en el título, en cualquier orden', () => {
    for (const texto of ['judas priest painkiller', 'painkiller judas', 'PRIEST  killer']) {
      expect(coincide(texto, 'Painkiller', 'Judas Priest')).toBe(true)
    }
    expect(coincide('judas priest turbo', 'Painkiller', 'Judas Priest')).toBe(false)
  })
  it('sin contar los signos, ni los escritos ni los del nombre', () => {
    for (const texto of ['acdc', 'ac dc', 'ac/dc', 'AC / DC']) expect(coincide(texto, 'Powerage', 'AC/DC')).toBe(true)
    expect(coincide('rem', 'Green', 'R.E.M.')).toBe(true)
    expect(coincide('dont stop', 'Don’t Stop', undefined)).toBe(true)
    expect(coincide('guns & roses', 'Appetite for Destruction', "Guns N' Roses")).toBe(true)
  })
  it('una palabra no se arma con el final de un campo y el principio del otro', () => {
    expect(coincide('ones', 'Zero', 'Nestor')).toBe(false)
  })
  it('solo signos: se buscan tal cual', () => {
    expect(coincide('!!!', 'Louden Up Now', '!!!')).toBe(true)
    expect(coincide('!!!', 'Signos', 'Soda Stereo')).toBe(false)
  })
  it('sin texto, null', () => {
    expect(coincidencia('  ')).toBeNull()
  })
})
