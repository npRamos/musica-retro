import { useEffect, useMemo, useReducer, useState } from 'react'
import Batea from '../componentes/Batea.jsx'
import { FilaGeneros } from '../componentes/Generos.jsx'
import { IconoCompartir, IconoDado, IconoSiguiente, IconoSilencio, IconoSonido, IconoSpotify } from '../componentes/Iconos.jsx'
import { BadgeFormato } from '../componentes/Tarjetas.jsx'
import { Boton, BotonCirculo, Encabezado, Fab, Segmentado } from '../componentes/ui.jsx'
import { linkSpotify } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { compartirArchivo } from '../lib/compartir.js'
import { slugDeFormato } from '../lib/formatos.js'
import { mismoGenero } from '../lib/generos.js'
import { generarImagenDisco } from '../lib/imagenCompartir.js'
import { usePreferencias } from '../lib/preferencias.js'
import { prepararSonido } from '../lib/sonido.js'
import { navegar } from '../lib/router.js'
import {
  armarBombo,
  cambiarFiltros,
  claveFiltros,
  contarGeneros,
  discoVisible,
  empezarDeNuevo,
  formatosSorteo,
  leerFiltros,
  ordenarChips,
  textoFormatoSorteo,
  rondaDe,
  sacar,
} from '../lib/sorteo.js'

// Chips de género visibles antes de "Ver todos".
const CHIPS = 8

const contarDiscos = (n) => `${n} ${n === 1 ? 'disco' : 'discos'}`

