import { normalizar } from './texto.js'

// Datos de la banda (tipo, origen, años e integrantes): lo que trajo MusicBrainz (bandas.mb_datos) con las
// correcciones hechas en la app encima (bandas.correcciones), campo por campo.

export const CAMPOS = ['tipo', 'pais', 'zona', 'inicio', 'fin', 'integrantes']
export const TIPOS = { grupo: 'Grupo', solista: 'Solista', orquesta: 'Orquesta', coro: 'Coro', otro: 'Otro' }

const vacioDe = (campo) => (campo === 'integrantes' ? [] : null)
const esCorregido = (correcciones, campo) => Object.hasOwn(correcciones ?? {}, campo)

// Lo que se ve: cada campo corregido gana sobre el de MusicBrainz, aunque esté corregido a vacío.
// terminada (separada sin fecha de fin) solo vale si el fin no se corrigió.
export function datosVisibles(banda) {
  const mb = banda?.mb_datos ?? {}
  const correcciones = banda?.correcciones ?? {}
  const datos = {}
  for (const campo of CAMPOS) datos[campo] = (esCorregido(correcciones, campo) ? correcciones[campo] : mb[campo]) ?? vacioDe(campo)
  datos.terminada = !esCorregido(correcciones, 'fin') && Boolean(mb.terminada)
  return datos
}

export const tieneDatos = (datos) => Boolean(datos.tipo || datos.pais || datos.zona || datos.inicio || datos.fin || datos.integrantes.length)

// El país en castellano a partir del código ISO ("AR" → "Argentina"). Un código desconocido, o un país escrito a mano
// que no es uno de la lista ("Escocia"), queda como está.
const paises = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['es'], { type: 'region', fallback: 'none' }) : null
export const nombrePais = (codigo) => (codigo && ((/^[A-Z]{2}$/.test(codigo) && paises?.of(codigo)) || codigo)) || null

// Los países para elegir en la edición: [{ codigo, nombre }] por nombre. Se arman de los códigos de dos letras que
// Intl sabe nombrar, sin los que no son países.
const NO_PAISES = new Set(['EU', 'EZ', 'UN', 'QO', 'XA', 'XB', 'ZZ'])
export function listaDePaises() {
  if (!paises) return []
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lista = []
  for (const a of letras) {
    for (const b of letras) {
      const codigo = a + b
      const nombre = !NO_PAISES.has(codigo) && paises.of(codigo)
      if (nombre) lista.push({ codigo, nombre })
    }
  }
  return lista.sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'))
}

// El código de un país escrito por su nombre ("argentina" → "AR"). Si no está en la lista, el texto tal cual.
let porNombre = null
export function codigoDePais(texto) {
  const t = String(texto ?? '').trim()
  if (!t) return null
  porNombre ??= new Map(listaDePaises().map((p) => [normalizar(p.nombre), p.codigo]))
  return porNombre.get(normalizar(t)) ?? t
}

// "1982–1997", "1981–hoy", "1995–?" (separada sin fecha), "hasta 1997" o "" sin años.
function textoAnios(inicio, fin, sigue) {
  if (!inicio && !fin) return ''
  if (!inicio) return `hasta ${fin}`
  if (fin) return fin === inicio ? String(inicio) : `${inicio}–${fin}`
  return `${inicio}–${sigue ? 'hoy' : '?'}`
}

// Para la cabecera de la ficha: "Grupo · Buenos Aires, Argentina · 1982–1997", solo con lo que haya.
export function lineaDeDatos(datos) {
  const origen = [datos.zona, nombrePais(datos.pais)].filter(Boolean).join(', ')
  return [TIPOS[datos.tipo], origen, textoAnios(datos.inicio, datos.fin, !datos.terminada)].filter(Boolean).join(' · ')
}

// Los años de un integrante: "1983–1990, 2004–hoy". Sin años conocidos, "".
export const textoPeriodos = (periodos = []) =>
  periodos
    .map((p) => textoAnios(p.inicio, p.fin, p.sigue))
    .filter(Boolean)
    .join(', ')

// Los actuales primero; después por el año en que entraron y por nombre.
const sigueEnLaBanda = (i) => i.periodos?.some((p) => p.sigue) ?? false
const entrada = (i) => Math.min(...(i.periodos ?? []).map((p) => p.inicio ?? 9999), 9999)
export const integrantesOrdenados = (integrantes = []) =>
  [...integrantes].sort((a, b) => sigueEnLaBanda(b) - sigueEnLaBanda(a) || entrada(a) - entrada(b) || a.nombre.localeCompare(b.nombre, 'es'))

// ─── Edición ────────────────────────────────────────────────────────────

// Años escritos a mano, como los muestra textoPeriodos: "1983–1990, 2004–hoy", "1995", "1995–" (sigue), "1995–?"
// (dejó, no se sabe cuándo) o "hasta 1997". Devuelve { periodos } o { error }.
const ANIO = '(\\d{4})'
const PERIODO = new RegExp(`^${ANIO}?\\s*(?:[-–—]\\s*(?:${ANIO}|(hoy|\\?))?)?$`, 'i')
export function leerPeriodos(texto) {
  const periodos = []
  for (const parte of String(texto ?? '').split(',')) {
    const t = parte.trim().replace(/^hasta\s*/i, '–')
    if (!t) continue
    const m = PERIODO.exec(t)
    if (!m || (!m[1] && !m[2])) return { error: `No entiendo "${parte.trim()}": escribí, por ejemplo, 1983–1990 o 2004–hoy` }
    const inicio = m[1] ? Number(m[1]) : null
    const conGuion = /[-–—]/.test(t)
    // "1995" solo es un año; "1995–" o "1995–hoy" es que sigue.
    const fin = m[2] ? Number(m[2]) : conGuion ? null : inicio
    if (inicio && fin && fin < inicio) return { error: `En "${parte.trim()}" el fin es anterior al comienzo` }
    periodos.push({ inicio, fin, sigue: !fin && m[3] !== '?' })
  }
  return { periodos }
}

