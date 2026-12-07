// Color del lomo de un disco: el dominante de la tapa, y el texto que mejor se lee encima.

const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0')

// pixeles: RGBA (ImageData.data). Histograma con 4 bits por canal (4096 bins), sin los píxeles transparentes:
// devuelve el promedio de los píxeles del bin más poblado como #rrggbb, o null si no hay nada visible.
// El dominante y no el promedio: el promedio de una tapa con mucho contraste da un gris barroso.
export function colorDominante(pixeles) {
  const cuenta = new Uint32Array(4096)
  const suma = new Float64Array(4096 * 3)
  let mayor = -1
  for (let i = 0; i < pixeles.length; i += 4) {
    if (pixeles[i + 3] < 128) continue
    const [r, g, b] = [pixeles[i], pixeles[i + 1], pixeles[i + 2]]
    const bin = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
    cuenta[bin] += 1
    suma[bin * 3] += r
    suma[bin * 3 + 1] += g
    suma[bin * 3 + 2] += b
    if (mayor === -1 || cuenta[bin] > cuenta[mayor]) mayor = bin
  }
  if (mayor === -1) return null
  const n = cuenta[mayor]
  return `#${hex2(suma[mayor * 3] / n)}${hex2(suma[mayor * 3 + 1] / n)}${hex2(suma[mayor * 3 + 2] / n)}`
}

// Luminancia relativa de WCAG de un #rrggbb.
export function luminancia(hex) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a, b) {
  const [la, lb] = [luminancia(a), luminancia(b)]
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export const TEXTO_CLARO = '#ffffff'
export const TEXTO_OSCURO = '#141214'
const MINIMO = 4.5

// Blanco o casi negro, el de mayor contraste con el fondo. En los tonos medios ninguno de los dos llega a 4,5:1
// (el casi negro se queda en ~4,3): ahí va negro puro, que siempre llega.
export function colorDeTexto(fondo) {
  const claro = contraste(fondo, TEXTO_CLARO)
  const oscuro = contraste(fondo, TEXTO_OSCURO)
  const mejor = claro >= oscuro ? { color: TEXTO_CLARO, valor: claro } : { color: TEXTO_OSCURO, valor: oscuro }
  return mejor.valor >= MINIMO ? mejor.color : '#000000'
}
