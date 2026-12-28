import { useMemo, useState } from 'react'
import { Boton, Dialogo, Encabezado, Vacio } from '../componentes/ui.jsx'
import { IconoBorrar, IconoEditar, IconoRegalo, IconoSiguiente, IconoSpotify } from '../componentes/Iconos.jsx'
import Carrusel from '../componentes/Carrusel.jsx'
import { ListaTemas } from '../componentes/Temas.jsx'
import { FilaEstado } from '../componentes/Estado.jsx'
import { BadgeFormato } from '../componentes/Tarjetas.jsx'
import { discosDeBanda, discosVecinos, enOtrosFormatos, linkSpotify } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { useDeslizar } from '../lib/deslizar.js'
import { estadoDe, tieneEstado } from '../lib/estado.js'
import { mensajeError } from '../lib/errores.js'
import { singular, slugDeFormato } from '../lib/formatos.js'
import { textoOrigen } from '../lib/origen.js'
import { usePreferencias } from '../lib/preferencias.js'
import { navegar, posiciones, subir } from '../lib/router.js'

export default function Disco({ id }) {
  const { discos, discosPorId, bandasPorId, online, borrarDisco } = useCatalogo()
  const [{ ordenBanda }] = usePreferencias()
  const [confirmando, setConfirmando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState(null)
  const disco = discosPorId.get(id)
  const banda = disco && bandasPorId.get(disco.banda_id)

  // Deslizar fuera de la imagen pasa al disco de al lado, en el orden de la pantalla de la banda. Reemplaza la entrada
  // del historial, así atrás no recorre los discos que se pasaron, y cada disco abre desde arriba.
  const vecinos = useMemo(
    () => (disco ? discosVecinos(discosDeBanda(discos, disco.banda_id, disco.formato, ordenBanda), disco.id) : {}),
    [discos, disco, ordenBanda],
  )
  // Pasar a otro disco reemplaza la entrada: atrás sigue volviendo a donde se estaba antes del detalle.
  const irA = (destino) => {
    posiciones.delete(`disco/${destino.id}`)
    navegar(`disco/${destino.id}`, { reemplazar: true })
  }
  const gestos = useDeslizar((direccion) => {
    if (vecinos[direccion]) irA(vecinos[direccion])
  })
  const otros = useMemo(() => (disco ? enOtrosFormatos(discos, disco) : []), [discos, disco])

  if (!disco) {
    return (
      <>
        <Encabezado titulo="Disco" atras="" />
        <Vacio titulo="No encontramos ese disco">Puede que lo hayas borrado.</Vacio>
      </>
    )
  }

  const rutaBanda = `${slugDeFormato(disco.formato)}/banda/${disco.banda_id}`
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
      <div {...gestos} className="min-h-dvh [touch-action:pan-y_pinch-zoom]">
      <Encabezado titulo="Detalle" atras={rutaBanda} />
      <main className="mx-auto max-w-md px-4 pt-4 pb-16">
        <Carrusel disco={disco} />
        <h2 className="mt-5 text-3xl leading-tight font-semibold">{disco.titulo}</h2>
        <button
          type="button"
          onClick={() => subir(rutaBanda)}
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
