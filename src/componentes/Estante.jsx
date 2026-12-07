import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { NOMBRE_FORMATO_SINGULAR, tonoDe } from '../lib/catalogo.js'
import { colorDeTexto } from '../lib/color.js'
import { useDeslizar } from '../lib/deslizar.js'
import { formatosMezclados } from '../lib/estante.js'
import { navegar, posiciones } from '../lib/router.js'
import { REDUCIR_MOVIMIENTO, useMedia } from '../lib/useMedia.js'
import { IconoCerrar } from './Iconos.jsx'
import { TONOS, Tapa } from './Portadas.jsx'
import { BadgeFormato } from './Tarjetas.jsx'
import { Boton, BotonCirculo, Capa } from './ui.jsx'

// Vista estante: los discos como lomos en una fila horizontal, con separadores entre tramos (como en una batea).
// secuencia: la de lib/estante.js. clave: identifica lo que se está viendo, para recuperar la posición horizontal
// al volver del detalle. contenedor: ref al elemento que se desplaza (la guía lo usa).

const ANCHO = { vinilo: 24, cd: 34 } // el mínimo para leer el texto vertical, no la proporción real
const ALTO_MINIMO = 220
const ALTO_MAXIMO = 520
const ALTO_CD = 0.45 // junto a vinilos, el CD mide como un estuche al lado de un LP
const ESPERA_CAPA = 180 // la capa aparece cuando el lomo ya subió

const etiquetaLomo = (disco, banda) => [banda?.nombre, disco.titulo, disco.anio, NOMBRE_FORMATO_SINGULAR[disco.formato]].filter(Boolean).join(', ')

// Sin tapa, o sin color calculado todavía, un tono sobrio que depende de la banda y el título (siempre el mismo).
const fondoDe = (disco, banda) => disco.color ?? TONOS[tonoDe(`${banda?.nombre ?? ''} ${disco.titulo}`, TONOS.length)]

const Lomo = memo(function Lomo({ clave, disco, banda, nuevaBanda, mezclado, afuera, reducido, onSacar }) {
  const fondo = fondoDe(disco, banda)
  const cd = disco.formato === 'cd'
  return (
    <button
      type="button"
      data-clave={clave}
      aria-label={etiquetaLomo(disco, banda)}
      onClick={() => onSacar(clave)}
      style={{
        width: ANCHO[disco.formato],
        height: mezclado && cd ? `${ALTO_CD * 100}%` : '100%',
        backgroundColor: fondo,
        // Un leve degradé vertical para que se lea como cartón.
        backgroundImage: 'linear-gradient(to bottom, rgb(255 255 255 / 0.10), transparent 18%, transparent 75%, rgb(0 0 0 / 0.16))',
        color: colorDeTexto(fondo),
        transform: afuera ? 'translateY(-30%)' : undefined,
      }}
      className={`flex shrink-0 justify-center overflow-hidden border border-metal ${nuevaBanda ? 'ml-1.5' : ''} ${
        reducido ? '' : 'transition-transform duration-200 ease-out'
      }`}
    >
      {/* Texto de arriba hacia abajo: primero la banda y después el título; lo que no entra se corta con "…". */}
      <span
        aria-hidden="true"
        className={`h-full overflow-hidden py-2 text-ellipsis whitespace-nowrap [writing-mode:vertical-rl] ${cd ? 'text-[0.8rem]' : 'text-[0.7rem]'} leading-none`}
      >
        <span className="etiqueta">{banda?.nombre}</span> <span className="font-normal">{disco.titulo}</span>
      </span>
    </button>
  )
})

function Separador({ marca, indice }) {
  const corta = marca.length <= 2
  return (
    <div
      data-indice={indice}
      role="separator"
      aria-label={marca}
      className="mx-1 flex h-full w-8 shrink-0 justify-center overflow-hidden rounded-t-[6px] border border-b-0 border-metal bg-superficie-solida pt-2"
    >
      <span
        className={
          corta
            ? 'font-display text-2xl leading-none text-acento-texto'
            : 'etiqueta h-full overflow-hidden text-xs leading-none text-ellipsis whitespace-nowrap text-acento-texto [writing-mode:vertical-rl]'
        }
      >
        {marca}
      </span>
    </div>
  )
}

// Capa sobre el estante con el disco afuera: tapa grande y datos. Deslizar pasa al lomo de al lado.
function DiscoAfuera({ lomo, alCerrar, alPasar }) {
  const { disco, banda } = lomo
  const gestos = useDeslizar(alPasar, { enCapa: true })
  const verDisco = () => navegar(`disco/${disco.id}`)
  return (
    <Capa etiqueta={`${disco.titulo}, de ${banda?.nombre ?? ''}`} alCerrar={alCerrar} className="place-items-center p-4 backdrop:bg-black/75 open:grid">
      <div {...gestos} className="w-full max-w-sm border border-metal bg-superficie-solida p-4 [touch-action:pan-y_pinch-zoom]">
        <div className="-mt-2 -mr-2 flex items-center justify-between gap-2">
          <p className="etiqueta min-w-0 truncate text-lg tracking-[0.08em] text-acento-texto">{banda?.nombre}</p>
          <BotonCirculo etiqueta="Guardar el disco" className="border-transparent" onClick={alCerrar}>
            <IconoCerrar />
          </BotonCirculo>
        </div>
        <button type="button" onClick={verDisco} aria-label={`Ver ${disco.titulo}`} className="mt-2 block w-full">
          <Tapa disco={disco} />
        </button>
        <h2 className="mt-3 text-2xl leading-tight font-semibold">{disco.titulo}</h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-light">
          {disco.anio && <span className="etiqueta text-base">{disco.anio}</span>}
          <BadgeFormato formato={disco.formato} chico />
          <span className={disco.copias > 1 ? 'text-acento-texto' : 'text-suave'}>
            {disco.copias} {disco.copias === 1 ? 'copia' : 'copias'}
          </span>
        </p>
        <Boton className="mt-4 w-full" onClick={verDisco}>
          Ver disco
        </Boton>
      </div>
    </Capa>
  )
}