// Roles escritos a mano: "voz, guitarra".
export const leerRoles = (texto) =>
  String(texto ?? '')
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean)

// Para comparar integrantes sin que importe cómo se escribieron los vacíos.
const integranteComparable = (i) => ({
  nombre: (i.nombre ?? '').trim(),
  roles: i.roles ?? [],
  periodos: (i.periodos ?? []).map((p) => ({ inicio: p.inicio ?? null, fin: p.fin ?? null, sigue: Boolean(p.sigue) })),
})
const normalizarCampo = (campo, valor) => {
  if (campo === 'integrantes') return (valor ?? []).map(integranteComparable)
  if (typeof valor === 'string') return valor.trim() || null
  return valor ?? null
}

// Si dos juegos de correcciones dicen lo mismo, sin importar el orden de las claves (jsonb las reordena).
const ordenado = (v) =>
  Array.isArray(v) ? v.map(ordenado) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordenado(v[k])])) : v
export const mismasCorrecciones = (a, b) => JSON.stringify(ordenado(a ?? {})) === JSON.stringify(ordenado(b ?? {}))

// Qué va a bandas.correcciones al guardar la edición: solo los campos que difieren de MusicBrainz. Un campo vaciado
// que en MusicBrainz tiene valor queda corregido a null; uno igual al de MusicBrainz deja de estar corregido.
// valores: los de la edición, con todos los campos.
export function correccionesAlGuardar(mbDatos, valores) {
  const correcciones = {}
  for (const campo of CAMPOS) {
    const nuevo = normalizarCampo(campo, valores[campo])
    const deMb = normalizarCampo(campo, mbDatos?.[campo] ?? vacioDe(campo))
    if (JSON.stringify(nuevo) === JSON.stringify(deMb)) continue
    correcciones[campo] = campo === 'integrantes' ? (valores.integrantes ?? []).map((i) => ({ ...integranteComparable(i), mbid: i.mbid ?? null })) : nuevo
  }
  return correcciones
}

// ─── Formulario de "Editar banda" ───────────────────────────────────────
// Todo como texto, tal como se escribe. Cada integrante lleva una clave para la lista.
let claves = 0
const filaDe = (i) => ({ clave: ++claves, nombre: i.nombre ?? '', mbid: i.mbid ?? null, roles: (i.roles ?? []).join(', '), anios: textoPeriodos(i.periodos) })
export const filaNueva = () => filaDe({})

export function edicionDe(datos) {
  return {
    tipo: datos.tipo ?? null,
    zona: datos.zona ?? '',
    pais: nombrePais(datos.pais) ?? '',
    inicio: datos.inicio ? String(datos.inicio) : '',
    fin: datos.fin ? String(datos.fin) : '',
    integrantes: integrantesOrdenados(datos.integrantes).map(filaDe), // en el orden de la ficha
  }
}

// Para comparar lo escrito: sin espacios de más ni claves.
const comparable = (campo, valor) =>
  campo === 'integrantes'
    ? JSON.stringify(valor.filter((f) => f.nombre.trim() || f.roles.trim() || f.anios.trim()).map((f) => [f.nombre.trim(), f.roles.trim(), f.anios.trim()]))
    : campo === 'tipo'
      ? valor
      : normalizar(String(valor ?? ''))

// Los campos del formulario que no dicen lo mismo que MusicBrainz: los que se marcan como corregidos.
export const camposCorregidos = (edicion, deMb) => new Set(CAMPOS.filter((c) => comparable(c, edicion[c]) !== comparable(c, deMb[c])))

function leerAnio(texto, nombre) {
  const t = String(texto ?? '').trim()
  if (!t) return { anio: null }
  if (!/^\d{4}$/.test(t)) return { error: `${nombre}: escribí el año con cuatro cifras` }
  return { anio: Number(t) }
}

// Del formulario a los valores de cada campo (para correccionesAlGuardar). { valores } o { error }.
// Los integrantes sin tocar quedan como los trajo MusicBrainz, sin pasar por el texto.
export function leerEdicion(edicion, mbDatos) {
  const inicio = leerAnio(edicion.inicio, 'Desde')
  const fin = leerAnio(edicion.fin, 'Hasta')
  const errorAnios = inicio.error ?? fin.error ?? (inicio.anio && fin.anio && fin.anio < inicio.anio ? 'El año de fin es anterior al de comienzo' : null)
  if (errorAnios) return { error: errorAnios }

  let integrantes
  if (mbDatos && !camposCorregidos(edicion, edicionDe(datosVisibles({ mb_datos: mbDatos }))).has('integrantes')) {
    integrantes = mbDatos.integrantes ?? []
  } else {
    integrantes = []
    for (const f of edicion.integrantes) {
      if (!f.nombre.trim()) {
        if (f.roles.trim() || f.anios.trim()) return { error: 'Falta el nombre de un integrante' }
        continue
      }
      const { periodos, error } = leerPeriodos(f.anios)
      if (error) return { error: `${f.nombre.trim()}: ${error}` }
      integrantes.push({ nombre: f.nombre.trim(), mbid: f.mbid, roles: leerRoles(f.roles), periodos })
    }
  }

  return {
    valores: {
      tipo: edicion.tipo ?? null,
      zona: edicion.zona.trim() || null,
      pais: codigoDePais(edicion.pais),
      inicio: inicio.anio,
      fin: fin.anio,
      integrantes,
    },
  }
}
