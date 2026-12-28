import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { CampoBanda, SelectorImagen } from '../componentes/Formulario.jsx'
import { EditorGeneros } from '../componentes/Generos.jsx'
import { IconoBorrar, IconoFormato, IconoMas, IconoSiguiente } from '../componentes/Iconos.jsx'
import { Imagen } from '../componentes/Portadas.jsx'
import { useSalirSinGuardar } from '../componentes/SalirSinGuardar.jsx'
import { Boton, BotonCirculo, Campo, Dialogo, Encabezado, Segmentado, Vacio } from '../componentes/ui.jsx'
import {
  camposCorregidos,
  correccionesAlGuardar,
  datosVisibles,
  edicionDe,
  filaNueva,
  leerEdicion,
  listaDePaises,
  mismasCorrecciones,
} from '../lib/bandaDatos.js'
import { hayCambios } from '../lib/cambios.js'
import { ordenarDiscos } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { elegirGeneros } from '../lib/discografia.js'
import { mensajeError } from '../lib/errores.js'
import { pestanaDe, slugDePestana } from '../lib/formatos.js'
import { mismoGenero, mismosGeneros } from '../lib/generos.js'
import { procesarLogo } from '../lib/imagen.js'
import { musicbrainz } from '../lib/musicbrainz.js'
import { usePreferencias } from '../lib/preferencias.js'
import { navegar, subir } from '../lib/router.js'
import { normalizar } from '../lib/texto.js'

