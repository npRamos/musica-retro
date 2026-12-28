import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { borrar, borrarImagenesCacheadas, guardar, leer, pedirAlmacenamientoPersistente, precargarImagenes } from './almacen.js'
import { estadoDeCarga } from './carga.js'
import { elegirGeneros } from './discografia.js'
import { esErrorDeRed } from './errores.js'
import { GENEROS_POR_DEFECTO, generosDelCatalogo, resolverGenero } from './generos.js'
import { borrarImagenes, colorDeImagen, firmarImagenes, procesarImagen, procesarLogo, subirImagen } from './imagen.js'
import { cambiosAlEditar, musicbrainz } from './musicbrainz.js'
import { supabase } from './supabase.js'
import { formatearTitulo, normalizar } from './texto.js'

const Contexto = createContext(null)
const CLAVE_CACHE = 'catalogo'
// maximoGeneros: null mientras no se pudo leer (sin migrar, por ejemplo); se usa el valor por defecto.
const VACIO = { bandas: [], discos: [], deseados: [], urls: {}, maximoGeneros: null, actualizadoEn: null }
const EN_PARALELO = 2 // colores de lomo que se calculan a la vez en segundo plano
const TANDA = 8 // cada cuántos colores calculados se actualiza la pantalla y la copia del dispositivo

// Los colores calculados (id → { tapa_path, color }), en los discos que siguen con esa tapa.
// La copia del dispositivo puede venir de antes del color: esos discos quedan sin color hasta sincronizar.
function conColores(datos, colores) {
  return { ...datos, discos: datos.discos.map((d) => (colores.get(d.id)?.tapa_path === d.tapa_path && d.tapa_path ? { ...d, color: colores.get(d.id).color } : d)) }
}

