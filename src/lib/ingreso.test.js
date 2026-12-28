import { describe, expect, it } from 'vitest'
import { mensajeIngreso } from './ingreso.js'

const PASOS = ['clave', 'olvide', 'mail', 'codigo']
const SIN_RED = { name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }

describe('mensajeIngreso', () => {
  it('sin conexión, lo dice en todos los pasos', () => {
    for (const paso of PASOS) expect(mensajeIngreso(SIN_RED, paso)).toMatch(/^No hay conexión/)
  })
  it('los datos son incorrectos solo si el servicio los rechazó', () => {
    expect(mensajeIngreso({ code: 'invalid_credentials', status: 400, message: 'Invalid login credentials' }, 'clave')).toBe('Mail o contraseña incorrectos.')
    expect(mensajeIngreso({ code: 'email_not_confirmed', status: 400 }, 'clave')).toMatch(/no está confirmada/)
  })
  it('un error del servidor no culpa a los datos', () => {
    for (const paso of PASOS) expect(mensajeIngreso({ status: 500, message: 'Internal Server Error' }, paso)).toMatch(/^No se pudo .* Probá de nuevo\.$/)
  })
  it('límite de intentos y de mails', () => {
    const limite = { status: 429, message: 'For security purposes, you can only request this after 42 seconds.' }
    expect(mensajeIngreso(limite, 'mail')).toBe('Esperá 42 segundos antes de pedir otro mail.')
    expect(mensajeIngreso({ status: 429, message: 'email rate limit exceeded' }, 'olvide')).toMatch(/pocos envíos por hora/)
    expect(mensajeIngreso({ status: 429 }, 'clave')).toMatch(/Demasiados intentos/)
    expect(mensajeIngreso({ status: 429 }, 'codigo')).toMatch(/Demasiados intentos/)
  })
  it('código vencido o equivocado', () => {
    expect(mensajeIngreso({ code: 'otp_expired', status: 403, message: 'Token has expired or is invalid' }, 'codigo')).toMatch(/no es válido o venció/)
  })
  it('mail sin cuenta', () => {
    expect(mensajeIngreso({ code: 'otp_disabled', status: 422, message: 'Signups not allowed for otp' }, 'mail')).toMatch(/No hay una cuenta/)
  })
})