export default function EditarBanda({ id }) {
  const catalogo = useCatalogo()
  const { bandasPorId, discos, online } = catalogo
  // La última pestaña elegida: se vuelve a la ficha por ella si la banda tiene discos ahí.
  const [{ formato: pestana }] = usePreferencias()
  const banda = bandasPorId.get(id)
  const [nombre, setNombre] = useState(banda?.nombre ?? '')
  const [artistaMb, setArtistaMb] = useState(null) // artista de MusicBrainz elegido en el nombre
  const [imagen, setImagen] = useState(undefined)
  const [logo, setLogo] = useState(undefined) // { blob, invertir } nuevo | null (quitar) | undefined (sin cambios)
  // "Invertir colores del logo": arranca con lo guardado y toma lo detectado cada vez que cambia el logo.
  const [invertirLogo, setInvertirLogo] = useState(banda?.logo_invertir ?? false)
  const [generos, setGeneros] = useState(banda?.generos ?? [])
  // Tipo, origen, años e integrantes, como texto: lo que se ve en la ficha (MusicBrainz con las correcciones).
  const [datosBanda, setDatosBanda] = useState(() => edicionDe(datosVisibles(banda)))
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [conflicto, setConflicto] = useState(null)
  const suyos = useMemo(() => ordenarDiscos(discos.filter((d) => d.banda_id === id), 'az'), [discos, id])

  // El artista elegido vale mientras el nombre siga siendo el suyo; escribir otra cosa lo suelta.
  const artistaElegido = artistaMb && normalizar(artistaMb.nombre) === normalizar(nombre) ? artistaMb : null
  const mbid = artistaElegido?.id ?? banda?.mbid

  const actual = { nombre, imagen, logo, invertirLogo: Boolean(invertirLogo), generos }
  const [alAbrir] = useState({ ...actual, datosBanda })
  const conCambios = Boolean(banda) && (hayCambios(alAbrir, actual) || mbid !== banda.mbid || camposCorregidos(datosBanda, alAbrir.datosBanda).size > 0)
  const { pregunta, soltar } = useSalirSinGuardar(conCambios, () => setConflicto(null))

  if (!banda) {
    return (
      <>
        <Encabezado titulo="Editar banda" atras="" />
        <Vacio titulo="No encontramos esa banda" />
      </>
    )
  }

  const pestanaDestino = suyos.some((d) => pestanaDe(d.formato) === pestana) ? pestana : (pestanaDe(suyos[0]?.formato) ?? pestana)
  // Vuelve a la banda que se estaba editando; al unir, esa entrada pasa a ser la de la otra banda.
  const irABanda = (bandaId) => {
    soltar()
    subir(`${slugDePestana(pestanaDestino)}/banda/${bandaId}`, { en: `banda/${id}` })
  }

  // Enlaza al artista elegido y, si sus géneros siguen sin revisar, trae los de MusicBrainz.
  // enlazarBanda devuelve la banda como quedó: así no se pisan un logo o unos géneros recién puestos.
  const enlazar = async (destino) => {
    const enlazada = await catalogo.enlazarBanda(destino, artistaElegido.id)
    catalogo.buscarGenerosSiFalta(enlazada, artistaElegido.id)
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setError('Falta el nombre')
    const leidos = leerEdicion(datosBanda, banda.mb_datos)
    if (leidos.error) return setError(leidos.error)
    setGuardando(true)
    setError(null)
    try {
      if (imagen !== undefined) await catalogo.cambiarImagenBanda(banda, imagen)
      if (logo !== undefined) await catalogo.cambiarLogoBanda(banda, logo && { ...logo, invertir: invertirLogo })
      else if (banda.logo_path && invertirLogo !== banda.logo_invertir) await catalogo.cambiarInvertirLogo(banda, invertirLogo)
      // Solo si cambiaron: así guardar otra cosa no da por revisados unos géneros pendientes.
      if (!mismosGeneros(generos, banda.generos ?? [])) await catalogo.cambiarGenerosBanda(banda, generos)
      // Solo lo que difiere de MusicBrainz; lo que quedó igual deja de estar corregido.
      const correcciones = correccionesAlGuardar(banda.mb_datos, leidos.valores)
      if (!mismasCorrecciones(correcciones, banda.correcciones)) await catalogo.corregirDatosBanda(banda, correcciones)
      if (nombre.trim() !== banda.nombre) {
        const r = await catalogo.renombrarBanda(banda, nombre)
        if (r.estado === 'conflicto') {
          setConflicto(r.banda)
          return
        }
      }
      // Después de renombrar: con conflicto no se llega acá, así cancelar la unión no deja la banda enlazada.
      if (artistaElegido && artistaElegido.id !== banda.mbid) await enlazar(banda)
      irABanda(banda.id)
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setGuardando(false)
    }
  }

  const unir = async () => {
    setGuardando(true)
    try {
      await catalogo.fusionarBandas(banda, conflicto)
      // La que queda toma el artista elegido si no estaba enlazada.
      if (artistaElegido && !conflicto.mbid) await enlazar(conflicto)
      irABanda(conflicto.id)
    } catch (e) {
      setError(mensajeError(e, 'unir las bandas'))
      setConflicto(null)
    } finally {
      setGuardando(false)
    }
  }

  const discosDelConflicto = conflicto ? discos.filter((d) => d.banda_id === conflicto.id).length : 0

  return (
    <>
      <Encabezado titulo="Editar banda" atras={`${slugDePestana(pestanaDestino)}/banda/${id}`} />
      <form onSubmit={guardar} className="mx-auto max-w-md space-y-7 px-5 pt-6 pb-16" noValidate>
        <CampoBanda valor={nombre} onChange={setNombre} onElegirMb={setArtistaMb} banda={banda} elegido={artistaElegido} conMusicbrainz={online} />
        {/* Otro artista descarta los géneros que se trajeron del anterior. */}
        <SelectorGeneros key={mbid} mbid={mbid} valor={generos} onChange={setGeneros} deshabilitado={guardando} />
        <DatosDeLaBanda banda={banda} valor={datosBanda} onChange={setDatosBanda} deshabilitado={guardando} />
        <SelectorImagen
          etiqueta="Imagen de la banda"
          actual={banda.imagen_path ? <Imagen ruta={banda.imagen_path} /> : null}
          valor={imagen}
          onChange={setImagen}
          deshabilitado={guardando}
        />
        <SelectorLogo
          banda={banda}
          mbid={mbid}
          valor={logo}
          onChange={(nuevo) => {
            setLogo(nuevo)
            setInvertirLogo(nuevo ? nuevo.invertir : banda.logo_invertir)
          }}
          invertir={invertirLogo}
          onInvertir={setInvertirLogo}
          deshabilitado={guardando}
        />
        {error && <p className="text-sm text-acento-texto">{error}</p>}
        <Boton type="submit" className="w-full" disabled={guardando || !online}>
          {!online ? 'Sin conexión' : guardando ? 'Guardando…' : 'Guardar'}
        </Boton>

        <section>
          <h2 className="etiqueta text-xs text-suave">Sus discos ({suyos.length})</h2>
          <ul className="mt-2 border-t border-metal/40">
            {suyos.map((d) => (
              <li key={d.id}>
                <button type="button" onClick={() => navegar(`disco/${d.id}`)} className="flex min-h-12 w-full items-center gap-3 border-b border-metal/40 text-left">
                  <IconoFormato formato={d.formato} className="size-5 text-suave" />
                  <span className="min-w-0 flex-1 truncate">{d.titulo}</span>
                  <IconoSiguiente className="size-4 text-suave" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </form>

      {conflicto && (
        <Dialogo
          titulo="Ya existe esa banda"
          alCerrar={() => !guardando && setConflicto(null)}
          acciones={
            <>
              <Boton variante="fantasma" disabled={guardando} onClick={() => setConflicto(null)}>
                Cancelar
              </Boton>
              <Boton disabled={guardando} onClick={unir}>
                {guardando ? 'Uniendo…' : 'Unir las dos'}
              </Boton>
            </>
          }
        >
          Ya tenés «{conflicto.nombre}» ({discosDelConflicto} {discosDelConflicto === 1 ? 'disco' : 'discos'}). Si las unís, los discos de «{banda.nombre}» pasan
          a «{conflicto.nombre}» y los repetidos suman copias.
        </Dialogo>
      )}

      {pregunta}
    </>
  )
}

const TIPOS_EDICION = [
  { valor: 'grupo', texto: 'Grupo' },
  { valor: 'solista', texto: 'Solista' },
  { valor: 'orquesta', texto: 'Orquesta' },
  { valor: 'otro', texto: 'Otro' },
]

// Tipo, origen, años e integrantes. Lo que no dice lo mismo que MusicBrainz se marca "Corregido", con la opción de
// volver a lo traído. Una banda sin datos de MusicBrainz los carga a mano, sin marcas.
function DatosDeLaBanda({ banda, valor, onChange, deshabilitado }) {
  const deMb = useMemo(() => (banda.mb_datos ? edicionDe(datosVisibles({ mb_datos: banda.mb_datos })) : null), [banda.mb_datos])
  const corregidos = deMb ? camposCorregidos(valor, deMb) : new Set()
  const paises = useMemo(listaDePaises, [])
  const idPaises = useId()
  const [agregada, setAgregada] = useState(null) // la fila recién agregada, para llevarle el foco

  const cambiar = (campo, nuevo) => onChange({ ...valor, [campo]: nuevo })
  const cambiarFila = (clave, parcial) => cambiar('integrantes', valor.integrantes.map((f) => (f.clave === clave ? { ...f, ...parcial } : f)))
  const marca = (campo) => corregidos.has(campo) && <Corregido alVolver={() => cambiar(campo, deMb[campo])} />
  const agregar = () => {
    const fila = filaNueva()
    setAgregada(fila.clave)
    cambiar('integrantes', [...valor.integrantes, fila])
  }
  // Separada sin fecha de fin: "Hasta" vacío no quiere decir que siga.
  const separadaSinFecha = banda.mb_datos?.terminada && !banda.mb_datos.fin && !valor.fin && !corregidos.has('fin')
  const cuantos = valor.integrantes.filter((f) => f.nombre.trim()).length

  return (
    <section className="border-t border-metal/40 pt-5">
      <h2 className="etiqueta text-sm">Datos de la banda</h2>
      <fieldset disabled={deshabilitado} className="mt-5 space-y-6 disabled:opacity-60">
        <div>
          {/* Tocar el elegido lo suelta: el tipo puede quedar sin decir. */}
          <Segmentado etiqueta="Tipo" opciones={TIPOS_EDICION} valor={valor.tipo} onChange={(t) => cambiar('tipo', t === valor.tipo ? null : t)} compacto />
          {marca('tipo')}
        </div>
        <div>
          <Campo etiqueta="Ciudad o zona" value={valor.zona} onChange={(e) => cambiar('zona', e.target.value)} autoComplete="off" />
          {marca('zona')}
        </div>
        <div>
          <Campo etiqueta="País" list={idPaises} value={valor.pais} onChange={(e) => cambiar('pais', e.target.value)} autoComplete="off" />
          <datalist id={idPaises}>
            {paises.map((p) => (
              <option key={p.codigo} value={p.nombre} />
            ))}
          </datalist>
          {marca('pais')}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Campo etiqueta="Desde" inputMode="numeric" maxLength={4} placeholder="Año" value={valor.inicio} onChange={(e) => cambiar('inicio', e.target.value)} />
            {marca('inicio')}
          </div>
          <div>
            <Campo
              etiqueta="Hasta"
              inputMode="numeric"
              maxLength={4}
              placeholder="Año"
              ayuda={separadaSinFecha ? 'Se separó, no se sabe cuándo' : 'Vacío si sigue'}
              value={valor.fin}
              onChange={(e) => cambiar('fin', e.target.value)}
            />
            {marca('fin')}
          </div>
        </div>
        <div>
          <details className="border-y border-metal/40">
            <summary className="etiqueta flex min-h-12 cursor-pointer items-center text-xs text-suave">Integrantes ({cuantos})</summary>
            <ul>
              {valor.integrantes.map((f) => (
                <li key={f.clave} className="space-y-3 border-t border-metal/40 py-4">
                  <div className="flex items-end gap-2">
                    <Campo
                      etiqueta="Nombre"
                      className="min-w-0 flex-1"
                      value={f.nombre}
                      onChange={(e) => cambiarFila(f.clave, { nombre: e.target.value })}
                      autoComplete="off"
                      autoFocus={f.clave === agregada}
                    />
                    <BotonCirculo
                      etiqueta={`Quitar a ${f.nombre.trim() || 'este integrante'}`}
                      className="border-transparent"
                      onClick={() => cambiar('integrantes', valor.integrantes.filter((x) => x.clave !== f.clave))}
                    >
                      <IconoBorrar />
                    </BotonCirculo>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Campo etiqueta="Roles" placeholder="voz, guitarra" value={f.roles} onChange={(e) => cambiarFila(f.clave, { roles: e.target.value })} autoComplete="off" />
                    <Campo etiqueta="Años" placeholder="1983–1990" value={f.anios} onChange={(e) => cambiarFila(f.clave, { anios: e.target.value })} autoComplete="off" />
                  </div>
                </li>
              ))}
            </ul>
            <Boton variante="secundario" className="mb-4" onClick={agregar}>
              <IconoMas /> Agregar integrante
            </Boton>
          </details>
          {marca('integrantes')}
        </div>
      </fieldset>
    </section>
  )
}

function Corregido({ alVolver }) {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm font-light text-suave">
      <span>Corregido</span>
      <span aria-hidden="true">·</span>
      <button type="button" onClick={alVolver} className="min-h-11 text-acento-texto underline underline-offset-2">
        Volver al de MusicBrainz
      </button>
    </p>
  )
}

// Géneros: cualquier banda se edita a mano; una enlazada (o con el artista recién elegido) además puede traer
// los de MusicBrainz, que se suman como sugerencias para activar sin reemplazar los marcados.
function SelectorGeneros({ mbid, valor, onChange, deshabilitado }) {
  const { online } = useCatalogo()
  const [traidos, setTraidos] = useState(null)
  const [trayendo, setTrayendo] = useState(false)
  const [aviso, setAviso] = useState(null)

  const traer = async () => {
    setTrayendo(true)
    setAviso(null)
    try {
      const { todos } = elegirGeneros(await musicbrainz.generosDeArtista(mbid))
      setTraidos(todos)
      if (!todos.length) setAviso('MusicBrainz no tiene géneros para esta banda.')
      else if (todos.every((g) => valor.some((m) => mismoGenero(m, g)))) setAviso('Ya tiene los géneros de MusicBrainz.')
    } catch {
      setAviso('MusicBrainz no responde. Probá de nuevo.')
    } finally {
      setTrayendo(false)
    }
  }

  return (
    <div>
      <EditorGeneros valor={valor} onChange={onChange} deMusicbrainz={traidos} deshabilitado={deshabilitado} />
      {mbid && traidos === null && (
        <Boton variante="secundario" className="mt-4" disabled={deshabilitado || trayendo || !online} onClick={traer}>
          {trayendo ? 'Trayendo…' : 'Traer de MusicBrainz'}
        </Boton>
      )}
      {aviso && <p className="mt-2 text-sm font-light text-suave">{aviso}</p>}
    </div>
  )
}

// Logo: vista previa sobre fondo oscuro (como en la tarjeta), buscar en Wikidata (con el artista enlazado
// o el recién elegido), elegir un archivo o quitar. Con logo, el interruptor para mostrarlo invertido.
function SelectorLogo({ banda, mbid, valor, onChange, invertir, onInvertir, deshabilitado }) {
  const { buscarLogo, online } = useCatalogo()
  const archivo = useRef(null)
  const [trabajando, setTrabajando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const vistaPrevia = useMemo(() => (valor ? URL.createObjectURL(valor.blob) : null), [valor])
  useEffect(() => () => vistaPrevia && URL.revokeObjectURL(vistaPrevia), [vistaPrevia])

  const correr = async (obtener, sinResultado) => {
    setTrabajando(true)
    setAviso(null)
    try {
      const nuevo = await obtener()
      if (nuevo) onChange(nuevo)
      else setAviso(sinResultado)
    } catch {
      setAviso('No se pudo conseguir el logo. Probá de nuevo o con otro archivo.')
    } finally {
      setTrabajando(false)
    }
  }

  const elegir = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (f) correr(() => procesarLogo(f))
  }

  const actual = valor === undefined && banda.logo_path
  const hayLogo = Boolean(vistaPrevia || actual)

  return (
    <div>
      <p className="etiqueta text-xs text-suave">Logo</p>
      <div className="mt-2 flex items-start gap-4">
        <div className="relative size-28 shrink-0 overflow-hidden border border-metal/60 bg-[#141218]">
          {vistaPrevia && <img src={vistaPrevia} alt="Logo" className={`absolute inset-0 size-full object-contain p-2 ${invertir ? 'logo-invertido' : ''}`} />}
          {actual && <Imagen ruta={banda.logo_path} ajuste="contain" className={`p-2 ${invertir ? 'logo-invertido' : ''}`} />}
          {!hayLogo && <p className="absolute inset-0 grid place-items-center text-xs font-light text-[#9b95a3]">Sin logo</p>}
          {trabajando && <p className="absolute inset-0 grid place-items-center bg-black/70 text-xs text-[#ebe5f0]">Buscando…</p>}
        </div>
        <div className="flex flex-col gap-2">
          {mbid && (
            <Boton variante="secundario" disabled={deshabilitado || trabajando || !online} onClick={() => correr(() => buscarLogo(mbid), 'Wikidata no tiene el logo de esta banda.')}>
              Buscar en Wikidata
            </Boton>
          )}
          <Boton variante="secundario" disabled={deshabilitado || trabajando} onClick={() => archivo.current.click()}>
            Elegir archivo
          </Boton>
          {hayLogo && (
            <Boton variante="fantasma" disabled={deshabilitado} onClick={() => onChange(banda.logo_path ? null : undefined)}>
              Quitar
            </Boton>
          )}
        </div>
      </div>
      {hayLogo && (
        <label className="mt-3 flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={invertir} disabled={deshabilitado} onChange={(e) => onInvertir(e.target.checked)} className="size-5 accent-[var(--acento)]" />
          <span>Invertir colores del logo</span>
        </label>
      )}
      <p className="mt-2 text-sm font-light text-suave">{aviso ?? 'Ideal: un PNG con fondo transparente.'}</p>
      <input ref={archivo} type="file" accept="image/png,image/webp,image/jpeg,image/svg+xml" hidden onChange={elegir} />
    </div>
  )
}
