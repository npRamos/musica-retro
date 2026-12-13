import { useMemo, useState } from 'react'
import { AccionesTexto } from '../componentes/Compartir.jsx'
import Estante from '../componentes/Estante.jsx'
import { FilaGeneros } from '../componentes/Generos.jsx'
import { BarraLista, Boton, BotonCirculo, Dialogo, Encabezado, Fab, Hoja, Segmentado, Vacio } from '../componentes/ui.jsx'
import { IconoCompartir, IconoDeseado, IconoEditar, IconoMas, IconoSiguiente } from '../componentes/Iconos.jsx'
import { PortadaBanda } from '../componentes/Portadas.jsx'
import { BadgeFormato, Grilla, Lista, TarjetaDisco } from '../componentes/Tarjetas.jsx'
import { ORDENES_BANDA, discosDeBanda, formatosDeResumen, ordenarDiscos, resumenDeBanda, titulosDeBanda, verDeFicha } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { pendientesDeBanda, rutaCargar } from '../lib/deseados.js'
import { lomosDeFicha } from '../lib/estante.js'
import { textoBanda } from '../lib/exportar.js'
import { cantidadDe, nombre, slugDePestana } from '../lib/formatos.js'
import { usePreferencias } from '../lib/preferencias.js'
import { navegar } from '../lib/router.js'

const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

// "8 vinilos · 5 CDs · 2 en más de un formato", sin los formatos que no tiene.
function textoResumen(resumen) {
  const partes = formatosDeResumen(resumen).map((f) => cantidadDe(resumen.porFormato[f], f))
  if (resumen.enVarios) partes.push(`${resumen.enVarios} en más de un formato`)
  return partes.join(' · ')
}

const Cantidad = ({ n }) => <span className="font-light opacity-70">{n}</span>

