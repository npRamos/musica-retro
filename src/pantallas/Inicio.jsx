import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BarraLista, BotonCirculo, Boton, CampoBuscar, Fab, Hoja, Vacio } from '../componentes/ui.jsx'
import Estante from '../componentes/Estante.jsx'
import { ChipsGeneros } from '../componentes/Generos.jsx'
import Guia from '../componentes/Guia.jsx'
import Indice from '../componentes/Indice.jsx'
import { Esqueleto, FallaDeCarga } from '../componentes/PrimeraCarga.jsx'
import { IconoAjustes, IconoDado, IconoDeseado, IconoMas, IconoPantallaCompleta, IconoSalirPantallaCompleta, IconoSiguiente } from '../componentes/Iconos.jsx'
import { FilaDeseado, Grilla, Lista, TarjetaBanda, TarjetaDisco } from '../componentes/Tarjetas.jsx'
import {
  AGRUPACIONES,
  ORDENES,
  SIN_GENERO,
  agruparPorGenero,
  bandasDeFormato,
  buscar,
  chipsDeGeneros,
  filtrarPorGenero,
  filtrarSecciones,
  generosVigentes,
  ordenarBandas,
  ordenarDiscos,
  seVePorGenero,
  seccionesPorOrden,
} from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { buscarDeseados, ordenarDeseados } from '../lib/deseados.js'
import { discosEnEstante, lomosDeDiscos, marcasDeGuia, secuenciaEstante } from '../lib/estante.js'
import { PESTANAS, contarPorPestana, formatosDePestana, pestanaVigente, pestanasVisibles, slugDePestana, textoDePestana } from '../lib/formatos.js'
import { mismoGenero } from '../lib/generos.js'
import { criterioDe, marcaDe, primerasMarcas } from '../lib/indice.js'
import { usePreferencias } from '../lib/preferencias.js'
import { navegar, posiciones } from '../lib/router.js'
import { nuevaVisita } from '../lib/sorteo.js'
import { CELULAR_APAISADO, useMedia } from '../lib/useMedia.js'

const contar = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
// Pantalla completa pedida con el botón del estante. Fuera del componente: sigue al ir al detalle de un disco y volver.
let pantallaCompletaPedida = false
// Dónde estaba la lista antes de buscar: { lista, y }. También fuera: se limpia la búsqueda después de volver de un disco.
let antesDeBuscar = null
const claveBusqueda = (pestana) => `estante:${pestana}|busqueda`
const ALTO_CHIPS = 69 // la fila de chips: botón de 44 px, márgenes y borde

