import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { EditorEstado } from '../componentes/Estado.jsx'
import { CampoBanda, CampoDisco, Copias, HojaEdiciones, SelectorImagen } from '../componentes/Formulario.jsx'
import { IconoFormato, IconoRegalo } from '../componentes/Iconos.jsx'
import { Imagen } from '../componentes/Portadas.jsx'
import { useSalirSinGuardar } from '../componentes/SalirSinGuardar.jsx'
import { TemasPlegables } from '../componentes/Temas.jsx'
import { Boton, Campo, Dialogo, Encabezado, Segmentado } from '../componentes/ui.jsx'
import { hayCambios, imagenAMano } from '../lib/cambios.js'
import { fechaLocal, leerAnio, limpiarLinkSpotify, mediodiaLocal } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { coincideFormato, describirEdicion, elegirEdicion } from '../lib/discografia.js'
import { mensajeError } from '../lib/errores.js'
import { estadoDe, estadoDelFormato, tieneEstado } from '../lib/estado.js'
import { ORDEN, etiquetaDe, formatosEnTexto, singular } from '../lib/formatos.js'
import { OPCIONES_CONTRATAPA, imagenesDeMusicbrainz } from '../lib/imagen.js'
import { datosParaGuardar, musicbrainz } from '../lib/musicbrainz.js'
import { LARGO_REGALO_DE, ORIGENES, ORIGEN_AL_CARGAR, datosDeOrigen } from '../lib/origen.js'
import { irAlPrimerError } from '../lib/primerError.js'
import { navegar, subir } from '../lib/router.js'
import { formatearTitulo, normalizar } from '../lib/texto.js'
import { OCUPADO, useConsultaMb } from '../lib/useConsultaMb.js'

const OPCIONES_FORMATO = ORDEN.map((f) => ({ valor: f, texto: etiquetaDe(f), icono: <IconoFormato formato={f} /> }))
const OPCIONES_ORIGEN = Object.entries(ORIGENES).map(([valor, texto]) => ({ valor, texto, icono: valor === 'regalo' ? <IconoRegalo /> : undefined }))