export default function Sorteo() {
  const { discos, bandasPorId } = useCatalogo()
  const [{ sorteoSonido }, cambiar] = usePreferencias()
  // Los filtros duran la visita: se leen del módulo al volver del disco, la banda o Completar géneros.
  const [{ formato, generos: generosElegidos }, setFiltros] = useState(leerFiltros)
  const filtrar = (parcial) => setFiltros(cambiarFiltros(parcial))
  const [, refrescar] = useReducer((n) => n + 1, 0)
  const [revelando, setRevelando] = useState(false)
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false)
  const [todosLosGeneros, setTodosLosGeneros] = useState(false)

  const { generos: disponibles, sinGenero } = useMemo(() => contarGeneros(discos, bandasPorId, formato), [discos, bandasPorId, formato])
  // Un género elegido que ya no está en este formato se descarta.
  const elegidos = generosElegidos.filter((g) => disponibles.some((d) => mismoGenero(d.nombre, g)))
  const bombo = useMemo(() => armarBombo(discos, bandasPorId, { formato, generos: elegidos }), [discos, bandasPorId, formato, elegidos.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  const filtros = claveFiltros(formato, elegidos)
  const ronda = rondaDe(filtros)
  const actual = bombo.find((b) => b.clave === ronda.actual) ?? null

  const sortear = () => {
    if (sorteoSonido) prepararSonido()
    if (sacar(bombo, filtros)) setRevelando(true)
    setFiltrosAbiertos(false)
    refrescar()
  }
  const deNuevo = () => {
    empezarDeNuevo(filtros)
    sortear()
  }
  const alternarGenero = (g) => filtrar({ generos: elegidos.some((e) => mismoGenero(e, g)) ? elegidos.filter((e) => !mismoGenero(e, g)) : [...elegidos, g] })

  const opcionesFormato = Object.entries(formatosSorteo(discos)).map(([valor, texto]) => ({ valor, texto }))
  const conResultado = Boolean(actual) || ronda.agotada
  const verFiltros = !conResultado || filtrosAbiertos
  // Recortados, los elegidos van primero para que siempre se vean; con la lista completa, el orden por cantidad no cambia al tocarlos.
  const chips = todosLosGeneros ? disponibles : ordenarChips(disponibles, elegidos, CHIPS)
  const resumen = [textoFormatoSorteo(formato), elegidos.length ? elegidos.join(', ') : 'todos los géneros', contarDiscos(bombo.length)].join(' · ')

  return (
    <>
      <Encabezado
        titulo="Sorteo"
        subtitulo="¿Qué escuchamos hoy?"
        atras=""
        acciones={
          <BotonCirculo etiqueta={sorteoSonido ? 'Silenciar' : 'Activar el sonido'} className="border-transparent" onClick={() => cambiar('sorteoSonido', !sorteoSonido)}>
            {sorteoSonido ? <IconoSonido /> : <IconoSilencio />}
          </BotonCirculo>
        }
      />
      <main className="mx-auto max-w-md px-5 pt-5 pb-28">
        {verFiltros ? (
          <section className="space-y-5">
            {conResultado && (
              <button
                type="button"
                aria-expanded="true"
                onClick={() => setFiltrosAbiertos(false)}
                className="flex min-h-11 w-full items-center gap-2 border-b border-metal/40 text-left"
              >
                <span className="etiqueta flex-1 text-xs text-suave">Filtros</span>
                <IconoSiguiente className="size-4 shrink-0 -rotate-90 text-suave" />
              </button>
            )}
            <Segmentado
              etiqueta="Formato"
              valor={formato}
              onChange={(v) => filtrar({ formato: v })}
              opciones={opcionesFormato}
              compacto={opcionesFormato.length > 3}
            />
            {disponibles.length > 0 && (
              <fieldset>
                <legend className="etiqueta text-xs text-suave">Género</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {chips.map((g) => {
                    const activo = elegidos.some((e) => mismoGenero(e, g.nombre))
                    return (
                      <button
                        key={g.nombre}
                        type="button"
                        aria-pressed={activo}
                        onClick={() => alternarGenero(g.nombre)}
                        className={`etiqueta min-h-11 rounded-full border px-4 text-xs transition-colors ${activo ? 'border-acento-texto text-acento-texto' : 'border-control text-suave'}`}
                      >
                        {g.nombre} <span className="font-light opacity-70">{g.cantidad}</span>
                      </button>
                    )
                  })}
                  {disponibles.length > CHIPS && (
                    <button type="button" onClick={() => setTodosLosGeneros((v) => !v)} className="etiqueta min-h-11 px-2 text-xs text-suave underline-offset-4 active:underline">
                      {todosLosGeneros ? 'Ver menos' : `Ver todos (${disponibles.length})`}
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm font-light text-suave">{elegidos.length ? 'Entran los discos de bandas con alguno de estos géneros.' : 'Sin elegir, entran todos.'}</p>
              </fieldset>
            )}
            {elegidos.length > 0 && sinGenero > 0 && (
              <button type="button" onClick={() => navegar('generos')} className="flex min-h-11 w-full items-center gap-2 text-left text-sm text-acento-texto">
                <span className="flex-1">
                  {contarDiscos(sinGenero)} sin género no {sinGenero === 1 ? 'entra' : 'entran'} · Completar géneros
                </span>
                <IconoSiguiente className="size-4" />
              </button>
            )}
            <p className="etiqueta text-sm">{bombo.length ? `Entran ${contarDiscos(bombo.length)}` : 'No hay discos con esos filtros'}</p>
          </section>
        ) : (
          <button type="button" aria-expanded="false" onClick={() => setFiltrosAbiertos(true)} className="flex min-h-11 w-full items-center gap-2 border-b border-metal/40 text-left">
            <span className="etiqueta min-w-0 flex-1 truncate text-xs text-suave">{resumen}</span>
            <IconoSiguiente className="size-4 shrink-0 rotate-90 text-suave" />
          </button>
        )}

        <section className="mt-6">
          {ronda.agotada ? (
            <div className="py-6 text-center">
              <p className="etiqueta text-lg">{bombo.length === 1 ? 'Ya salió el único disco' : `Ya salieron los ${bombo.length}`}</p>
              <Boton className="mt-5" onClick={deNuevo}>
                <IconoDado /> Empezar de nuevo
              </Boton>
            </div>
          ) : actual ? (
            <Batea key={actual.clave} bombo={bombo} elegida={actual} activa={revelando} sonar={sorteoSonido} alTerminar={() => setRevelando(false)}>
              <Resultado bola={actual} banda={bandasPorId.get(actual.banda_id)} ocupado={revelando} />
            </Batea>
          ) : (
            <Boton className="min-h-14 w-full text-base" disabled={!bombo.length} onClick={sortear}>
              <IconoDado /> Sortear
            </Boton>
          )}
        </section>
      </main>
      {/* Sortear otro sin volver arriba: solo con un resultado y discos por salir. */}
      {actual && !ronda.agotada && (
        <Fab etiqueta="Sortear otro" disabled={revelando} onClick={sortear}>
          <IconoDado className="size-7" />
        </Fab>
      )}
    </>
  )
}

// La imagen se genera antes del toque, cuando termina la animación: compartir exige un gesto reciente de la usuaria,
// y generarla al tocar podría hacer perder ese permiso.
function Compartir({ bola, banda, ocupado }) {
  const { urls } = useCatalogo()
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState(null)
  const [disco] = bola.discos

  useEffect(() => {
    if (ocupado) return
    let vivo = true
    generarImagenDisco({ banda: banda?.nombre, titulo: disco.titulo, anio: disco.anio, formato: disco.formato, urlTapa: urls[discoVisible(bola).tapa_path] })
      .then((f) => vivo && setArchivo(f))
      .catch(() => vivo && setError('No se pudo preparar la imagen.'))
    return () => {
      vivo = false
    }
  }, [ocupado]) // eslint-disable-line react-hooks/exhaustive-deps

  const compartir = () => {
    setError(null)
    compartirArchivo(archivo, disco.titulo).catch(() => setError('No se pudo compartir la imagen. Probá de nuevo.'))
  }

  return (
    <>
      <Boton variante="secundario" className="mt-4 w-full" disabled={ocupado || !archivo} onClick={compartir}>
        <IconoCompartir /> {!ocupado && !archivo && !error ? 'Preparando…' : 'Compartir'}
      </Boton>
      {error && <p className="mt-2 text-center text-sm text-acento-texto">{error}</p>}
    </>
  )
}

function Resultado({ bola, banda, ocupado }) {
  const [disco] = bola.discos
  return (
    <article>
      <p className="etiqueta mt-4 text-sm tracking-[0.08em] text-suave">{banda?.nombre}</p>
      <h2 className="mt-1 text-2xl leading-tight font-semibold">{disco.titulo}</h2>
      {disco.anio && <p className="mt-1 font-light text-suave">{disco.anio}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {bola.discos.map((d) => (
          <BadgeFormato key={d.id} formato={d.formato} />
        ))}
      </div>
      <FilaGeneros generos={banda?.generos} className="mt-2" />

      <a
        href={linkSpotify(disco, banda)}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={ocupado}
        className={`etiqueta mt-6 flex min-h-12 items-center justify-center gap-2 rounded-full border border-acento-texto text-sm text-acento-texto active:bg-acento active:text-sobre-acento ${ocupado ? 'pointer-events-none opacity-40' : ''}`}
      >
        <IconoSpotify /> Escuchar en Spotify
      </a>
      <Compartir bola={bola} banda={banda} ocupado={ocupado} />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Boton variante="secundario" disabled={ocupado} onClick={() => navegar(`disco/${disco.id}`)}>
          Ver disco
        </Boton>
        <Boton variante="secundario" disabled={ocupado} onClick={() => navegar(`${slugDeFormato(disco.formato)}/banda/${bola.banda_id}?ver=todos`)}>
          Ver banda
        </Boton>
      </div>
    </article>
  )
}
