import { useEffect, useMemo, useRef, useState } from 'react'
import { Boton, Dialogo, Encabezado, Vacio } from '../componentes/ui.jsx'
import { IconoBorrar, IconoEditar, IconoRegalo, IconoSiguiente, IconoSpotify } from '../componentes/Iconos.jsx'
import Carrusel from '../componentes/Carrusel.jsx'
import { ListaTemas } from '../componentes/Temas.jsx'
import { FilaEstado } from '../componentes/Estado.jsx'
import { BadgeFormato } from '../componentes/Tarjetas.jsx'
import { discosDeBanda, discosVecinos, enOtrosFormatos, linkSpotify } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { useArrastrar } from '../lib/deslizar.js'
import { estadoDe, tieneEstado } from '../lib/estado.js'
import { mensajeError } from '../lib/errores.js'
import { singular, slugDeFormato } from '../lib/formatos.js'
import { textoOrigen } from '../lib/origen.js'
import { usePreferencias } from '../lib/preferencias.js'
import { navegar, posiciones, subir } from '../lib/router.js'
import { REDUCIR_MOVIMIENTO } from '../lib/useMedia.js'

const PASO = 220 // ms que tarda en terminar de pasar, o en volver a su lugar

const rutaDeBanda = (disco) => `${slugDeFormato(disco.formato)}/banda/${disco.banda_id}`