export function CatalogoProvider({ sesion, children }) {
  const uid = sesion.user.id
  const [datos, setDatos] = useState(() => leer(CLAVE_CACHE) ?? VACIO)
  const [online, setOnline] = useState(navigator.onLine)
  const [sincronizando, setSincronizando] = useState(true) // al abrir se sincroniza siempre
  const [error, setError] = useState(null)
  const [miembro, setMiembro] = useState(null)
  const enCurso = useRef(null)
  const logosVistos = useRef(new Set()) // bandas cuyo logo ya se buscó en esta sesión
  const generosVistos = useRef(new Set()) // bandas cuyos géneros ya se buscaron en esta sesión
  const datosVistos = useRef(new Set()) // bandas cuyos datos de MusicBrainz ya se pidieron en esta sesión
  const completandoColores = useRef(false)

  // Discos con tapa y sin color (cargados antes del estante): se calcula el color de su tapa, que ya suele estar en la
  // caché de imágenes, y se guarda. De a EN_PARALELO, sin bloquear nada; lo que falla se reintenta en la próxima
  // sincronización. Actualiza el estado sin volver a sincronizar. Si dos miembros lo hacen a la vez, escriben lo mismo.
  const completarColores = useCallback(async ({ discos, urls }) => {
    if (completandoColores.current) return
    const faltan = discos.filter((d) => d.tapa_path && !d.color && urls[d.tapa_path])
    if (!faltan.length) return
    completandoColores.current = true
    let hechos = new Map()
    const volcar = () => {
      if (!hechos.size) return
      const tanda = hechos
      hechos = new Map()
      setDatos((previos) => {
        const nuevos = conColores(previos, tanda)
        guardar(CLAVE_CACHE, nuevos)
        return nuevos
      })
    }
    const trabajador = async () => {
      while (faltan.length) {
        const disco = faltan.shift()
        try {
          const color = await colorDeImagen(urls[disco.tapa_path])
          if (!color) continue
          // Solo si sigue con la misma tapa: si se cambió mientras tanto, ya se guardó el color de la nueva.
          const { error: err } = await supabase.from('discos').update({ color }).eq('id', disco.id).eq('tapa_path', disco.tapa_path)
          if (err) continue
          hechos.set(disco.id, { tapa_path: disco.tapa_path, color })
          if (hechos.size >= TANDA) volcar()
        } catch {
          // Sin red o la tapa no se pudo leer: el lomo sigue con su tono.
        }
      }
    }
    try {
      await Promise.all(Array.from({ length: EN_PARALELO }, trabajador))
    } finally {
      volcar()
      completandoColores.current = false
    }
  }, [])

  const sincronizar = useCallback(async () => {
    if (enCurso.current) return enCurso.current
    enCurso.current = (async () => {
      setSincronizando(true)
      try {
        const [bandasRes, discosRes, deseadosRes, miembroRes, ajustesRes] = await Promise.all([
          supabase.from('bandas').select('id, nombre, nombre_norm, imagen_path, creado_en, mbid, logo_path, logo_invertir, logo_buscado_en, generos, generos_estado, mb_datos, mb_datos_en, correcciones'),
          supabase
            .from('discos')
            .select(
              'id, banda_id, titulo, titulo_norm, formato, copias, fecha_carga, spotify_url, tapa_path, contratapa_path, color, anio, temas, mb_estado, mb_release_group, mb_release, estado, observacion, origen, regalo_de',
            ),
          supabase.from('deseados').select('id, banda_id, titulo, titulo_norm, formato, anio, mb_release_group, creado_en'),
          supabase.rpc('es_miembro'),
          supabase.from('ajustes_catalogo').select('maximo_generos').maybeSingle(),
        ])
        if (bandasRes.error) throw bandasRes.error
        if (discosRes.error) throw discosRes.error
        if (deseadosRes.error) throw deseadosRes.error
        if (!miembroRes.error) setMiembro(miembroRes.data === true)
        const rutas = [...bandasRes.data.flatMap((b) => [b.imagen_path, b.logo_path]), ...discosRes.data.flatMap((d) => [d.tapa_path, d.contratapa_path])].filter(Boolean)
        const urls = await firmarImagenes(rutas)
        // Si los ajustes no se pueden leer (la tabla todavía no existe), sigue con el valor por defecto.
        const maximoGeneros = ajustesRes.error ? null : (ajustesRes.data?.maximo_generos ?? null)
        const nuevos = { bandas: bandasRes.data, discos: discosRes.data, deseados: deseadosRes.data, urls, maximoGeneros, actualizadoEn: new Date().toISOString() }
        setDatos(nuevos)
        guardar(CLAVE_CACHE, nuevos)
        setOnline(true)
        setError(null)
        const precargar = () => precargarImagenes(Object.values(urls))
        const colores = () => completarColores(nuevos)
        if ('requestIdleCallback' in window) {
          requestIdleCallback(precargar)
          requestIdleCallback(colores)
        } else {
          setTimeout(precargar, 500)
          setTimeout(colores, 1000)
        }
      } catch (e) {
        if (esErrorDeRed(e)) setOnline(false)
        else {
          setOnline(true) // respondió: hay conexión
          setError(e.message)
        }
      } finally {
        setSincronizando(false)
        enCurso.current = null
      }
    })()
    return enCurso.current
  }, [completarColores])

  useEffect(() => {
    pedirAlmacenamientoPersistente()
    sincronizar()
    const conectar = () => {
      setOnline(true)
      sincronizar()
    }
    const desconectar = () => setOnline(false)
    addEventListener('online', conectar)
    addEventListener('offline', desconectar)
    return () => {
      removeEventListener('online', conectar)
      removeEventListener('offline', desconectar)
    }
  }, [sincronizar])

  const maximoGeneros = datos.maximoGeneros ?? GENEROS_POR_DEFECTO
  const bandasPorId = useMemo(() => new Map(datos.bandas.map((b) => [b.id, b])), [datos.bandas])
  const discosPorId = useMemo(() => new Map(datos.discos.map((d) => [d.id, d])), [datos.discos])
  // La copia del dispositivo puede venir de antes de que existiera la lista.
  const deseados = datos.deseados ?? []

  // ─── Escrituras ────────────────────────────────────────────────────────
  const rpc = async (nombre, args) => {
    const { data, error: err } = await supabase.rpc(nombre, args)
    if (err) throw err
    return data
  }

  // campo: 'tapa_path' | 'contratapa_path'. imagen: Blob nuevo | null (quitar) | undefined (sin cambios)
  // Con la tapa se guarda el color del lomo; si no se puede calcular, queda sin color y se completa en segundo plano.
  const ponerImagen = async (disco, campo, imagen) => {
    if (imagen === undefined) return
    const anterior = disco[campo]
    const nombre = campo === 'contratapa_path' ? `${disco.id}-contratapa` : disco.id
    const ruta = imagen ? await subirImagen(uid, 'discos', nombre, imagen) : null
    const cambios = { [campo]: ruta }
    if (campo === 'tapa_path') cambios.color = imagen ? await colorDeImagen(imagen).catch(() => null) : null
    const { error: err } = await supabase.from('discos').update(cambios).eq('id', disco.id)
    if (err) throw err
    if (anterior) await borrarImagenes([anterior]).catch(() => {})
  }

  // fecha_carga: solo si se eligió otra (undefined = la del momento). origen: { origen, regalo_de }.
  // datos: año y datos de MusicBrainz (p_datos). bandaTalCual: el nombre viene de MusicBrainz y no se formatea.
  const agregarDisco = async ({ banda, titulo, formato, copias, imagen, contratapa, datos = null, bandaTalCual = false, estado = [], observacion = null, fecha_carga, origen = {} }) => {
    const resultado = await rpc('agregar_disco', {
      p_banda: bandaTalCual ? banda.trim() : formatearTitulo(banda),
      p_titulo: formatearTitulo(titulo),
      p_formato: formato,
      p_copias: copias,
      p_datos: datos,
    })
    if (resultado.estado === 'creado' && imagen) await ponerImagen(resultado.disco, 'tapa_path', imagen)
    if (resultado.estado === 'creado' && contratapa) await ponerImagen(resultado.disco, 'contratapa_path', contratapa)
    // Si esto falla, el disco ya está creado: se recarga igual, y estos datos se completan editándolo.
    const extras = { ...(estado.length > 0 && { estado }), ...(observacion && { observacion }), ...(fecha_carga && { fecha_carga }), ...(origen.origen && origen) }
    const conExtras = resultado.estado === 'creado' && Object.keys(extras).length > 0
    const errExtras = conExtras ? (await supabase.from('discos').update(extras).eq('id', resultado.disco.id)).error : null
    if (resultado.estado === 'creado') await sincronizar()
    if (errExtras) throw errExtras
    buscarLogoSiFalta(resultado.banda, resultado.banda?.mbid)
    buscarGenerosSiFalta(resultado.banda, resultado.banda?.mbid)
    traerDatosSiFalta(resultado.banda, resultado.banda?.mbid)
    return resultado
  }

  // Si el disco existente todavía no tenía datos de MusicBrainz, se completa con los elegidos en el alta.
  const sumarCopia = async (disco, cantidad = 1, imagen, contratapa, datos) => {
    await rpc('sumar_copia', { p_disco: disco.id, p_cantidad: cantidad })
    if (datos?.mb_release && disco.mb_estado !== 'enlazado') {
      await rpc('completar_disco', { p_disco: disco.id, p_datos: datos })
      const banda = bandasPorId.get(disco.banda_id)
      buscarLogoSiFalta(banda, banda?.mbid ?? datos.banda_mbid)
      buscarGenerosSiFalta(banda, banda?.mbid ?? datos.banda_mbid)
      traerDatosSiFalta(banda, banda?.mbid ?? datos.banda_mbid)
    }
    if (imagen && !disco.tapa_path) await ponerImagen(disco, 'tapa_path', imagen)
    if (contratapa && !disco.contratapa_path) await ponerImagen(disco, 'contratapa_path', contratapa)
    await sincronizar()
  }

  // Busca la banda por nombre normalizado o la crea (con formato tipo título).
  // Si la base dice que ya existe (normalizó distinto que acá), usa esa en vez de fallar.
  // talCual: el nombre viene de MusicBrainz y no se formatea.
  const bandaPorNombre = async (nombre, { talCual = false } = {}) => {
    const existente = datos.bandas.find((b) => b.nombre_norm === normalizar(nombre))
    if (existente) return existente
    const { data, error: err } = await supabase.from('bandas').insert({ nombre: talCual ? nombre.trim() : formatearTitulo(nombre) }).select().single()
    if (err?.code === '23505') {
      const norm = await rpc('normalizar', { t: nombre })
      const { data: enLaBase, error: errBusqueda } = await supabase.from('bandas').select().eq('nombre_norm', norm).single()
      if (errBusqueda) throw errBusqueda
      return enLaBase
    }
    if (err) throw err
    return data
  }

  // Devuelve { estado: 'ok' } o { estado: 'conflicto', existente } si choca con otro disco.
  // fecha_carga: solo si cambió (undefined = no se toca). datosMb: el disco elegido de MusicBrainz (p_datos), o el
  // artista de una banda nueva ({ banda_mbid }). Va todo en un solo update: si hay conflicto, no cambia nada.
  const actualizarDisco = async (disco, { banda, titulo, formato, copias, anio = null, fecha_carga, spotify_url, imagen, contratapa, estado = [], observacion = null, origen = {}, datosMb = null, bandaTalCual = false }) => {
    const bandaDestino = await bandaPorNombre(banda, { talCual: bandaTalCual })
    const { error: err } = await supabase
      .from('discos')
      .update({ banda_id: bandaDestino.id, titulo: titulo.trim(), formato, copias, anio, spotify_url: spotify_url || null, estado, observacion, ...origen, ...cambiosAlEditar(disco, datosMb), ...(fecha_carga && { fecha_carga }) })
      .eq('id', disco.id)
    if (err?.code === '23505') {
      const existente = datos.discos.find(
        (d) => d.id !== disco.id && d.banda_id === bandaDestino.id && d.formato === formato && d.titulo_norm === normalizar(titulo),
      )
      return { estado: 'conflicto', existente }
    }
    if (err) throw err
    await ponerImagen(disco, 'tapa_path', imagen)
    await ponerImagen(disco, 'contratapa_path', contratapa)
    // El disco ya está guardado: si no se puede enlazar la banda, se enlaza después desde Editar banda.
    const mbid = datosMb?.banda_mbid
    if (mbid && !bandaDestino.mbid) {
      const enlazada = await enlazarBanda(bandaDestino, mbid, { recargar: false }).catch(() => null)
      if (enlazada) buscarGenerosSiFalta(enlazada, mbid)
    }
    await sincronizar()
    return { estado: 'ok' }
  }

  // Suma año, temas y enlaces sin tocar banda ni título. Las imágenes solo llenan lugares vacíos,
  // salvo que se pida reemplazarlas. sincronizar = false deja la recarga para después (modo pendientes).
  const completarDisco = async (disco, datos, { imagen, contratapa, reemplazar = {}, sincronizar: recargar = true } = {}) => {
    await rpc('completar_disco', { p_disco: disco.id, p_datos: datos })
    const banda = bandasPorId.get(disco.banda_id)
    buscarLogoSiFalta(banda, banda?.mbid ?? datos.banda_mbid)
    buscarGenerosSiFalta(banda, banda?.mbid ?? datos.banda_mbid)
    traerDatosSiFalta(banda, banda?.mbid ?? datos.banda_mbid)
    if (imagen && (!disco.tapa_path || reemplazar.tapa)) await ponerImagen(disco, 'tapa_path', imagen)
    if (contratapa && (!disco.contratapa_path || reemplazar.contratapa)) await ponerImagen(disco, 'contratapa_path', contratapa)
    if (recargar) await sincronizar()
  }

  const marcarSinCoincidencia = async (disco, { sincronizar: recargar = true } = {}) => {
    const { error: err } = await supabase.from('discos').update({ mb_estado: 'sin_coincidencia' }).eq('id', disco.id)
    if (err) throw err
    if (recargar) await sincronizar()
  }

  const borrarDisco = async (disco) => {
    const { error: err } = await supabase.from('discos').delete().eq('id', disco.id)
    if (err) throw err
    await borrarImagenes([disco.tapa_path, disco.contratapa_path]).catch(() => {})
    await borrarBandaSinUso(disco.banda_id, { disco: disco.id })
    await sincronizar()
  }

  // Una banda sin discos ni deseados ya no aparece en ningún lado: se limpia. disco y deseado: los que se acaban de
  // quitar. Si los datos de esta pantalla quedaron viejos y la banda tiene un disco nuevo, la base no deja borrarla.
  const borrarBandaSinUso = async (bandaId, { disco, deseado } = {}) => {
    const enUso = datos.discos.some((d) => d.id !== disco && d.banda_id === bandaId) || deseados.some((d) => d.id !== deseado && d.banda_id === bandaId)
    if (enUso) return
    const banda = bandasPorId.get(bandaId)
    const { error: errBanda } = await supabase.from('bandas').delete().eq('id', bandaId)
    if (!errBanda) await borrarImagenes([banda?.imagen_path, banda?.logo_path]).catch(() => {})
  }

  // ─── Deseados ──────────────────────────────────────────────────────────
  // Si la banda no existe, se crea (no aparece en las pestañas hasta tener un disco) y se enlaza al artista elegido.
  // Devuelve { estado: 'ok' } o { estado: 'repetido' } si otro miembro lo agregó mientras tanto.
  const agregarDeseado = async ({ banda, bandaTalCual = false, titulo, formato = null, anio = null, mb_release_group = null, mbid = null }) => {
    const destino = await bandaPorNombre(banda, { talCual: bandaTalCual })
    const { error: err } = await supabase.from('deseados').insert({ banda_id: destino.id, titulo: formatearTitulo(titulo), formato, anio, mb_release_group })
    if (err && err.code !== '23505') throw err
    if (!err && mbid && !destino.mbid) await enlazarBanda(destino, mbid, { recargar: false }).catch(() => {})
    await sincronizar()
    return { estado: err ? 'repetido' : 'ok' }
  }

  const quitarDeseado = async (deseado) => {
    const { error: err } = await supabase.from('deseados').delete().eq('id', deseado.id)
    if (err) throw err
    await borrarBandaSinUso(deseado.banda_id, { deseado: deseado.id })
    await sincronizar()
  }

  const renombrarBanda = async (banda, nombre) => {
    const resultado = await rpc('renombrar_banda', { p_banda: banda.id, p_nombre: nombre.trim() })
    if (resultado.estado === 'ok') await sincronizar()
    return resultado
  }

  const fusionarBandas = async (origen, destino) => {
    const resultado = await rpc('fusionar_bandas', { p_origen: origen.id, p_destino: destino.id })
    await borrarImagenes(resultado.huerfanas ?? []).catch(() => {})
    await sincronizar()
    return resultado
  }

  const cambiarImagenBanda = async (banda, imagen) => {
    const anterior = banda.imagen_path
    const ruta = imagen ? await subirImagen(uid, 'bandas', banda.id, imagen) : null
    const { error: err } = await supabase.from('bandas').update({ imagen_path: ruta }).eq('id', banda.id)
    if (err) throw err
    if (anterior) await borrarImagenes([anterior]).catch(() => {})
    await sincronizar()
  }

  // logo: { blob, invertir } para poner o reemplazar, null para quitar. Siempre marca que ya se buscó,
  // así un logo quitado no vuelve solo.
  const cambiarLogoBanda = async (banda, logo, { recargar = true } = {}) => {
    const anterior = banda.logo_path
    const ruta = logo ? await subirImagen(uid, 'bandas', `${banda.id}-logo`, logo.blob) : null
    const { error: err } = await supabase
      .from('bandas')
      .update({ logo_path: ruta, logo_invertir: logo?.invertir ?? false, logo_buscado_en: new Date().toISOString() })
      .eq('id', banda.id)
    if (err) throw err
    if (anterior) await borrarImagenes([anterior]).catch(() => {})
    if (recargar) await sincronizar()
  }

  // Solo cambia si el logo guardado se muestra invertido: no lo vuelve a subir ni toca logo_buscado_en.
  const cambiarInvertirLogo = async (banda, invertir, { recargar = true } = {}) => {
    const { error: err } = await supabase.from('bandas').update({ logo_invertir: invertir }).eq('id', banda.id)
    if (err) throw err
    if (recargar) await sincronizar()
  }

  // Logo de Wikidata para el artista, procesado (o null si no tiene).
  const buscarLogo = async (mbid, opciones) => {
    const blob = await musicbrainz.logoDeArtista(mbid, opciones)
    return blob ? procesarLogo(blob) : null
  }

  // Al quedar enlazada, una banda que nunca buscó su logo lo busca una vez, en segundo plano.
  // Una falla de red no marca nada: se reintenta en otra oportunidad.
  const buscarLogoSiFalta = (banda, mbid) => {
    if (!banda || !mbid || banda.logo_path || banda.logo_buscado_en || logosVistos.current.has(banda.id)) return
    logosVistos.current.add(banda.id)
    ;(async () => {
      try {
        const logo = await buscarLogo(mbid)
        if (logo) await cambiarLogoBanda(banda, logo)
        else await supabase.from('bandas').update({ logo_buscado_en: new Date().toISOString() }).eq('id', banda.id)
      } catch {
        logosVistos.current.delete(banda.id)
      }
    })()
  }

  // Tipo, origen, años e integrantes desde MusicBrainz: se guardan en la banda (mb_datos) con la fecha, y reemplazan
  // los anteriores; las correcciones no se tocan. El filtro por mbid evita guardar los de otro artista si el enlace
  // cambió mientras tanto.
  const traerDatosBanda = async (banda, mbid = banda?.mbid) => {
    const mb_datos = await musicbrainz.datosDeArtista(mbid)
    const { error: err } = await supabase.from('bandas').update({ mb_datos, mb_datos_en: new Date().toISOString() }).eq('id', banda.id).eq('mbid', mbid)
    if (err) throw err
    await sincronizar()
  }

  // Una banda enlazada que nunca los trajo los pide una vez por sesión, en segundo plano (al abrir su ficha o al
  // enlazarla). Una falla no marca nada: se vuelve a intentar la próxima vez.
  const traerDatosSiFalta = (banda, mbid = banda?.mbid) => {
    if (!banda || !mbid || banda.mb_datos_en || datosVistos.current.has(banda.id)) return
    datosVistos.current.add(banda.id)
    traerDatosBanda(banda, mbid).catch(() => datosVistos.current.delete(banda.id))
  }

  // Los campos corregidos en la app (lib/bandaDatos.js): reemplazan a los anteriores.
  const corregirDatosBanda = async (banda, correcciones, { recargar = true } = {}) => {
    const { error: err } = await supabase.from('bandas').update({ correcciones }).eq('id', banda.id)
    if (err) throw err
    if (recargar) await sincronizar()
  }

  // Géneros revisados a mano (Editar banda o "Completar géneros"): la banda queda lista, aunque no tenga ninguno.
  const cambiarGenerosBanda = async (banda, generos, { recargar = true } = {}) => {
    const { error: err } = await supabase.from('bandas').update({ generos, generos_estado: 'listo' }).eq('id', banda.id)
    if (err) throw err
    if (recargar) await sincronizar()
  }

  // Enlaza la banda a un artista de MusicBrainz sin tocar sus discos, y busca su logo si le falta.
  // Los géneros no: se enlaza desde "Completar géneros", que es donde se revisan (y Saltar la deja pendiente).
  // Devuelve la banda como quedó en la base: la que se recibe puede no reflejar un cambio recién hecho (logo, unión).
  const enlazarBanda = async (banda, mbid, { recargar = true } = {}) => {
    const { data, error: err } = await supabase.from('bandas').update({ mbid }).eq('id', banda.id).select().single()
    if (err) throw err
    buscarLogoSiFalta(data, mbid)
    traerDatosSiFalta(data, mbid)
    if (recargar) await sincronizar()
    return data
  }

  // Al quedar enlazada, una banda con los géneros sin revisar toma los propuestos por MusicBrainz, una vez,
  // en segundo plano y sin avisar. Sin propuestos sigue pendiente (para "Completar géneros"); una falla no marca
  // nada. El filtro por estado en el update evita pisar una edición hecha mientras tanto.
  const buscarGenerosSiFalta = (banda, mbid) => {
    if (!banda || !mbid || banda.generos_estado === 'listo' || generosVistos.current.has(banda.id)) return
    generosVistos.current.add(banda.id)
    ;(async () => {
      try {
        const { propuestos } = elegirGeneros(await musicbrainz.generosDeArtista(mbid), maximoGeneros)
        if (!propuestos.length) return
        const catalogo = generosDelCatalogo(datos.bandas)
        const { error: err } = await supabase
          .from('bandas')
          .update({ generos: propuestos.map((g) => resolverGenero(g, catalogo)), generos_estado: 'listo' })
          .eq('id', banda.id)
          .eq('generos_estado', 'pendiente')
        if (err) throw err
        await sincronizar()
      } catch {
        generosVistos.current.delete(banda.id)
      }
    })()
  }

  // Máximo de géneros por banda, del catálogo (lo ven todos los miembros). Bajarlo no le quita géneros a nadie.
  const cambiarMaximoGeneros = async (maximo) => {
    const { error: err } = await supabase.from('ajustes_catalogo').update({ maximo_generos: maximo }).eq('id', true)
    if (err) throw err
    await sincronizar()
  }

  const importar = async (items, duplicados) => {
    const resumen = await rpc('importar_discos', {
      p_items: items.map(({ banda, titulo, formato, copias, anio, fecha_carga, spotify_url, estado_disco, observacion, origen, regalo_de }) => ({
        banda, titulo, formato, copias, anio, fecha_carga, spotify_url, estado: estado_disco, observacion, origen, regalo_de,
      })),
      p_duplicados: duplicados,
    })
    await sincronizar()
    return resumen
  }

  const cerrarSesion = async () => {
    borrar(CLAVE_CACHE)
    await borrarImagenesCacheadas()
    await supabase.auth.signOut()
  }

  const valor = {
    ...datos,
    deseados,
    bandasPorId,
    discosPorId,
    online,
    miembro,
    sincronizando,
    error,
    carga: estadoDeCarga({ actualizadoEn: datos.actualizadoEn, sincronizando, online, error }),
    sincronizar,
    procesarImagen,
    agregarDisco,
    sumarCopia,
    actualizarDisco,
    completarDisco,
    marcarSinCoincidencia,
    borrarDisco,
    agregarDeseado,
    quitarDeseado,
    renombrarBanda,
    fusionarBandas,
    cambiarImagenBanda,
    cambiarLogoBanda,
    cambiarInvertirLogo,
    buscarLogo,
    cambiarGenerosBanda,
    traerDatosBanda,
    traerDatosSiFalta,
    corregirDatosBanda,
    enlazarBanda,
    buscarGenerosSiFalta,
    maximoGeneros,
    ajusteGenerosLeido: datos.maximoGeneros != null,
    cambiarMaximoGeneros,
    importar,
    cerrarSesion,
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export const useCatalogo = () => useContext(Contexto)