export default function Estante({ secuencia, clave, contenedor: contenedorExterno, bordesSeguros = false }) {
  const propio = useRef(null)
  const contenedor = contenedorExterno ?? propio
  const reducido = useMedia(REDUCIR_MOVIMIENTO)
  const [arriba, setArriba] = useState(0)
  const [afuera, setAfuera] = useState(null) // clave del lomo sacado
  const [capa, setCapa] = useState(false)
  const espera = useRef(null)

  const mezclado = useMemo(() => formatosMezclados(secuencia), [secuencia])
  const lomos = useMemo(() => secuencia.filter((e) => e.tipo === 'lomo'), [secuencia])
  const posicion = lomos.findIndex((l) => l.clave === afuera)
  const lomoAfuera = posicion === -1 ? null : lomos[posicion]

  // ─── Alto: el disponible debajo de lo que hay arriba, sin que la página se desplace ───
  useLayoutEffect(() => {
    const el = contenedor.current
    const medir = () => setArriba(Math.round(el.getBoundingClientRect().top + scrollY))
    medir()
    // Lo de arriba puede cambiar de alto (los chips, el aviso sin conexión, girar el celular).
    const observador = new ResizeObserver(medir)
    observador.observe(document.body)
    addEventListener('resize', medir)
    return () => {
      observador.disconnect()
      removeEventListener('resize', medir)
    }
  }, [contenedor])

  // ─── Posición horizontal: se recupera al volver del detalle (y al cambiar lo que se ve, arranca de su lugar) ───
  useLayoutEffect(() => {
    const el = contenedor.current
    el.scrollLeft = posiciones.get(clave) ?? 0
    let cuadro = 0
    const guardar = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => posiciones.set(clave, el.scrollLeft))
    }
    el.addEventListener('scroll', guardar, { passive: true })
    return () => {
      el.removeEventListener('scroll', guardar)
      cancelAnimationFrame(cuadro)
    }
  }, [contenedor, clave])

  // ─── En la computadora, la rueda vertical desplaza el estante ───
  useEffect(() => {
    const el = contenedor.current
    const rueda = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return
      e.preventDefault()
      el.scrollLeft += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    }
    el.addEventListener('wheel', rueda, { passive: false })
    return () => el.removeEventListener('wheel', rueda)
  }, [contenedor])

  useEffect(() => () => clearTimeout(espera.current), [])

  // ─── Sacar y guardar un disco ───
  const sacar = useCallback(
    (c) => {
      clearTimeout(espera.current)
      setAfuera(c)
      if (reducido) setCapa(true)
      else espera.current = setTimeout(() => setCapa(true), ESPERA_CAPA)
    },
    [reducido],
  )
  const guardarDisco = () => {
    clearTimeout(espera.current)
    setCapa(false)
    setAfuera(null)
  }
  const pasar = (direccion) => {
    const otro = lomos[posicion + (direccion === 'siguiente' ? 1 : -1)]
    if (!otro) return
    setAfuera(otro.clave)
    contenedor.current
      .querySelector(`[data-clave="${CSS.escape(otro.clave)}"]`)
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reducido ? 'auto' : 'smooth' })
  }

  const margen = bordesSeguros ? 'pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]' : 'px-4'
  return (
    <>
      <div
        ref={contenedor}
        style={{ height: `clamp(${ALTO_MINIMO}px, calc(100dvh - ${arriba}px - 1rem - env(safe-area-inset-bottom)), ${ALTO_MAXIMO}px)` }}
        className="relative overflow-x-auto overflow-y-hidden overscroll-x-contain pt-4"
      >
        {/* La repisa: los lomos se apoyan abajo. */}
        <div className={`flex h-full w-max items-end gap-0.5 border-b-4 border-metal ${margen}`}>
          {secuencia.map((e, i) =>
            e.tipo === 'separador' ? (
              <Separador key={e.clave} marca={e.marca} indice={i} />
            ) : (
              <Lomo
                key={e.clave}
                clave={e.clave}
                disco={e.disco}
                banda={e.banda}
                nuevaBanda={e.nuevaBanda}
                mezclado={mezclado}
                afuera={e.clave === afuera && !reducido}
                reducido={reducido}
                onSacar={sacar}
              />
            ),
          )}
        </div>
      </div>
      {capa && lomoAfuera && <DiscoAfuera lomo={lomoAfuera} alCerrar={guardarDisco} alPasar={pasar} />}
    </>
  )
}
