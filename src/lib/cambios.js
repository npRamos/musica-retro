// Cambios sin guardar de un formulario: lo que la persona puede tocar, comparado con lo que había al abrirlo.

// Los espacios de más no son un cambio, ni el orden de una lista de etiquetas o géneros.
const igual = (a, b) => {
  if (typeof a === 'string' && typeof b === 'string') return a.trim() === b.trim()
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x) => b.includes(x))
  return Object.is(a, b)
}

export const hayCambios = (inicial, actual) => Object.keys(actual).some((campo) => !igual(inicial[campo], actual[campo]))

// Una imagen, para comparar: solo cuenta si se eligió o se quitó a mano (propia). valor: Blob | null (quitada) |
// undefined (como estaba). traida: la que puso MusicBrainz; sacarla también es un cambio.
export function imagenAMano(propia, valor, traida) {
  if (!propia) return undefined
  return valor === undefined && traida ? null : valor
}
