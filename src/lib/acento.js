import { colorDeTexto, contraste } from './color.js'

// Color de acento propio. Cualquier color tiene que leerse en los dos temas: el tono se aclara (tema oscuro) o se
// oscurece (tema claro) solo lo necesario.

export const ACENTOS_DE_LA_APP = ['violeta', 'rojo']
export const esColor = (valor) => typeof valor === 'string' && /^#[0-9a-f]{6}$/i.test(valor)
// Lo guardado o lo que llega de la cuenta puede ser de otra versión.
export const acentoValido = (valor) => (ACENTOS_DE_LA_APP.includes(valor) || esColor(valor) ? valor : 'violeta')

// Los colores de cada tema que entran en la cuenta: los mismos de index.css (lo comprueba acento.test.js).
export const TEMAS = {
  oscuro: { fondo: '#0d0c0f', superficie: '#18161b', suave: '#9b95a3', control: '#7f7989', brillo: 16, hacia: '#ffffff' },
  claro: { fondo: '#efe9dd', superficie: '#e4dccb', suave: '#4c4743', control: '#2a2725', brillo: 12, hacia: '#000000' },
}

const TEXTO = 4.5
const CONTROL = 3

// Mezcla en sRGB, como color-mix en index.css. parte: cuánto de a, de 0 a 1.
export function mezclar(a, b, parte) {
  const canal = (hex, i) => parseInt(hex.slice(i, i + 2), 16)
  return `#${[1, 3, 5].map((i) => Math.round(canal(a, i) * parte + canal(b, i) * (1 - parte)).toString(16).padStart(2, '0')).join('')}`
}

// El mismo color con otra luminosidad (HSL): sigue siendo ese color. Mezclarlo con blanco o negro lo dejaría grisáceo.
function conLuminosidad(hex, cambiar) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [mayor, menor] = [Math.max(...rgb), Math.min(...rgb)]
  const l = (mayor + menor) / 2
  const croma = mayor - menor
  const saturacion = croma === 0 ? 0 : croma / (1 - Math.abs(2 * l - 1))
  const nueva = cambiar(l)
  const cromaNueva = saturacion * (1 - Math.abs(2 * nueva - 1))
  const canal = (c) => (croma === 0 ? nueva : nueva + ((c - l) / croma) * cromaNueva)
  return `#${rgb.map((c) => Math.round(Math.min(1, Math.max(0, canal(c))) * 255).toString(16).padStart(2, '0')).join('')}`
}

// El primer tono, desde el color hacia el blanco o el negro, que llega al mínimo sobre todos los fondos.
function hastaLeerse(color, hacia, fondos, minimo) {
  const extremo = hacia === '#ffffff' ? 1 : 0
  for (let i = 0; i < 100; i++) {
    const tono = i === 0 ? color : conLuminosidad(color, (l) => l + (extremo - l) * (i / 100))
    if (fondos.every((f) => contraste(tono, f) >= minimo)) return tono
  }
  return hacia
}

// { oscuro, claro }, cada uno con relleno, texto (también las líneas), sobre (el texto encima del relleno) y brillo (%).
export function tonosDe(color) {
  return Object.fromEntries(
    Object.entries(TEMAS).map(([tema, { fondo, superficie, suave, control, brillo: maximo, hacia }]) => {
      const relleno = hastaLeerse(color.toLowerCase(), hacia, [fondo], CONTROL)
      const luz = (brillo) => mezclar(relleno, fondo, brillo / 100)
      let brillo = maximo
      while (brillo > 0 && (contraste(suave, luz(brillo)) < TEXTO || contraste(control, luz(brillo)) < CONTROL)) brillo -= 1
      const texto = hastaLeerse(relleno, hacia, [fondo, superficie, luz(brillo)], TEXTO)
      return [tema, { relleno, texto, sobre: colorDeTexto(relleno), brillo }]
    }),
  )
}

// Las variables de index.css para un color propio.
export function variablesDe(color) {
  return Object.fromEntries(
    Object.entries(tonosDe(color)).flatMap(([tema, { relleno, texto, sobre, brillo }]) => [
      [`--propio-${tema}`, relleno],
      [`--propio-${tema}-texto`, texto],
      [`--propio-${tema}-sobre`, sobre],
      [`--propio-${tema}-brillo`, `${brillo}%`],
    ]),
  )
}
