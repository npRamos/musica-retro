// Lo que unaccent (en la base) reemplaza y NFD no descompone: guiones tipográficos (MusicBrainz escribe "blink‐182"),
// comillas y puntos suspensivos, y letras como æ o ß.
const EQUIVALENTES = {
  '‐': '-', '‑': '-', '‒': '-', '–': '-', '—': '-', '―': '-',
  '‘': "'", '’': "'", '‛': "'", '′': "'", '“': '"', '”': '"', '‟': '"', '″': '"', '…': '...',
  æ: 'ae', œ: 'oe', ß: 'ss', ø: 'o', ł: 'l', đ: 'd',
}
const REEMPLAZABLES = new RegExp(`[${Object.keys(EQUIVALENTES).join('')}]`, 'g')

// Minúsculas, sin tildes, comillas rectas, espacios colapsados. Espejo de public.normalizar() en la base.
export function normalizar(texto = '') {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(REEMPLAZABLES, (c) => EQUIVALENTES[c])
    .replace(/\s+/g, ' ')
    .trim()
}

const sinSignos = (texto) => texto.replace(/[^\p{L}\p{N} ]/gu, '')

// La regla de los buscadores: cada palabra escrita tiene que estar en alguno de los campos (la banda o el título), en
// cualquier orden y sin contar los signos ("acdc" y "ac dc" encuentran "AC/DC"). Devuelve una función que recibe los
// campos y dice si coinciden, o null si no hay texto. Si son solo signos ("!!!"), se busca tal cual.
export function coincidencia(texto) {
  const q = normalizar(texto)
  if (!q) return null
  const palabras = sinSignos(q).split(' ').filter(Boolean)
  if (!palabras.length) return (...campos) => campos.some((c) => normalizar(c).includes(q))
  return (...campos) => {
    const limpios = campos.map((c) => sinSignos(normalizar(c)))
    return palabras.every((p) => limpios.some((c) => c.includes(p)))
  }
}

const CONECTORES = new Set([
  'de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'o', 'u', 'a', 'al', 'en', 'con', 'por', 'para',
  'un', 'una', 'of', 'the', 'and', 'in', 'on', 'to',
])

const esMayuscula = (s) => s === s.toUpperCase() && s !== s.toLowerCase()

// "divididos por la felicidad" → "Divididos por la Felicidad"; respeta siglas como AC/DC.
export function formatearTitulo(texto = '') {
  const limpio = texto.replace(/\s+/g, ' ').trim()
  if (!limpio) return limpio
  // Todo en mayúsculas con varias palabras ("SODA STEREO") se formatea; una sola palabra ("AC/DC") se respeta.
  const todoMayusculas = limpio.includes(' ') && esMayuscula(limpio.replace(/[^\p{L}]/gu, ''))

  let inicioFrase = true
  return limpio
    .split(' ')
    .map((palabra) => {
      const resultado = formatearPalabra(palabra, inicioFrase, todoMayusculas)
      inicioFrase = /[:.!?]$/.test(palabra)
      return resultado
    })
    .join(' ')
}

function formatearPalabra(palabra, inicioFrase, todoMayusculas) {
  const letras = palabra.replace(/[^\p{L}]/gu, '')
  if (!todoMayusculas && letras.length >= 2 && esMayuscula(letras)) return palabra

  const minusculas = palabra.toLowerCase()
  const nucleo = minusculas.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  if (!inicioFrase && !/^[("¿¡]/.test(palabra) && CONECTORES.has(nucleo)) return minusculas

  return minusculas.replace(/(^|[/\-("¿¡])(\p{L})/gu, (_, separador, letra) => separador + letra.toUpperCase())
}