export default function Disco({ id }) {
  const { discos, discosPorId, bandasPorId, online, borrarDisco } = useCatalogo()
  const [{ ordenBanda }] = usePreferencias()
  const [confirmando, setConfirmando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState(null)
  const disco = discosPorId.get(id)
  const banda = disco && bandasPorId.get(disco.banda_id)

  // Arrastrar de costado fuera de la imagen pasa al disco de al lado, en el orden de la pantalla de la banda.
  const vecinos = useMemo(
    () => (disco ? discosVecinos(discosDeBanda(discos, disco.banda_id, disco.formato, ordenBanda), disco.id) : {}),
    [discos, disco, ordenBanda],
  )
  // Pasar a otro disco reemplaza la entrada: atrás sigue volviendo a donde se estaba antes del detalle. Abre desde arriba.
  const irA = (destino) => {
    posiciones.delete(`disco/${destino.id}`)
    navegar(`disco/${destino.id}`, { reemplazar: true })
  }

  // El disco sigue al dedo y el de al lado, que se arma recién al arrastrar, entra desde el borde. Se mueve con transform,
  // sin volver a armar la pantalla en cada paso. lado: { direccion, arriba }, con el scroll de ese momento.
  const pista = useRef(null)
  const animacion = useRef(null)
  const [lado, setLado] = useState(null)
  const mover = (x) => {
    pista.current.style.transform = x ? `translateX(${x}px)` : ''
  }
  const gestos = useArrastrar({
    alMover: (dx) => {
      if (animacion.current) return
      const direccion = dx < 0 ? 'siguiente' : 'anterior'
      if (lado?.direccion !== direccion) setLado({ direccion, arriba: scrollY })
      // En los extremos cede apenas: no hay otro disco para ese lado.
      mover(vecinos[direccion] ? dx : dx / 6)
    },
    alSoltar: (direccion) => {
      if (animacion.current) return
      const vecino = vecinos[direccion]
      const x = vecino ? (direccion === 'siguiente' ? -1 : 1) * pista.current.offsetWidth : 0
      const duration = matchMedia(REDUCIR_MOVIMIENTO).matches ? 0 : PASO
      const paso = pista.current.animate({ transform: `translateX(${x}px)` }, { duration, easing: 'ease-out', fill: 'forwards' })
      animacion.current = paso
      paso.finished.then(
        () => {
          if (vecino) return irA(vecino)
          mover(0)
          paso.cancel()
          animacion.current = null
          setLado(null)
        },
        () => {}, // se salió de la pantalla antes de terminar
      )
    },
  })
  useEffect(() => () => animacion.current?.cancel(), [])

  // ← y → pasan de disco, salvo con una capa abierta o con el foco en la imagen, donde mueven el carrusel.
  useEffect(() => {
    const alTeclear = (e) => {
      const direccion = { ArrowLeft: 'anterior', ArrowRight: 'siguiente' }[e.key]
      if (!direccion || !vecinos[direccion] || animacion.current) return
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (document.querySelector('dialog[open]') || e.target.closest?.('[data-sin-deslizar]')) return
      irA(vecinos[direccion])
    }
    addEventListener('keydown', alTeclear)
    return () => removeEventListener('keydown', alTeclear)
  }, [vecinos])

  if (!disco) {
    return (
      <>
        <Encabezado titulo="Disco" atras="" />
        <Vacio titulo="No encontramos ese disco">Puede que lo hayas borrado.</Vacio>
      </>
    )
  }

  const rutaBanda = rutaDeBanda(disco)
  const confirmarBorrado = async () => {
    setBorrando(true)
    // La ficha muestra todos los formatos: se vuelve a ella si le queda algún disco. Si no, la banda deja de estar en la pestaña.
    const quedanEnBanda = discos.some((d) => d.id !== disco.id && d.banda_id === disco.banda_id)
    try {
      await borrarDisco(disco)
      subir(quedanEnBanda ? rutaBanda : slugDeFormato(disco.formato))
    } catch (e) {
      setError(mensajeError(e, 'borrar'))
      setBorrando(false)
      setConfirmando(false)
    }
  }

  return (
    <>
      <div {...gestos} className="min-h-dvh overflow-x-clip [touch-action:pan-y_pinch-zoom]">
      <Encabezado titulo="Detalle" atras={rutaBanda} />
      <div ref={pista} className="relative">
      <main className="mx-auto max-w-md px-4 pt-4 pb-16">
        <Datos disco={disco} irA={irA} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Boton variante="secundario" disabled={!online} onClick={() => navegar(`disco/${disco.id}/editar`)}>
            <IconoEditar /> Editar
          </Boton>
          <Boton variante="peligro" disabled={!online} onClick={() => setConfirmando(true)}>
            <IconoBorrar /> Borrar
          </Boton>
        </div>
        {!online && <p className="mt-3 text-center text-sm font-light text-suave">Sin conexión: solo lectura.</p>}
        {error && <p className="mt-3 text-center text-sm text-acento-texto">{error}</p>}
      </main>
      {/* A la altura de lo que se está viendo: el disco de al lado abre desde arriba. */}
      {vecinos[lado?.direccion] && (
        <div
          inert
          className={`absolute h-[calc(100dvh-4rem)] w-full overflow-hidden ${lado.direccion === 'siguiente' ? 'left-full' : 'right-full'}`}
          style={{ top: lado.arriba }}
        >
          <div className="mx-auto max-w-md px-4 pt-4">
            <Datos disco={vecinos[lado.direccion]} />
          </div>
        </div>
      )}
      </div>
      </div>

      {confirmando && (
        <Dialogo
          titulo="¿Borrar este disco?"
          alCerrar={() => !borrando && setConfirmando(false)}
          acciones={
            <>
              <Boton variante="fantasma" disabled={borrando} onClick={() => setConfirmando(false)}>
                Cancelar
              </Boton>
              <Boton disabled={borrando} onClick={confirmarBorrado}>
                {borrando ? 'Borrando…' : 'Borrar'}
              </Boton>
            </>
          }
        >
          Se borra “{disco.titulo}” de {banda?.nombre}, con sus {disco.copias} {disco.copias === 1 ? 'copia' : 'copias'} y su tapa.
        </Dialogo>
      )}
    </>
  )
}

// Lo que se lee de un disco. También es lo que se ve del de al lado al arrastrar.
function Datos({ disco, irA }) {
  const { discos, bandasPorId } = useCatalogo()
  const banda = bandasPorId.get(disco.banda_id)
  const otros = useMemo(() => enOtrosFormatos(discos, disco), [discos, disco])
  return (
    <>
      <Carrusel disco={disco} />
      <h2 className="mt-5 text-3xl leading-tight font-semibold">{disco.titulo}</h2>
      <button
        type="button"
        onClick={() => subir(rutaDeBanda(disco))}
        className="etiqueta mt-1 inline-flex min-h-11 items-center gap-1 text-left text-lg tracking-[0.08em] text-acento-texto"
      >
        {banda?.nombre}
        <IconoSiguiente className="size-4 shrink-0" />
      </button>

      <dl className="mt-3 divide-y divide-metal/40 border-y border-metal/40">
        <div className="flex min-h-12 items-center justify-between">
          <dt className="etiqueta text-xs text-suave">Formato</dt>
          <dd>
            <BadgeFormato formato={disco.formato} />
          </dd>
        </div>
        {disco.anio && (
          <div className="flex min-h-12 items-center justify-between">
            <dt className="etiqueta text-xs text-suave">Año</dt>
            <dd className="etiqueta text-xl">{disco.anio}</dd>
          </div>
        )}
        <div className="flex min-h-12 items-center justify-between">
          <dt className="etiqueta text-xs text-suave">Copias</dt>
          <dd className="etiqueta text-xl">{disco.copias}</dd>
        </div>
        <div className="flex min-h-12 items-center justify-between">
          <dt className="etiqueta text-xs text-suave">Cargado</dt>
          <dd className="font-light">{new Date(disco.fecha_carga).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
        </div>
        {disco.origen && (
          <div className="flex min-h-12 items-center justify-between gap-4">
            <dt className="etiqueta text-xs text-suave">Origen</dt>
            <dd className="flex min-w-0 items-center gap-2 text-right font-light">
              {disco.origen === 'regalo' && <IconoRegalo className="size-5 shrink-0 text-acento-texto" />}
              <span className="min-w-0 break-words">{textoOrigen(disco)}</span>
            </dd>
          </div>
        )}
      </dl>
      {otros.map((otro) => (
        <button key={otro.id} type="button" onClick={() => irA(otro)} className="flex min-h-12 w-full items-center gap-2 border-b border-metal/40 text-left">
          <span className="etiqueta flex-1 text-sm text-acento-texto">También en {singular(otro.formato)}</span>
          <IconoSiguiente className="size-4 text-acento-texto" />
        </button>
      ))}

      {tieneEstado(disco) && (
        <details className="border-b border-metal/40">
          <summary className="etiqueta flex min-h-12 cursor-pointer items-center text-xs text-suave">Más datos</summary>
          <div className="space-y-2 pb-4">
            <FilaEstado estado={estadoDe(disco)} />
            {disco.observacion && <p className="font-light">{disco.observacion}</p>}
          </div>
        </details>
      )}

      {disco.temas?.length > 0 && (
        <section className="mt-6">
          <h3 className="etiqueta text-xs text-suave">Temas</h3>
          <div className="mt-1">
            <ListaTemas temas={disco.temas} />
          </div>
        </section>
      )}

      <a
        href={linkSpotify(disco, banda)}
        target="_blank"
        rel="noopener noreferrer"
        className="etiqueta mt-6 flex min-h-12 items-center justify-center gap-2 rounded-full border border-acento-texto text-sm text-acento-texto active:bg-acento active:text-sobre-acento"
      >
        <IconoSpotify /> Escuchar en Spotify
      </a>
    </>
  )
}
