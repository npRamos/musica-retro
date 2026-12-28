// Estado de la primera carga del catálogo en este dispositivo.
// listo: hay una copia, aunque sea vieja. fallo: nunca se sincronizó, no se está intentando, y no hay conexión o hubo
// un error. cargando: el resto.
export function estadoDeCarga({ actualizadoEn, sincronizando, online, error }) {
  if (actualizadoEn) return 'listo'
  if (!sincronizando && (!online || error)) return 'fallo'
  return 'cargando'
}
