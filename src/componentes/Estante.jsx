import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { NOMBRE_FORMATO_SINGULAR, tonoDe } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { colorDeTexto } from '../lib/color.js'
import { useDeslizar } from '../lib/deslizar.js'
import { formatosMezclados } from '../lib/estante.js'
import { CERRADO, acercar, aperturaDeVelocidad, primeroDesde, separacionPara, suavizar, transformarPieza } from '../lib/hojear.js'
import { navegar, posiciones } from '../lib/router.js'
import { REDUCIR_MOVIMIENTO, useMedia } from '../lib/useMedia.js'
import { IconoCerrar } from './Iconos.jsx'
import { TONOS, Tapa } from './Portadas.jsx'
import { BadgeFormato } from './Tarjetas.jsx'
import { Boton, BotonCirculo, Capa } from './ui.jsx'

// Vista estante: los discos como lomos en una fila horizontal. Los tramos no se ven: sus anclas solo sirven a la guía.
// Al desplazarlo, se hojea (lib/hojear.js): los discos se separan, giran y muestran la tapa, y el estante se curva.
// secuencia: la de lib/estante.js. clave: identifica lo que se está viendo, para recuperar la posición horizontal
// al volver del detalle. contenedor: ref al elemento que se desplaza (la guía lo usa).

const ANCHO = { vinilo: 24, cd: 34 } // el mínimo para leer el texto vertical, no la proporción real
const ALTO_MINIMO = 220
const ALTO_MAXIMO = 520
const ALTO_CD = 0.75 // junto a vinilos, el CD es un poco más bajo: se nota el formato sin parecer cortado
const ESPERA_CAPA = 180 // la capa aparece cuando el lomo ya subió
const QUIETO = 150 // ms sin moverse: el estante está quieto y se cierra
const ENTRE_EVENTOS = 400 // ms: hasta acá, dos eventos de scroll seguidos son el mismo gesto
const ARRASTRE = 8 // px: arrastrar más que esto sobre un estante sin scroll no cuenta como tocar un lomo
const SEGUIR_CENTRO = 120 // ms: el centro de la separación va del dedo al medio de la pantalla sin saltos

const etiquetaLomo = (disco, banda) => [banda?.nombre, disco.titulo, disco.anio, NOMBRE_FORMATO_SINGULAR[disco.formato]].filter(Boolean).join(', ')

// Sin tapa, o sin color calculado todavía, un tono sobrio que depende de la banda y el título (siempre el mismo).
const fondoDe = (disco, banda) => disco.color ?? TONOS[tonoDe(`${banda?.nombre ?? ''} ${disco.titulo}`, TONOS.length)]

// Cada disco es una bisagra: el lomo de frente y la tapa (la cara) pegada a un canto, que hojear trae al frente.
// La cara está escondida y sin imagen hasta que se hojea: la maneja el efecto de hojear, no React.
const Lomo = memo(function Lomo({ clave, disco, banda, tapa, nuevaBanda, mezclado, afuera, reducido, onSacar }) {
  const fondo = fondoDe(disco, banda)
  const cd = disco.formato === 'cd'
  return (
    <div
      data-pieza
      style={{ width: ANCHO[disco.formato], height: mezclado && cd ? `${ALTO_CD * 100}%` : '100%' }}
      className={`relative shrink-0 ${nuevaBanda ? 'ml-1.5' : ''}`}
    >
      <button
        type="button"
        data-clave={clave}
        aria-label={etiquetaLomo(disco, banda)}
        onClick={() => onSacar(clave)}
        style={{
          backgroundColor: fondo,
          // Un leve degradé vertical para que se lea como cartón.
          backgroundImage: 'linear-gradient(to bottom, rgb(255 255 255 / 0.10), transparent 18%, transparent 75%, rgb(0 0 0 / 0.16))',
          color: colorDeTexto(fondo),
          transform: afuera ? 'translateY(-30%)' : undefined,
        }}
        className={`flex size-full justify-center overflow-hidden border border-metal ${reducido ? '' : 'transition-transform duration-200 ease-out'}`}
      >
        {/* Texto de arriba hacia abajo: primero la banda y después el título; lo que no entra se corta con "…". */}
        <span
          aria-hidden="true"
          className={`h-full overflow-hidden py-2 text-ellipsis whitespace-nowrap [writing-mode:vertical-rl] ${cd ? 'text-[0.8rem]' : 'text-[0.7rem]'} leading-none`}
        >
          <span className="etiqueta">{banda?.nombre}</span> <span className="font-normal">{disco.titulo}</span>
        </span>
      </button>
      <div aria-hidden="true" data-tapa={tapa} style={{ backgroundColor: fondo }} className="absolute top-0 hidden aspect-square h-full border border-metal bg-cover bg-center [backface-visibility:hidden]" />
    </div>
  )
})