// pestana: la de la ruta (desde donde se entró). ver: lo elegido en el selector, en la consulta.
export default function Banda({ id, pestana, ver: verPedido }) {
  const { bandasPorId, discos, deseados, online } = useCatalogo()
  // El orden de esta pantalla es propio (por año por defecto), independiente del de la grilla de bandas.
  const [{ vista, ordenBanda: orden }, cambiar] = usePreferencias()
  const [eligiendoOrden, setEligiendoOrden] = useState(false)
  const [compartiendo, setCompartiendo] = useState(false)
  const banda = bandasPorId.get(id)
  const resumen = useMemo(() => resumenDeBanda(discos, id), [discos, id])
  const ver = verDeFicha(verPedido, pestana, resumen)
  // Lo que muestra la ficha sin nada elegido: el formato de la pestaña de entrada (o el primero que tiene).
  const inicial = verDeFicha(null, pestana, resumen)
  const todos = ver === 'todos'
  const tiene = formatosDeResumen(resumen)
  // Un elemento por tarjeta: en "Todos", un título con sus discos (el primero en el orden del registro); si no, un disco.
  const items = useMemo(
    () => (todos ? titulosDeBanda(discos, id, orden) : discosDeBanda(discos, id, ver, orden).map((d) => ({ clave: d.id, discos: [d] }))),
    [discos, id, ver, todos, orden],
  )
  const tapas = useMemo(
    () => ordenarDiscos(discos.filter((d) => d.banda_id === id), 'reciente').map((d) => d.tapa_path).filter(Boolean).slice(0, 4),
    [discos, id],
  )
  const pendientes = useMemo(() => pendientesDeBanda(deseados, id, ver), [deseados, id, ver])
  // Estante: los discos del selector en el orden de la ficha, sin separadores ni guía.
  const secuencia = useMemo(() => (vista === 'estante' ? lomosDeFicha(items, banda) : []), [vista, items, banda])

  if (!banda) {
    return (
      <>
        <Encabezado titulo="Banda" atras={slugDePestana(pestana)} />
        <Vacio titulo="No encontramos esa banda">Puede que la hayas unido con otra o borrado.</Vacio>
      </>
    )
  }

  const Contenedor = vista === 'lista' ? Lista : Grilla
  // Cambiar el selector no suma historial: atrás sigue llevando a la pestaña (o adonde se saltó).
  const elegirVer = (v) => navegar(`${slugDePestana(pestana)}/banda/${id}${v === inicial ? '' : `?ver=${v}`}`, { reemplazar: true })
  const formatoAlta = todos ? inicial : ver
  return (
    <>
      <Encabezado
        titulo={banda.nombre}
        display={false}
        atras={slugDePestana(pestana)}
        acciones={
          <BotonCirculo etiqueta="Editar banda" className="border-transparent" disabled={!online} onClick={() => navegar(`banda/${id}/editar`)}>
            <IconoEditar />
          </BotonCirculo>
        }
      />
      <main className="pb-28">
        <section className="flex gap-4 px-4 pt-4">
          <div className="w-24 shrink-0">
            <PortadaBanda banda={banda} tapas={tapas} formato={inicial} chica />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <FilaGeneros generos={banda.generos} />
            {resumen.titulos > 0 && <p className="text-sm font-light text-suave">{textoResumen(resumen)}</p>}
            {banda.mbid && (
              <a
                href={`https://musicbrainz.org/artist/${banda.mbid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="etiqueta inline-flex min-h-11 items-center text-xs text-acento-texto"
              >
                Ver en MusicBrainz ↗
              </a>
            )}
          </div>
        </section>
        {tiene.length > 1 && (
          <div className="px-4 pt-4">
            <Segmentado
              etiqueta="Qué discos ver"
              ocultarEtiqueta
              compacto={tiene.length > 2}
              valor={ver}
              onChange={elegirVer}
              opciones={[
                { valor: 'todos', texto: <>Todos <Cantidad n={resumen.titulos} /></> },
                ...tiene.map((f) => ({ valor: f, texto: <>{nombre(f)} <Cantidad n={resumen.porFormato[f]} /></> })),
              ]}
            />
          </div>
        )}
        {items.length > 0 && (
          <BarraLista
            cantidad={cuantos(items.length, 'disco', 'discos')}
            orden={ORDENES_BANDA[orden]}
            onOrden={() => setEligiendoOrden(true)}
            vista={vista}
            onVista={(v) => cambiar('vista', v)}
          />
        )}
        {items.length && vista === 'estante' ? (
          <Estante secuencia={secuencia} clave={`estante:banda/${id}|${ver}|${orden}`} />
        ) : items.length ? (
          <Contenedor>
            {items.map(({ clave, discos: [primero, ...resto] }) => (
              <TarjetaDisco
                key={clave}
                disco={primero}
                banda={banda}
                vista={vista}
                formatos={todos ? [...new Set([primero, ...resto].map((d) => d.formato))] : undefined}
                onClick={() => navegar(`disco/${primero.id}`)}
              />
            ))}
          </Contenedor>
        ) : (
          <Vacio titulo={`Sin ${todos ? 'discos' : nombre(ver).toLowerCase()} de ${banda.nombre}`} />
        )}
        {pendientes.length > 0 && (
          <details className="mx-4 mt-2 border-y border-metal/40">
            <summary className="etiqueta flex min-h-12 cursor-pointer items-center text-sm">Pendientes ({pendientes.length})</summary>
            <ul className="pb-2">
              {pendientes.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    disabled={!online}
                    onClick={() => navegar(rutaCargar(d, banda))}
                    className="flex min-h-12 w-full items-center gap-3 border-t border-metal/40 text-left disabled:opacity-60"
                  >
                    <span className="min-w-0 flex-1 truncate">{d.titulo}</span>
                    {todos && d.formato && <BadgeFormato formato={d.formato} chico />}
                    {d.anio && <span className="text-sm font-light text-suave">{d.anio}</span>}
                    <IconoSiguiente className="size-4 text-suave" />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
        <div className="grid gap-1 px-4 pt-4">
          <Boton variante="fantasma" className="w-full" disabled={!online} onClick={() => navegar(`deseados/agregar?banda=${encodeURIComponent(banda.nombre)}`)}>
            <IconoDeseado /> Agregar a deseados
          </Boton>
          <Boton variante="fantasma" className="w-full" onClick={() => setCompartiendo(true)}>
            <IconoCompartir /> Compartir esta banda
          </Boton>
        </div>
      </main>
      {compartiendo && (
        <Dialogo
          titulo={`Compartir ${banda.nombre}`}
          alCerrar={() => setCompartiendo(false)}
          acciones={
            <Boton variante="fantasma" onClick={() => setCompartiendo(false)}>
              Cerrar
            </Boton>
          }
        >
          <pre className="mb-4 max-h-60 overflow-y-auto border border-metal/50 p-3 font-sans text-sm whitespace-pre-wrap">{textoBanda(banda, discos)}</pre>
          <AccionesTexto texto={textoBanda(banda, discos)} />
        </Dialogo>
      )}
      <Fab
        etiqueta={online ? 'Agregar disco de esta banda' : 'Sin conexión'}
        disabled={!online}
        onClick={() => navegar(`agregar?banda=${encodeURIComponent(banda.nombre)}&formato=${formatoAlta}`)}
      >
        <IconoMas className="size-7" />
      </Fab>
      {eligiendoOrden && (
        <Hoja
          titulo="Ordenar"
          valor={orden}
          opciones={Object.entries(ORDENES_BANDA).map(([valor, texto]) => ({ valor, texto }))}
          onElegir={(v) => {
            cambiar('ordenBanda', v)
            setEligiendoOrden(false)
          }}
          alCerrar={() => setEligiendoOrden(false)}
        />
      )}
    </>
  )
}