// Alta (sin disco) o edición (con disco). En la edición se guarda tal cual lo escrito.
export default function FormDisco({ disco, inicial = {} }) {
  const catalogo = useCatalogo()
  const { bandas, bandasPorId, deseados, online } = catalogo
  // El deseado del que viene este alta. Se guarda al encontrarlo: al resolverse, sale de la lista con esta pantalla
  // abierta. Se sigue buscando porque, al recargar, la copia del dispositivo puede no tenerlo todavía.
  const deseadoGuardado = useRef(null)
  if (inicial.deseado) deseadoGuardado.current ??= deseados.find((d) => d.id === inicial.deseado) ?? null
  const deseado = deseadoGuardado.current
  const editando = Boolean(disco)
  // En la edición, MusicBrainz se consulta recién al cambiar la banda o el nombre.
  const [cambioNombre, setCambioNombre] = useState(false)
  const conMusicbrainz = online && (!editando || cambioNombre)
  const [banda, setBanda] = useState(editando ? (bandasPorId.get(disco.banda_id)?.nombre ?? '') : (inicial.banda ?? ''))
  const [titulo, setTitulo] = useState(editando ? disco.titulo : (inicial.titulo ?? ''))
  const [formato, setFormato] = useState(editando ? disco.formato : (inicial.formato ?? null))
  const [copias, setCopias] = useState(editando ? disco.copias : 1)
  const [anioTexto, setAnioTexto] = useState(editando ? String(disco.anio ?? '') : String(deseado?.anio ?? ''))
  const [spotify, setSpotify] = useState(editando ? (disco.spotify_url ?? '') : '')
  // Si no se toca, no se manda: en el alta queda el momento exacto, aunque el formulario siga abierto al otro día.
  const [fechaInicial] = useState(() => fechaLocal(editando ? disco.fecha_carga : new Date()))
  const [fecha, setFecha] = useState(fechaInicial)
  const [origen, setOrigen] = useState(editando ? (disco.origen ?? null) : ORIGEN_AL_CARGAR)
  const [regaloDe, setRegaloDe] = useState(editando ? (disco.regalo_de ?? '') : '')
  const [estado, setEstado] = useState(editando ? estadoDe(disco) : [])
  const [observacion, setObservacion] = useState(editando ? (disco.observacion ?? '') : '')
  // "Más datos" arranca plegado, salvo que el disco ya tenga un estado.
  const [conEstadoInicial] = useState(editando && tieneEstado(disco))
  const hoy = fechaLocal(new Date())
  const [imagen, setImagen] = useState(undefined)
  const [contratapa, setContratapa] = useState(undefined)
  // Si la usuaria eligió o quitó una imagen, MusicBrainz ya no la pisa.
  const [propias, setPropias] = useState({ tapa: false, contratapa: false })
  // En la edición: si la imagen de MusicBrainz reemplaza a la que el disco ya tiene.
  const [reemplazar, setReemplazar] = useState({ tapa: false, contratapa: false })
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [errorGeneral, setErrorGeneral] = useState(null)
  const [duplicado, setDuplicado] = useState(null)
  const [conflicto, setConflicto] = useState(null)

  // ─── MusicBrainz ──────────────────────────────────────────────────────
  const [artistaMb, setArtistaMb] = useState(null) // artista elegido para una banda que no está en el catálogo
  // Un deseado elegido de MusicBrainz deja el disco elegido, así busca ediciones, tapa y temas sin volver a elegirlo.
  const [discoMb, setDiscoMb] = useState(() =>
    deseado?.mb_release_group ? { id: deseado.mb_release_group, titulo: deseado.titulo, anio: deseado.anio, artista: null } : null,
  )
  const [edicionManual, setEdicionManual] = useState(null) // id elegido a mano, 'ninguna' o null (automática)
  const [eligiendoEdicion, setEligiendoEdicion] = useState(false)

  const bandaLocal = bandas.find((b) => b.nombre_norm === normalizar(banda))
  const artistaElegido = artistaMb && normalizar(artistaMb.nombre) === normalizar(banda) ? artistaMb : null
  const artista = bandaLocal?.mbid ?? artistaElegido?.id ?? null

  const ediciones = useConsultaMb(conMusicbrainz && discoMb ? discoMb.id : null, (signal) => musicbrainz.edicionesDeDisco(discoMb.id, { signal }))
  const automatica = useMemo(() => (ediciones.datos ? elegirEdicion(ediciones.datos, formato) : null), [ediciones.datos, formato])
  const edicion =
    !discoMb || edicionManual === 'ninguna'
      ? null
      : edicionManual
        ? (ediciones.datos?.find((e) => e.id === edicionManual) ?? null)
        : (automatica?.edicion ?? null)
  const temas = useConsultaMb(edicion ? edicion.id : null, (signal) => musicbrainz.temasDeEdicion(edicion.id, { signal }))
  const imagenesMb = useConsultaMb(edicion ? edicion.id : null, (signal) => imagenesDeMusicbrainz(edicion.id, signal))
  const consultasMb = [ediciones, temas, imagenesMb]
  const errorMb = consultasMb.some((c) => c.error)
  // Repite solo lo que falló; lo que ya llegó queda.
  const reintentarMb = () => consultasMb.filter((c) => c.error).forEach((c) => c.reintentar())

  // Las imágenes de la edición llenan los lugares que la usuaria no tocó; sin edición, se sacan.
  // Una imagen que el disco ya tiene solo se reemplaza si la usuaria lo marcó.
  const conTapa = Boolean(editando && disco.tapa_path)
  const conContratapa = Boolean(editando && disco.contratapa_path)
  useEffect(() => {
    if (!propias.tapa && (!conTapa || reemplazar.tapa)) setImagen(imagenesMb.datos?.tapa ?? undefined)
    if (!propias.contratapa && (!conContratapa || reemplazar.contratapa)) setContratapa(imagenesMb.datos?.contratapa ?? undefined)
  }, [imagenesMb.datos]) // eslint-disable-line react-hooks/exhaustive-deps

  // cara: 'tapa' | 'contratapa'. Al desmarcar vuelve la que el disco tenía.
  const marcarReemplazo = (cara, si) => {
    const poner = cara === 'tapa' ? setImagen : setContratapa
    setReemplazar((r) => ({ ...r, [cara]: si }))
    setPropias((p) => ({ ...p, [cara]: false }))
    poner(si ? imagenesMb.datos[cara] : undefined)
  }

  // Lo que la persona puede tocar. Las imágenes que completa MusicBrainz no cuentan; marcar que reemplacen, sí.
  const actual = {
    banda,
    titulo,
    formato,
    copias,
    anio: anioTexto,
    spotify,
    fecha,
    origen,
    regaloDe: origen === 'regalo' ? regaloDe : '',
    estado,
    observacion,
    disco: discoMb?.id ?? null,
    edicion: edicionManual,
    tapa: imagenAMano(propias.tapa, imagen, imagenesMb.datos?.tapa),
    contratapa: imagenAMano(propias.contratapa, contratapa, imagenesMb.datos?.contratapa),
    reemplazarTapa: reemplazar.tapa,
    reemplazarContratapa: reemplazar.contratapa,
  }
  const [alAbrir] = useState(actual)
  const { pregunta, soltar } = useSalirSinGuardar(hayCambios(alAbrir, actual), () => {
    setEligiendoEdicion(false)
    setDuplicado(null)
    setConflicto(null)
  })

  const elegirDisco = (d) => {
    setEdicionManual(null)
    setDiscoMb(d)
    if (!d) return
    setTitulo(formatearTitulo(d.titulo))
    if (d.anio) setAnioTexto(String(d.anio))
  }

  const cambiarBanda = (texto) => {
    setBanda(texto)
    setCambioNombre(true)
    if (discoMb) elegirDisco(null)
  }

  // Una edición elegida a mano que no es del formato nuevo vuelve a la automática. "Ninguna" se respeta.
  const cambiarFormato = (f) => {
    setFormato(f)
    setEstado((e) => estadoDelFormato(e, f))
    const manual = ediciones.datos?.find((e) => e.id === edicionManual)
    if (manual && !coincideFormato(manual, f)) setEdicionManual(null)
  }

  // Escribir otro título suelta el disco elegido.
  const cambiarTitulo = (texto) => {
    setTitulo(texto)
    setCambioNombre(true)
    if (discoMb && normalizar(texto) !== normalizar(formatearTitulo(discoMb.titulo))) elegirDisco(null)
  }

  const datosMb = () => {
    const base = discoMb
      ? datosParaGuardar({ artista: artista ?? discoMb.artista?.id, disco: discoMb, edicion, temas: temas.datos })
      : artista
        ? { banda_mbid: artista }
        : {}
    return { ...base, anio: leerAnio(anioTexto).anio }
  }

  const validar = () => {
    const e = {}
    if (!banda.trim()) e.banda = 'Falta la banda'
    if (!titulo.trim()) e.titulo = 'Falta el título'
    if (!formato) e.formato = `Elegí ${formatosEnTexto()}`
    if (!Number.isInteger(copias) || copias < 1) e.copias = 'El mínimo es 1 copia'
    const { error: errorAnio } = leerAnio(anioTexto)
    if (errorAnio) e.anio = errorAnio
    if (spotify.trim() && !limpiarLinkSpotify(spotify)) e.spotify = 'Tiene que ser el link de un álbum o una playlist de open.spotify.com'
    if (!fecha) e.fecha = 'Elegí una fecha'
    else if (fecha > hoy) e.fecha = 'La fecha no puede ser futura'
    // Se dibujan ya: el foco va al primero en cada intento, también si el error es el mismo.
    flushSync(() => setErrores(e))
    return Object.keys(e).length === 0
  }

  const guardar = async (ev) => {
    ev.preventDefault()
    if (!validar()) return irAlPrimerError(ev.currentTarget)
    const fecha_carga = fecha !== fechaInicial ? mediodiaLocal(fecha) : undefined
    setGuardando(true)
    setErrorGeneral(null)
    try {
      if (editando) {
        const r = await catalogo.actualizarDisco(disco, {
          banda,
          titulo,
          formato,
          copias,
          anio: leerAnio(anioTexto).anio,
          fecha_carga,
          datosMb: datosMb(),
          bandaTalCual: Boolean(artistaElegido && !bandaLocal),
          spotify_url: limpiarLinkSpotify(spotify),
          imagen,
          contratapa,
          estado,
          observacion: observacion.trim() || null,
          origen: datosDeOrigen(origen, regaloDe),
        })
        if (r.estado === 'conflicto') setConflicto(r.existente)
        else {
          soltar()
          subir(`disco/${disco.id}`)
        }
      } else {
        const r = await catalogo.agregarDisco({
          banda,
          titulo,
          formato,
          copias,
          imagen,
          contratapa,
          datos: datosMb(),
          bandaTalCual: Boolean(artistaElegido && !bandaLocal),
          estado,
          observacion: observacion.trim() || null,
          fecha_carga,
          origen: datosDeOrigen(origen, regaloDe),
        })
        if (r.estado === 'duplicado') setDuplicado(r.disco)
        else {
          await resolverDeseado()
          soltar()
          navegar(`disco/${r.disco.id}`, { reemplazar: true })
        }
      }
    } catch (e) {
      setErrorGeneral(mensajeError(e))
    } finally {
      setGuardando(false)
    }
  }

  // El disco ya está cargado: si no se pudo sacar el deseado, se quita a mano.
  const resolverDeseado = () => (deseado ? catalogo.quitarDeseado(deseado).catch(() => {}) : null)

  const sumarCopia = async () => {
    setGuardando(true)
    try {
      await catalogo.sumarCopia(duplicado, copias, imagen ?? undefined, contratapa ?? undefined, datosMb())
      await resolverDeseado()
      soltar()
      navegar(`disco/${duplicado.id}`, { reemplazar: true })
    } catch (e) {
      setErrorGeneral(mensajeError(e, 'sumar la copia'))
      setDuplicado(null)
    } finally {
      setGuardando(false)
    }
  }

  const cargandoTemas = Boolean(edicion) && temas.cargando
  // En la edición también se esperan las ediciones: guardar antes borraría los temas viejos sin tener los nuevos.
  const cargandoEdiciones = editando && Boolean(discoMb) && ediciones.cargando

  return (
    <>
      <Encabezado titulo={editando ? 'Editar disco' : 'Agregar disco'} atras={editando ? `disco/${disco.id}` : ''} />
      <form onSubmit={guardar} className="mx-auto max-w-md space-y-7 px-5 pt-6 pb-16" noValidate>
        <CampoBanda
          valor={banda}
          onChange={cambiarBanda}
          onElegirMb={setArtistaMb}
          enlazada={Boolean(artistaElegido)}
          conMusicbrainz={conMusicbrainz}
          error={errores.banda}
          autoFocus={!editando && !inicial.banda}
        />
        <Segmentado etiqueta="Formato" opciones={OPCIONES_FORMATO} valor={formato} onChange={cambiarFormato} error={errores.formato} />
        {online ? (
          <CampoDisco
            valor={titulo}
            onChange={cambiarTitulo}
            onElegir={elegirDisco}
            banda={banda}
            artista={artista}
            conMusicbrainz={conMusicbrainz}
            error={errores.titulo}
          />
        ) : (
          <Campo etiqueta="Disco" value={titulo} onChange={(e) => setTitulo(e.target.value)} error={errores.titulo} autoComplete="off" autoCapitalize="words" />
        )}

        {discoMb && (
          <div>
            <p className="etiqueta text-xs text-suave">Edición</p>
            <button
              type="button"
              disabled={!ediciones.datos?.length}
              onClick={() => setEligiendoEdicion(true)}
              className="mt-1 flex min-h-11 w-full items-center border-b border-control text-left text-lg disabled:opacity-60"
            >
              <span className="min-w-0 flex-1 truncate">
                {ediciones.cargando ? 'Buscando ediciones…' : edicion ? describirEdicion(edicion) : 'Ninguna'}
              </span>
              <span className="text-acento-texto">▾</span>
            </button>
            {edicion && formato && !coincideFormato(edicion, formato) && (
              <p className="mt-1 text-sm text-acento-texto">No encontramos la edición en {singular(formato)}.</p>
            )}
            {ediciones.datos && !ediciones.datos.length && <p className="mt-1 text-sm font-light text-suave">MusicBrainz no tiene ediciones de este disco.</p>}
            {(ediciones.insistiendo || temas.insistiendo) && <p role="status" className="mt-1 text-sm font-light text-suave">{OCUPADO}</p>}
            {errorMb && (
              <div className="mt-1 flex items-center gap-3">
                <p className="min-w-0 flex-1 text-sm font-light text-suave">MusicBrainz no responde: podés guardar igual, sin esos datos.</p>
                <Boton variante="secundario" className="shrink-0 px-3" onClick={reintentarMb}>
                  Reintentar
                </Boton>
              </div>
            )}
          </div>
        )}

        <Campo
          etiqueta="Año (opcional)"
          inputMode="numeric"
          maxLength={4}
          placeholder="1986"
          value={anioTexto}
          onChange={(e) => setAnioTexto(e.target.value)}
          error={errores.anio}
          autoComplete="off"
        />
        <Copias valor={copias} onChange={setCopias} />
        <SelectorImagen
          etiqueta="Tapa"
          actual={editando && disco.tapa_path ? <Imagen ruta={disco.tapa_path} /> : null}
          valor={imagen}
          onChange={(v) => {
            setImagen(v)
            setPropias((p) => ({ ...p, tapa: true }))
            setReemplazar((r) => ({ ...r, tapa: false }))
          }}
          deshabilitado={guardando}
        />
        {conTapa && imagenesMb.datos?.tapa && (
          <Reemplazo valor={reemplazar.tapa} onChange={(si) => marcarReemplazo('tapa', si)}>
            Reemplazar la tapa por la de MusicBrainz
          </Reemplazo>
        )}
        <SelectorImagen
          etiqueta="Contratapa (lista de temas)"
          actual={editando && disco.contratapa_path ? <Imagen ruta={disco.contratapa_path} ajuste="contain" /> : null}
          valor={contratapa}
          onChange={(v) => {
            setContratapa(v)
            setPropias((p) => ({ ...p, contratapa: true }))
            setReemplazar((r) => ({ ...r, contratapa: false }))
          }}
          deshabilitado={guardando}
          opciones={OPCIONES_CONTRATAPA}
          ajuste="contain"
        />
        {conContratapa && imagenesMb.datos?.contratapa && (
          <Reemplazo valor={reemplazar.contratapa} onChange={(si) => marcarReemplazo('contratapa', si)}>
            Reemplazar la contratapa por la de MusicBrainz
          </Reemplazo>
        )}
        {edicion && imagenesMb.cargando && <p className="text-sm font-light text-suave">Bajando tapa y contratapa…</p>}
        {edicion && <TemasPlegables temas={temas.datos} />}
        {editando && (
          <Campo
            etiqueta="Link de Spotify (opcional)"
            type="url"
            inputMode="url"
            placeholder="https://open.spotify.com/album/…"
            value={spotify}
            onChange={(e) => setSpotify(e.target.value)}
            error={errores.spotify}
            ayuda="Si lo dejás vacío, se busca por banda y título."
          />
        )}
        <details className="border-y border-metal/40" open={conEstadoInicial}>
          <summary className="etiqueta flex min-h-12 cursor-pointer items-center text-sm">Más datos</summary>
          <div className="space-y-5 pb-4">
            <EditorEstado formato={formato} estado={estado} onEstado={setEstado} observacion={observacion} onObservacion={setObservacion} />
            <Campo etiqueta="Fecha de carga" type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} error={errores.fecha} />
            {/* Opcional: tocar la opción elegida la quita. */}
            <Segmentado etiqueta="Origen (opcional)" opciones={OPCIONES_ORIGEN} valor={origen} onChange={(o) => setOrigen(o === origen ? null : o)} />
            {origen === 'regalo' && (
              <Campo etiqueta="Regalo de (opcional)" maxLength={LARGO_REGALO_DE} value={regaloDe} onChange={(e) => setRegaloDe(e.target.value)} autoComplete="off" autoCapitalize="words" />
            )}
          </div>
        </details>
        {editando && online && (
          <Boton variante="secundario" className="w-full" onClick={() => navegar(`disco/${disco.id}/completar`)}>
            Completar desde MusicBrainz
          </Boton>
        )}
        {!editando && <p className="text-sm font-light text-suave">Se guarda como compra y con la fecha de hoy. Si fue un regalo o es de otro día, cambialo en “Más datos”.</p>}
        {errorGeneral && <p className="text-sm text-acento-texto">{errorGeneral}</p>}
        <Boton type="submit" className="w-full" disabled={guardando || !online || cargandoTemas || cargandoEdiciones}>
          {!online ? 'Sin conexión' : guardando ? 'Guardando…' : cargandoEdiciones ? 'Buscando ediciones…' : cargandoTemas ? 'Buscando los temas…' : 'Guardar'}
        </Boton>
      </form>

      {eligiendoEdicion && (
        <HojaEdiciones
          ediciones={ediciones.datos ?? []}
          formato={formato}
          valor={edicion?.id ?? 'ninguna'}
          ninguna="Ninguna (solo banda y título)"
          onElegir={(v) => {
            setEdicionManual(v)
            setEligiendoEdicion(false)
          }}
          alCerrar={() => setEligiendoEdicion(false)}
        />
      )}

      {duplicado && (
        <Dialogo
          titulo="Ya lo tenés"
          alCerrar={() => setDuplicado(null)}
          acciones={
            <>
              <Boton variante="fantasma" disabled={guardando} onClick={() => setDuplicado(null)}>
                Cancelar
              </Boton>
              <Boton disabled={guardando} onClick={sumarCopia}>
                {copias > 1 ? `Sumar ${copias} copias` : 'Sumar copia'}
              </Boton>
            </>
          }
        >
          “{duplicado.titulo}” en {singular(formato)} ya está en tu colección ({duplicado.copias}{' '}
          {duplicado.copias === 1 ? 'copia' : 'copias'}).
        </Dialogo>
      )}

      {conflicto !== null && (
        <Dialogo
          titulo="Ya tenés ese disco"
          alCerrar={() => setConflicto(null)}
          acciones={
            <>
              <Boton variante="fantasma" onClick={() => setConflicto(null)}>
                Seguir editando
              </Boton>
              {conflicto && <Boton onClick={() => navegar(`disco/${conflicto.id}`)}>Ir al existente</Boton>}
            </>
          }
        >
          Con esa banda, título y formato ya hay otro disco. Si es el mismo, sumale copias allí y borrá este.
        </Dialogo>
      )}

      {pregunta}
    </>
  )
}

function Reemplazo({ valor, onChange, children }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" checked={valor} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-[var(--acento)]" />
      <span>{children}</span>
    </label>
  )
}
