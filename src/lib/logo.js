// Canal sRGB (0–255) a lineal, como en la luminancia relativa de WCAG: sin esto un gris #333 daría 0,20 y no 0,03.
const TABLA_LINEAL = Array.from({ length: 256 }, (_, v) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
})

// Decide si un logo se invierte para leerse sobre el fondo oscuro de la tarjeta.
// pixeles: RGBA (ImageData.data). Se invierte solo si no se leería: luminancia relativa media de lo visible
// (ponderada por alfa) < 0,12, o sea menos de 3:1 de contraste contra el fondo (#141218, luminancia ≈ 0,007).
// Un rojo vivo (0,21) queda como está; un azul puro (0,07), un gris oscuro o un negro se invierten.
// Y solo si tiene transparencia: un logo con fondo propio se muestra tal cual.
export function debeInvertirse(pixeles) {
  let peso = 0
  let luz = 0
  let opacos = 0
  const total = pixeles.length / 4
  for (let i = 0; i < pixeles.length; i += 4) {
    const alfa = pixeles[i + 3] / 255
    if (alfa === 1) opacos++
    if (!alfa) continue
    const luminancia = 0.2126 * TABLA_LINEAL[pixeles[i]] + 0.7152 * TABLA_LINEAL[pixeles[i + 1]] + 0.0722 * TABLA_LINEAL[pixeles[i + 2]]
    luz += luminancia * alfa
    peso += alfa
  }
  if (!peso || opacos / total > 0.95) return false
  return luz / peso < 0.12
}