// Un tramo no se ve en el estante: es un ancla, del ancho del espacio entre bandas, para que la guía lo encuentre.
const Ancla = ({ indice }) => <span data-indice={indice} aria-hidden="true" className="h-full w-1 shrink-0" />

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

// llenar: pantalla completa; el estante ocupa todo el alto que queda, sin el tope de ALTO_MAXIMO.
export default function Estante({ secuencia, clave, contenedor: contenedorExterno, bordesSeguros = false, llenar = false }) {
  const propio = useRef(null)
  const contenedor = contenedorExterno ?? propio
  const pista = useRef(null)
  const { urls } = useCatalogo()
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

  // ─── Hojear: al tocar se separan, al desplazar se abren. Transformaciones en un rAF, solo para lo visible y sin re-render ───
  useEffect(() => {
    if (reducido) return
    const el = contenedor.current
    const fila = pista.current
    let piezas = null // { elementos, izquierda, ancho, separacion }: se mide al empezar a hojear
    let anterior = { x: el.scrollLeft, t: performance.now() }
    let velocidad = 0
    let ultimoMovimiento = 0
    let apertura = 0
    let toque = 0 // de 0 a 1: hay un dedo (o el mouse apretado) sobre el estante
    let tocando = false
    let dedo = null // dónde está el dedo, en px desde el borde izquierdo del estante
    let centroVista = null // centro de la separación, en px desde el borde izquierdo: el dedo, o el medio de la pantalla
    let cuadro = 0
    let tiempo = 0
    let tocadas = new Set()

    const medir = () => {
      const elementos = [...fila.querySelectorAll('[data-pieza]')]
      const izquierda = elementos.map((p) => p.offsetLeft)
      // Cuánto se separan depende del tamaño de las tapas (el alto del estante) y de la distancia entre lomos.
      const paso = elementos.length > 1 ? (izquierda.at(-1) - izquierda[0]) / (elementos.length - 1) : 0
      const alto = Math.max(0, ...elementos.map((p) => p.offsetHeight))
      const separacion = separacionPara(alto, paso, { cantidad: elementos.length, ancho: el.clientWidth })
      piezas = { elementos, izquierda, ancho: elementos.map((p) => p.offsetWidth), alto, separacion }
    }
    const soltar = (i) => {
      const pieza = piezas.elementos[i]
      pieza.style.transform = ''
      pieza.style.transformOrigin = ''
      pieza.style.transformStyle = ''
      pieza.style.zIndex = ''
      pieza.style.visibility = ''
      pieza.lastElementChild.style.display = ''
    }
    const cerrar = () => {
      if (piezas) tocadas.forEach(soltar)
      tocadas = new Set()
      fila.style.perspective = ''
      fila.style.perspectiveOrigin = ''
      apertura = 0
      velocidad = 0
      toque = 0
      centroVista = null
    }
    const aplicar = () => {
      if (!piezas) medir()
      const { elementos, izquierda, ancho, alto, separacion } = piezas
      const mitad = el.clientWidth / 2
      const medio = el.scrollLeft + mitad
      const centro = el.scrollLeft + centroVista
      // Quien mira está frente al medio de la pantalla, aunque la separación salga del dedo.
      fila.style.perspective = `${Math.round(el.clientWidth * 1.1)}px`
      fila.style.perspectiveOrigin = `${medio - fila.offsetLeft}px 50%`
      const ahora = new Set()
      // Hojear solo aleja del centro: lo que no estaba en la pantalla no entra.
      for (let i = Math.max(0, primeroDesde(izquierda, el.scrollLeft) - 1); i < elementos.length && izquierda[i] < el.scrollLeft + el.clientWidth; i++) {
        const pieza = elementos[i]
        const cara = pieza.lastElementChild
        const d = izquierda[i] + ancho[i] / 2 - centro
        const { angulo, lado, x, z } = transformarPieza(d, mitad, { apertura, toque }, separacion)
        ahora.add(i)
        // La separación saca de la pantalla a la mayoría: esos no se dibujan (en una pantalla grande, son muchas tapas).
        const fuera = Math.abs(centro + d + x - medio) > mitad + alto
        pieza.style.visibility = fuera ? 'hidden' : ''
        if (fuera) continue
        const derecha = lado === 'derecha'
        pieza.style.transformStyle = 'preserve-3d'
        pieza.style.transformOrigin = derecha ? '100% 50%' : '0 50%'
        pieza.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${(derecha ? -angulo : angulo).toFixed(2)}deg)`
        // Los del centro, arriba: las tapas se apilan hacia los costados.
        pieza.style.zIndex = String(10000 - Math.round(Math.abs(d)))
        if (cara.dataset.lado !== lado) {
          // La cara sale del canto que mira al centro, perpendicular, hacia adentro de la pantalla. En CSS, rotateY
          // positivo aleja el lado derecho: la cara de la derecha gira +90° (entra) y la pieza, −ángulo (la trae al frente).
          cara.dataset.lado = lado
          cara.style.left = derecha ? '100%' : 'auto'
          cara.style.right = derecha ? 'auto' : '100%'
          cara.style.transformOrigin = derecha ? '0 50%' : '100% 50%'
          cara.style.transform = `rotateY(${derecha ? 90 : -90}deg)`
        }
        if (cara.dataset.tapa && !cara.style.backgroundImage) cara.style.backgroundImage = `url("${cara.dataset.tapa}")`
        cara.style.display = 'block'
      }
      tocadas.forEach((i) => ahora.has(i) || soltar(i))
      tocadas = ahora
    }
    const paso = (t) => {
      cuadro = 0
      const dt = Math.min(64, t - tiempo)
      tiempo = t
      if (t - ultimoMovimiento > QUIETO) velocidad = 0
      const objetivo = aperturaDeVelocidad(velocidad)
      apertura = suavizar(apertura, objetivo, dt)
      toque = suavizar(toque, tocando ? 1 : 0, dt)
      if (objetivo === 0 && apertura < CERRADO && !tocando && toque < CERRADO) return cerrar()
      const centroObjetivo = tocando && dedo !== null ? dedo : el.clientWidth / 2
      centroVista = centroVista === null ? centroObjetivo : acercar(centroVista, centroObjetivo, dt, SEGUIR_CENTRO)
      aplicar()
      cuadro = requestAnimationFrame(paso)
    }
    // Un movimiento de dx px en dt ms, del scroll o de un arrastre.
    const moverse = (dx, dt, t) => {
      // Un salto (recuperar la posición, ir a una marca sin animación) no es deslizar.
      // Entre eventos de más de ENTRE_EVENTOS ms no hay una velocidad que medir (un celular que se trabó, por ejemplo).
      if (dt <= 0 || dt > ENTRE_EVENTOS || Math.abs(dx) > el.clientWidth) return
      velocidad = 0.6 * velocidad + (0.4 * dx) / dt
      ultimoMovimiento = t
      arrancar(t)
    }
    const arrancar = (t) => {
      if (cuadro) return
      tiempo = t
      cuadro = requestAnimationFrame(paso)
    }

    // Tocar el estante (el dedo, o el mouse apretado) separa los discos alrededor de donde se tocó.
    const desdeBorde = (clientX) => clientX - el.getBoundingClientRect().left
    const apoyar = (clientX) => {
      tocando = true
      dedo = desdeBorde(clientX)
      arrancar(performance.now())
    }
    const alPonerDedo = (e) => apoyar(e.touches[0].clientX)
    const alMoverDedo = (e) => {
      if (tocando && e.touches.length) dedo = desdeBorde(e.touches[0].clientX)
    }
    // touchend llega aunque el navegador haya tomado el gesto para desplazar (pointercancel no sirve para esto).
    const alLevantar = (e) => {
      if (!e.touches.length) tocando = false
    }
    const alSoltarRaton = (e) => {
      if (e.pointerType === 'mouse') tocando = false
    }
    const alDesplazar = () => {
      const t = performance.now()
      const x = el.scrollLeft
      moverse(x - anterior.x, t - anterior.t, t)
      anterior = { x, t }
    }

    // Sin nada que desplazar (una banda con pocos discos), arrastrar sobre el estante hojea igual.
    const desplazable = () => el.scrollWidth > el.clientWidth + 1
    const ajustarGestos = () => {
      // pan-y: el navegador no se queda con el gesto horizontal, y el vertical sigue desplazando la página.
      el.style.touchAction = desplazable() ? '' : 'pan-y'
    }
    let arrastre = null
    let arrastrado = false
    const alApoyar = (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) apoyar(e.clientX)
      arrastre = e.isPrimary && !desplazable() ? { x: e.clientX, t: performance.now(), recorrido: 0 } : null
    }
    const alArrastrar = (e) => {
      if (e.pointerType === 'mouse' && tocando) dedo = desdeBorde(e.clientX)
      if (!arrastre || (e.pointerType === 'mouse' && !(e.buttons & 1))) return
      const t = performance.now()
      const dx = arrastre.x - e.clientX
      moverse(dx, t - arrastre.t, t)
      arrastre = { x: e.clientX, t, recorrido: arrastre.recorrido + Math.abs(dx) }
    }
    const alSoltar = () => {
      if (arrastre?.recorrido > ARRASTRE) {
        arrastrado = true
        setTimeout(() => (arrastrado = false), 0)
      }
      arrastre = null
    }
    // Soltar después de arrastrar no saca el disco que quedó abajo del dedo.
    const alTocar = (e) => {
      if (!arrastrado) return
      arrastrado = false
      e.stopPropagation()
      e.preventDefault()
    }

    const remedir = () => {
      cerrar()
      piezas = null
      ajustarGestos()
    }
    ajustarGestos()
    el.addEventListener('scroll', alDesplazar, { passive: true })
    el.addEventListener('pointerdown', alApoyar)
    el.addEventListener('pointermove', alArrastrar)
    el.addEventListener('pointerup', alSoltar)
    el.addEventListener('pointercancel', alSoltar)
    el.addEventListener('click', alTocar, true)
    el.addEventListener('touchstart', alPonerDedo, { passive: true })
    el.addEventListener('touchmove', alMoverDedo, { passive: true })
    el.addEventListener('touchend', alLevantar)
    el.addEventListener('touchcancel', alLevantar)
    // El mouse se puede soltar fuera del estante.
    addEventListener('pointerup', alSoltarRaton)
    addEventListener('resize', remedir)
    return () => {
      el.removeEventListener('scroll', alDesplazar)
      el.removeEventListener('pointerdown', alApoyar)
      el.removeEventListener('pointermove', alArrastrar)
      el.removeEventListener('pointerup', alSoltar)
      el.removeEventListener('pointercancel', alSoltar)
      el.removeEventListener('click', alTocar, true)
      el.removeEventListener('touchstart', alPonerDedo)
      el.removeEventListener('touchmove', alMoverDedo)
      el.removeEventListener('touchend', alLevantar)
      el.removeEventListener('touchcancel', alLevantar)
      removeEventListener('pointerup', alSoltarRaton)
      removeEventListener('resize', remedir)
      cancelAnimationFrame(cuadro)
      cerrar()
      el.style.touchAction = ''
    }
  }, [contenedor, secuencia, reducido, llenar])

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
        style={{
          height: llenar
            ? `max(${ALTO_MINIMO}px, calc(100dvh - ${arriba}px - 0.5rem - env(safe-area-inset-bottom)))`
            : `clamp(${ALTO_MINIMO}px, calc(100dvh - ${arriba}px - 1rem - env(safe-area-inset-bottom)), ${ALTO_MAXIMO}px)`,
        }}
        className="relative overflow-x-auto overflow-y-hidden overscroll-x-contain pt-4 select-none"
      >
        {/* La repisa: los lomos se apoyan abajo. */}
        {/* Con pocos discos, la pista va centrada (mx-auto); con muchos, ocupa más que la pantalla y no cambia nada. */}
        <div ref={pista} className={`mx-auto flex h-full w-max items-end gap-0.5 border-b-4 border-metal ${margen}`}>
          {secuencia.map((e, i) =>
            e.tipo === 'separador' ? (
              <Ancla key={e.clave} indice={i} />
            ) : (
              <Lomo
                key={e.clave}
                clave={e.clave}
                disco={e.disco}
                banda={e.banda}
                tapa={e.disco.tapa_path ? urls[e.disco.tapa_path] : undefined}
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