// pestana: la de la ruta o la recordada. Si ya no se muestra (Otros sin discos), se abre la de por defecto.
export default function Inicio({ pestana: pestanaPedida, busqueda, setBusqueda }) {
  const { bandas, discos, deseados, bandasPorId, online, actualizadoEn, carga } = useCatalogo()
  const [prefs, cambiar] = usePreferencias()
  const [eligiendoOrden, setEligiendoOrden] = useState(false)
  const encabezado = useRef(null)
  const contenido = useRef(null)
  const estante = useRef(null)
  const { vista, orden, agrupar, generosFiltro } = prefs
  const buscando = busqueda.trim() !== ''
  const enEstante = vista === 'estante'
  const apaisado = useMedia(CELULAR_APAISADO)
  const [pedida, setPedidaEstado] = useState(pantallaCompletaPedida)
  const setPedida = (v) => {
    pantallaCompletaPedida = v
    setPedidaEstado(v)
  }

  const cuenta = useMemo(() => contarPorPestana(discos), [discos])
  const pestana = pestanaVigente(pestanaPedida, cuenta)
  // Los formatos que lista la pestaña; donde se juntan varios, cada tarjeta muestra el suyo.
  const formatos = formatosDePestana(pestana)
  const conFormato = Boolean(PESTANAS[pestana].conFormato)
  const items = useMemo(() => ordenarBandas(bandasDeFormato(bandas, discos, formatos), orden), [bandas, discos, formatos, orden])
  const sueltos = useMemo(
    () => (agrupar === 'discos' ? ordenarDiscos(discos.filter((d) => formatos.includes(d.formato)), orden, bandasPorId) : []),
    [agrupar, discos, formatos, orden, bandasPorId],
  )
  // Lo que se lista (discos sueltos o bandas) y cómo llegar a la banda de cada elemento.
  const sonDiscos = agrupar === 'discos'
  const elementos = sonDiscos ? sueltos : items
  const bandaDe = useMemo(() => (sonDiscos ? (d) => bandasPorId.get(d.banda_id) : (i) => i.banda), [sonDiscos, bandasPorId])

  // Vista por género: chips para filtrar y secciones con título. No aplica al buscar.
  const porGenero = !buscando && seVePorGenero(agrupar, orden)
  const chips = useMemo(() => (porGenero ? chipsDeGeneros(elementos, bandaDe) : []), [porGenero, elementos, bandaDe])
  const elegidos = useMemo(() => generosVigentes(generosFiltro, chips), [generosFiltro, chips])
  const visibles = useMemo(() => filtrarPorGenero(elementos, bandaDe, elegidos), [elementos, bandaDe, elegidos])
  const secciones = useMemo(() => {
    if (!porGenero) return []
    // Agrupada, cada sección ya es un género: adentro, el orden por género se lee como A → Z.
    if (agrupar === 'generos') return filtrarSecciones(agruparPorGenero(orden === 'genero' ? ordenarBandas(items, 'az') : items), elegidos)
    return seccionesPorOrden(visibles, bandaDe, elegidos)
  }, [porGenero, agrupar, orden, items, visibles, bandaDe, elegidos])
  const alternarGenero = (g) =>
    cambiar('generosFiltro', generosFiltro.some((f) => mismoGenero(f, g)) ? generosFiltro.filter((f) => !mismoGenero(f, g)) : [...generosFiltro, g])

  // Marcas del índice al costado: solo en el primer elemento de cada tramo (por género, los títulos).
  const criterio = criterioDe(orden, agrupar)
  const marcasBandas = useMemo(
    () => (criterio ? primerasMarcas(items.map((i) => marcaDe(i.banda, i.ultima, criterio))) : []),
    [items, criterio],
  )
  const marcasSueltos = useMemo(
    () => (criterio ? primerasMarcas(sueltos.map((d) => marcaDe(bandasPorId.get(d.banda_id), d.fecha_carga, criterio))) : []),
    [sueltos, bandasPorId, criterio],
  )
  const resultados = useMemo(() => {
    const r = buscar(discos, bandasPorId, busqueda, pestana)
    return { ...r, enPestana: ordenarDiscos(r.enPestana, orden, bandasPorId) }
  }, [discos, bandasPorId, busqueda, pestana, orden])
  // Los deseados que coinciden, de cualquier formato: se pueden cargar desde acá.
  const deseadosHallados = useMemo(
    () => (buscando ? ordenarDeseados(buscarDeseados(deseados, bandasPorId, busqueda), bandasPorId) : []),
    [buscando, deseados, bandasPorId, busqueda],
  )
  const sinDiscos = resultados.enPestana.length === 0 && resultados.otras.length === 0
  // El alta con lo buscado en el campo elegido: 'banda' o 'titulo'.
  const agregarBuscado = (campo) => navegar(`agregar?${new URLSearchParams({ [campo]: busqueda.trim(), formato: formatos[0] })}`)

  // Estante: lomos y separadores a partir de lo mismo que se lista; al buscar, los resultados sin separadores.
  const secuencia = useMemo(() => {
    if (!enEstante) return []
    if (buscando) return lomosDeDiscos(resultados.enPestana, bandasPorId)
    return secuenciaEstante({ elementos: visibles, secciones, sonDiscos, criterio, bandasPorId })
  }, [enEstante, buscando, resultados, visibles, secciones, sonDiscos, criterio, bandasPorId])
  const marcas = useMemo(() => marcasDeGuia(secuencia), [secuencia])
  const hayEstante = enEstante && !buscando && secuencia.length > 0
  // Con el celular apaisado, o con el botón de pantalla completa, el estante ocupa toda la pantalla (no al buscar: la
  // búsqueda quedaría escondida).
  const inmersivo = hayEstante && (apaisado || pedida)
  // Donde el navegador lo permite, también su pantalla completa (sin barras); si no (iPhone), solo se esconde lo de la app.
  const entrarPantallaCompleta = () => {
    setPedida(true)
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
  }
  const salirPantallaCompleta = () => {
    setPedida(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }
  useEffect(() => {
    if (!pedida) return
    // Si el navegador sale de su pantalla completa (Escape, el gesto del sistema), la app sale también.
    const alCambiar = () => {
      if (!document.fullscreenElement) setPedida(false)
    }
    // Sin la pantalla completa del navegador, Escape sale igual (salvo con una capa abierta, que se cierra ella).
    const alTeclear = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement && !document.querySelector('dialog[open]')) setPedida(false)
    }
    document.addEventListener('fullscreenchange', alCambiar)
    addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('fullscreenchange', alCambiar)
      removeEventListener('keydown', alTeclear)
    }
  }, [pedida])
  const claveEstante = buscando ? claveBusqueda(pestana) : `estante:${pestana}|${agrupar}|${orden}|${elegidos.join(',')}`

  // Los resultados se ven desde el primero; al limpiar, la lista vuelve a donde estaba, si es la misma. La posición se lee
  // al escribir: con menos resultados la página se acorta y el navegador recorta el scroll.
  const lista = `${pestana}|${vista}|${agrupar}|${orden}`
  const destino = useRef(null)
  useLayoutEffect(() => {
    if (destino.current === null) return
    scrollTo(0, destino.current)
    destino.current = null
  }, [busqueda, pestana])
  const alPrimerResultado = (p) => {
    posiciones.delete(claveBusqueda(p))
    destino.current = 0
  }
  const cambiarBusqueda = (texto) => {
    if (texto.trim() !== busqueda.trim()) {
      if (!buscando) antesDeBuscar = { lista, y: scrollY }
      if (texto.trim() !== '') alPrimerResultado(pestana)
      else destino.current = antesDeBuscar?.lista === lista ? antesDeBuscar.y : 0
    }
    setBusqueda(texto)
  }

  const irAPestana = (p) => {
    if (buscando && p !== pestana) alPrimerResultado(p)
    cambiar('formato', p)
    navegar(slugDePestana(p), { reemplazar: true })
  }
  const Contenedor = vista === 'lista' ? Lista : Grilla
  // La barra cuenta lo que se ve: resultados, discos sueltos o bandas, con el filtro de géneros aplicado.
  // En el estante, discos, aunque se muestre por banda o por género.
  const cantidad = carga === 'cargando'
    ? 'Cargando'
    : buscando
    ? contar(resultados.enPestana.length, 'resultado', 'resultados')
    : enEstante
      ? contar(discosEnEstante(secuencia), 'disco', 'discos')
      : sonDiscos && sueltos.length > 0
      ? contar(visibles.length, 'disco', 'discos')
      : contar(sonDiscos ? items.length : visibles.length, 'banda', 'bandas')
  const hayLista = carga === 'cargando' || (carga === 'listo' && (buscando || items.length > 0))
  const tarjetaBanda = (item, marca) => (
    <TarjetaBanda
      key={item.banda.id}
      item={item}
      formato={item.formatos[0]}
      formatos={conFormato ? item.formatos : undefined}
      vista={vista}
      marca={marca}
      onClick={() => navegar(`${slugDePestana(pestana)}/banda/${item.banda.id}`)}
    />
  )
  const tarjetaDisco = (d, marca) => (
    <TarjetaDisco
      key={d.id}
      disco={d}
      banda={bandasPorId.get(d.banda_id)}
      vista={vista}
      mostrarBanda
      formatos={conFormato ? [d.formato] : undefined}
      marca={marca}
      onClick={() => navegar(`disco/${d.id}`)}
    />
  )

  return (
    <>
      {!inmersivo && (
        <header ref={encabezado} className="sticky top-0 z-20 border-b border-metal/50 bg-fondo/92 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-2 px-4 pt-3">
            <h1 className="font-display min-w-0 flex-1 truncate text-[2.1rem] leading-none">Música Retro</h1>
            {/* Cada entrada al sorteo es una visita nueva: arranca sin filtros. Otra entrada al sorteo tendría que decidir lo mismo. */}
            <BotonCirculo
              etiqueta="Sortear un disco"
              onClick={() => {
                nuevaVisita()
                navegar('sorteo')
              }}
            >
              <IconoDado />
            </BotonCirculo>
            <BotonCirculo etiqueta="Lista de deseados" onClick={() => navegar('deseados')}>
              <IconoDeseado />
            </BotonCirculo>
            <BotonCirculo etiqueta="Ajustes" onClick={() => navegar('ajustes')}>
              <IconoAjustes />
            </BotonCirculo>
          </div>
  
          <CampoBuscar etiqueta="Buscar disco o banda" valor={busqueda} onChange={cambiarBusqueda} className="mx-4 mt-3" />
  
          <nav className="mt-2 flex" aria-label="Formato">
            {pestanasVisibles(cuenta).map((p) => (
              <button
                key={p}
                type="button"
                aria-current={p === pestana ? 'page' : undefined}
                onClick={() => irAPestana(p)}
                className={`etiqueta min-h-12 flex-1 text-sm transition-colors ${
                  p === pestana ? 'border-b-[3px] border-acento-texto text-texto' : 'border-b-[3px] border-transparent text-suave'
                }`}
              >
                {/* El lugar de la cantidad está reservado: al llegar los datos, nada se corre. */}
                {PESTANAS[p].nombre} <span className="inline-block min-w-[3ch] text-left font-medium opacity-70">{carga === 'listo' ? cuenta[p] : ''}</span>
              </button>
            ))}
          </nav>
        </header>
      )}

      {inmersivo && (
        <div className="flex items-center gap-2 border-b border-metal/40 pt-[env(safe-area-inset-top)] pl-[max(1rem,env(safe-area-inset-left))]">
          <p className="etiqueta shrink-0 text-xs">
            {PESTANAS[pestana].nombre}
            <span className="text-suave">
              {' '}
              · {ORDENES[orden]} · {AGRUPACIONES[agrupar].toLowerCase()}
              {!online && ' · sin conexión'}
            </span>
          </p>
          <Guia estante={estante} marcas={marcas} secuencia={secuencia} className="min-w-0 flex-1" />
          {pedida && (
            <BotonCirculo etiqueta="Salir de pantalla completa" className="mr-[max(0.5rem,env(safe-area-inset-right))] border-transparent" onClick={salirPantallaCompleta}>
              <IconoSalirPantallaCompleta />
            </BotonCirculo>
          )}
          {!pedida && <span className="pr-[env(safe-area-inset-right)]" />}
        </div>
      )}

      {!online && !inmersivo && carga === 'listo' && (
        <p role="status" className="border-b border-metal/50 px-4 py-2 text-center text-sm text-suave">
          Sin conexión · datos del {actualizadoEn ? new Date(actualizadoEn).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
        </p>
      )}

      <main ref={contenido} className={hayEstante ? '' : 'pb-28'}>
        {hayLista && !inmersivo && (
          <BarraLista
            cantidad={cantidad}
            orden={ORDENES[orden]}
            onOrden={() => setEligiendoOrden(true)}
            vista={vista}
            onVista={(v) => cambiar('vista', v)}
            acciones={
              hayEstante && (
                <BotonCirculo etiqueta="Pantalla completa" className="border-transparent" onClick={entrarPantallaCompleta}>
                  <IconoPantallaCompleta />
                </BotonCirculo>
              )
            }
          />
        )}
        {chips.length > 0 && !inmersivo && <ChipsGeneros chips={chips} elegidos={elegidos} onAlternar={alternarGenero} />}
        {carga === 'cargando' ? (
          <Esqueleto vista={vista} />
        ) : carga === 'fallo' ? (
          <FallaDeCarga />
        ) : buscando ? (
          <>
            {/* Un aviso por cada otra pestaña con coincidencias, que lleva a esa pestaña con la misma búsqueda. */}
            {resultados.otras.map((otra, i) => (
              <button
                key={otra.pestana}
                type="button"
                onClick={() => irAPestana(otra.pestana)}
                className="flex min-h-12 w-full items-center justify-between border-b border-metal/50 px-4 text-left text-acento-texto"
              >
                <span>
                  {i === 0 && resultados.enPestana.length === 0 && `No lo tenés en ${textoDePestana(pestana)}. `}
                  También lo tenés en {textoDePestana(otra.pestana, otra.formatos)} ({otra.cantidad})
                </span>
                <IconoSiguiente className="size-4" />
              </button>
            ))}
            {resultados.enPestana.length > 0 && enEstante ? (
              <Estante secuencia={secuencia} clave={claveEstante} />
            ) : resultados.enPestana.length > 0 ? (
              <Contenedor>
                {resultados.enPestana.map((d) => tarjetaDisco(d))}
              </Contenedor>
            ) : null}
            {deseadosHallados.length > 0 && (
              <section className="px-4 pt-6">
                <h2 className="etiqueta text-lg tracking-[0.08em]">{sinDiscos ? 'No lo tenés, pero está en deseados' : 'En deseados'}</h2>
                <ul>
                  {deseadosHallados.map((d) => (
                    <FilaDeseado key={d.id} deseado={d} banda={bandasPorId.get(d.banda_id)} online={online} />
                  ))}
                </ul>
              </section>
            )}
            {sinDiscos && (
              <Vacio titulo={deseadosHallados.length > 0 ? 'Agregar otro disco' : 'No lo tenés'}>
                {deseadosHallados.length === 0 && <p className="mb-5">Nada coincide con “{busqueda.trim()}” en tu colección.</p>}
                <p>
                  {deseadosHallados.length > 0 ? '¿Qué es' : 'Para agregarlo: ¿qué es'} “{busqueda.trim()}”?
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-3">
                  <Boton variante="secundario" disabled={!online} onClick={() => agregarBuscado('banda')}>
                    Es la banda
                  </Boton>
                  <Boton variante="secundario" disabled={!online} onClick={() => agregarBuscado('titulo')}>
                    Es el disco
                  </Boton>
                </div>
              </Vacio>
            )}
          </>
        ) : hayEstante ? (
          <>
            {!inmersivo && <Guia estante={estante} marcas={marcas} secuencia={secuencia} />}
            <Estante secuencia={secuencia} clave={claveEstante} control={estante} bordesSeguros={inmersivo} llenar={inmersivo} />
          </>
        ) : secciones.length > 0 ? (
          secciones.map((s) => (
            <section key={s.genero ?? ''} aria-label={s.genero ?? SIN_GENERO} className="[&:first-of-type>h2]:border-t-0">
              <h2 data-marca={s.genero ?? SIN_GENERO} className="etiqueta mx-4 border-t border-metal/40 pt-5 text-xl tracking-[0.1em]">
                {s.genero ?? SIN_GENERO} <span className="text-base font-light text-suave">{s.items.length}</span>
              </h2>
              <Contenedor>{s.items.map((item) => (sonDiscos ? tarjetaDisco(item) : tarjetaBanda(item)))}</Contenedor>
            </section>
          ))
        ) : sonDiscos && sueltos.length > 0 ? (
          <Contenedor>{sueltos.map((d, i) => tarjetaDisco(d, marcasSueltos[i]))}</Contenedor>
        ) : items.length > 0 ? (
          <Contenedor>{items.map((item, i) => tarjetaBanda(item, marcasBandas[i]))}</Contenedor>
        ) : (
          <Vacio titulo={`Todavía no hay ${PESTANAS[pestana].nombre.toLowerCase()}`}>
            <p>Agregá el primero con el botón + o importá una lista.</p>
            <Boton variante="secundario" className="mt-5" disabled={!online} onClick={() => navegar('importar')}>
              Importar lista
            </Boton>
          </Vacio>
        )}
      </main>

      {!buscando && prefs.indice && !enEstante && (
        <Indice
          contenido={contenido}
          encabezado={encabezado}
          version={`${pestana}|${agrupar}|${orden}|${vista}|${items.length}|${sueltos.length}|${elegidos.join(',')}`}
          extra={chips.length > 0 ? ALTO_CHIPS : 0}
        />
      )}

      {!inmersivo && (
        <Fab etiqueta={online ? 'Agregar disco' : 'Sin conexión'} disabled={!online} onClick={() => navegar(`agregar?formato=${formatos[0]}`)}>
          <IconoMas className="size-7" />
        </Fab>
      )}

      {eligiendoOrden && (
        <Hoja
          titulo="Mostrar y ordenar"
          grupos={[
            {
              titulo: 'Mostrar',
              valor: agrupar,
              opciones: Object.entries(AGRUPACIONES).map(([valor, texto]) => ({ valor, texto })),
              onElegir: (v) => {
                cambiar('agrupar', v)
                setEligiendoOrden(false)
              },
            },
            {
              titulo: 'Ordenar',
              valor: orden,
              opciones: Object.entries(ORDENES).map(([valor, texto]) => ({ valor, texto })),
              onElegir: (v) => {
                cambiar('orden', v)
                setEligiendoOrden(false)
              },
            },
          ]}
          alCerrar={() => setEligiendoOrden(false)}
        />
      )}
    </>
  )
}
