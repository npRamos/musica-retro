import { describe, expect, it } from 'vitest'
import { claveDe, pasosDeRegreso, pasosHasta, reemplazoAlSubir } from './router.js'

describe('claveDe', () => {
  it('trata las pestañas como el inicio', () => {
    expect(claveDe('')).toBe('')
    expect(claveDe('vinilos')).toBe('')
    expect(claveDe('cd')).toBe('')
  })
  it('identifica la banda sin el formato', () => {
    expect(claveDe('cd/banda/7')).toBe('banda/7')
    expect(claveDe('vinilos/banda/7')).toBe('banda/7')
    expect(claveDe('banda/7')).toBe('banda/7')
  })
  it('distingue la edición de la banda de la banda', () => {
    expect(claveDe('banda/7/editar')).toBe('banda/7/editar')
  })
  it('el sorteo es su propia pantalla, hija del inicio', () => {
    expect(claveDe('sorteo')).toBe('sorteo')
  })
  it('ignora la consulta y la barra inicial', () => {
    expect(claveDe('agregar?banda=Sumo&formato=cd')).toBe('agregar')
    expect(claveDe('/disco/3')).toBe('disco/3')
  })
})

describe('pasosHasta', () => {
  const pila = ['cd', 'cd/banda/7', 'disco/3', 'disco/3/editar']

  it('cuenta los pasos hasta la entrada', () => {
    expect(pasosHasta(pila, 'disco/3/editar')).toBe(1)
    expect(pasosHasta(pila, 'disco/3')).toBe(2)
    expect(pasosHasta(pila, 'banda/7')).toBe(3)
    expect(pasosHasta(pila, '')).toBe(4)
  })
  it('elige la entrada más cercana', () => {
    expect(pasosHasta(['cd', 'disco/3', 'cd/banda/7', 'disco/3'], 'disco/3')).toBe(1)
    expect(pasosHasta(['vinilos', 'cd/banda/7', 'cd'], '')).toBe(1)
  })
  it('devuelve null si no está, con la pila vacía o sin pila', () => {
    expect(pasosHasta(pila, 'banda/8')).toBeNull()
    expect(pasosHasta([], '')).toBeNull()
    expect(pasosHasta(undefined, '')).toBeNull()
  })
})

describe('reemplazoAlSubir', () => {
  it('si la entrada ya es el destino, no la toca', () => {
    expect(reemplazoAlSubir('disco/3', 'disco/3')).toBeNull()
    expect(reemplazoAlSubir('cd/banda/7', '/cd/banda/7')).toBeNull()
  })
  it('la ficha de la banda conserva su formato y su selector', () => {
    expect(reemplazoAlSubir('vinilos/banda/7?ver=todos', 'cd/banda/7')).toBeNull()
    expect(reemplazoAlSubir('cd/banda/7?ver=vinilo', 'cd/banda/7')).toBeNull()
    expect(reemplazoAlSubir('vinilos/banda/7', 'cd/banda/7')).toBeNull()
  })
  it('subir a otra banda (la que quedó de una unión) cambia la entrada', () => {
    expect(reemplazoAlSubir('vinilos/banda/7?ver=todos', 'vinilos/banda/9')).toBe('vinilos/banda/9')
  })
  it('las pestañas cambian al formato del destino', () => {
    expect(reemplazoAlSubir('vinilos', 'cd')).toBe('cd')
  })
})

describe('pasosDeRegreso', () => {
  const form = { pila: ['', 'cd/banda/7', 'disco/3'], ruta: 'disco/3/editar' }

  it('un atrás se deshace con un paso adelante; si se retrocedieron varias, con todos', () => {
    expect(pasosDeRegreso(form, { pila: ['', 'cd/banda/7'], ruta: 'disco/3' })).toBe(1)
    expect(pasosDeRegreso(form, { pila: [''], ruta: 'cd/banda/7' })).toBe(2)
  })
  it('la primera entrada de la app no tiene pila', () => {
    expect(pasosDeRegreso(form, { pila: undefined, ruta: '' })).toBe(3)
  })
  it('hacia adelante, vuelve para atrás', () => {
    expect(pasosDeRegreso(form, { pila: [...form.pila, form.ruta], ruta: 'disco/3/completar' })).toBe(-1)
  })
  it('una dirección escrita a mano queda delante del formulario', () => {
    expect(pasosDeRegreso(form, { pila: undefined, ruta: 'ajustes' })).toBe(-1)
    expect(pasosDeRegreso({ pila: [], ruta: 'agregar' }, { pila: undefined, ruta: 'cd' })).toBe(-1)
  })
  it('en la misma entrada no hay que moverse', () => {
    expect(pasosDeRegreso(form, { pila: form.pila, ruta: form.ruta })).toBe(0)
    expect(pasosDeRegreso({ pila: [], ruta: 'agregar' }, { pila: undefined, ruta: 'agregar' })).toBe(0)
  })
})
