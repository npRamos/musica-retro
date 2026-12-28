import { esErrorDeRed } from './errores.js'

// El límite de 60 s por dirección trae los segundos en el mensaje; el otro es por hora.
function limiteDeMails(error) {
  const segundos = error.message?.match(/after (\d+) seconds?/)?.[1]
  if (segundos) return `Esperá ${segundos} segundos antes de pedir otro mail.`
  return 'El servicio de mail permite pocos envíos por hora. Probá más tarde o entrá con contraseña.'
}

// Por paso: los rechazos de los datos, por código de Supabase, y el mensaje de cualquier otra falla.
const PASOS = {
  clave: {
    rechazos: { invalid_credentials: 'Mail o contraseña incorrectos.', email_not_confirmed: 'La cuenta todavía no está confirmada.' },
    falla: 'No se pudo entrar. Probá de nuevo.',
  },
  olvide: {
    rechazos: { email_address_invalid: 'Ese mail no es válido. Revisalo.' },
    falla: 'No se pudo enviar el link. Probá de nuevo.',
    mandaMail: true,
  },
  mail: {
    // Con shouldCreateUser: false, un mail sin cuenta responde otp_disabled.
    rechazos: { otp_disabled: 'No hay una cuenta con ese mail. Revisalo.', email_address_invalid: 'Ese mail no es válido. Revisalo.' },
    falla: 'No se pudo enviar el acceso. Probá de nuevo.',
    mandaMail: true,
  },
  codigo: {
    rechazos: { otp_expired: 'El código no es válido o venció. Pedí un mail nuevo.' },
    falla: 'No se pudo entrar. Probá de nuevo.',
  },
}

// Mensaje de un paso del ingreso que falló. Solo dice que los datos están mal si el servicio los rechazó.
// paso: 'clave' | 'olvide' | 'mail' | 'codigo'.
export function mensajeIngreso(error, paso) {
  const { rechazos, falla, mandaMail } = PASOS[paso]
  if (rechazos[error?.code]) return rechazos[error.code]
  if (error?.status === 429) return mandaMail ? limiteDeMails(error) : 'Demasiados intentos seguidos. Esperá unos minutos.'
  if (esErrorDeRed(error)) return 'No hay conexión. Probá de nuevo cuando tengas señal.'
  return falla
}
