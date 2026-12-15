import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { tonoDe } from '../lib/catalogo.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { colorDeTexto } from '../lib/color.js'
import { useDeslizar } from '../lib/deslizar.js'
import { formatosMezclados } from '../lib/estante.js'
import { singular } from '../lib/formatos.js'
import { referenciaGuia } from '../lib/guia.js'
import { ABRIR, CAMBIAR_SENTIDO, CERRAR, ESPERA_FRENTE, casiDeFrente, esDobleToque, PONER_DE_FRENTE, VELOCIDAD_MINIMA, VOLVER_A_PASAR, anclar, avanzar, easeInOut, estiramiento, frenar, limites, primeroDesde, separacionPara, tamTapa, transformarPieza } from '../lib/hojear.js'
import { cambiarPreferencia } from '../lib/preferencias.js'
import { navegar, posiciones } from '../lib/router.js'
import { REDUCIR_MOVIMIENTO, useMedia } from '../lib/useMedia.js'
import { IconoCerrar } from './Iconos.jsx'
import { LimiteDeError } from './LimiteDeError.jsx'
import { TONOS, Tapa } from './Portadas.jsx'
import { BadgeFormato } from './Tarjetas.jsx'
import { Boton, BotonCirculo, Capa, Vacio } from './ui.jsx'

// Vista estante: los discos como lomos en una fila horizontal. Los tramos no se ven: sus anclas solo sirven a la guía.
// Al arrastrarlo, se hojea (lib/hojear.js): los discos se separan, giran y muestran la tapa, y el estante se curva.
// secuencia: la de lib/estante.js. clave: identifica lo que se está viendo, para recuperar la posición horizontal
// al volver del detalle.

// Medidas del lomo por formato. ancho: el mínimo para leer el texto vertical, no la proporción real. alto (solo con
// formatos mezclados): junto a vinilos, el CD es un poco más bajo y el cassette más todavía; se nota el formato sin
// parecer cortado. letra: más chica en el lomo angosto. Las clases van completas para que Tailwind las encuentre.
const LOMO = {
  vinilo: { ancho: 24, alto: 1, letra: 'text-[0.7rem]' },
  cd: { ancho: 34, alto: 0.75, letra: 'text-[0.8rem]' },
  cassette: { ancho: 34, alto: 0.55, letra: 'text-[0.75rem]' },
}
// Un formato sin medidas propias (por ejemplo, uno nuevo que todavía no tiene dibujo) se ve como un CD.
const LOMO_POR_DEFECTO = LOMO.cd
const ALTO_MINIMO = 220
const ALTO_MAXIMO = 520
const ESPERA_CAPA = 180 // la capa aparece cuando el lomo ya subió
const QUIETO = 250 // ms sin girar la rueda: el estante está quieto y se cierra
const ARRASTRE = 8 // px: mover el dedo más que esto es arrastrar el estante, no tocar un lomo
const PERSPECTIVA_MINIMA = 900 // px: la distancia de la cámara, como mínimo
const TEMBLOR = 4 // px: con el dedo apretado, moverse menos que esto es estar quieto

const etiquetaLomo = (disco, banda) => [banda?.nombre, disco.titulo, disco.anio, singular(disco.formato)].filter(Boolean).join(', ')

// Sin tapa, o sin color calculado todavía, un tono sobrio que depende de la banda y el título (siempre el mismo).
const fondoDe = (disco, banda) => disco.color ?? TONOS[tonoDe(`${banda?.nombre ?? ''} ${disco.titulo}`, TONOS.length)]

// Cada disco es una bisagra: el lomo de frente y la tapa (la cara) pegada a un canto, que hojear trae al frente.
// La cara está escondida y sin imagen hasta que se hojea: la maneja el efecto de hojear, no React.
const Lomo = memo(function Lomo({ clave, disco, banda, tapa, nuevaBanda, mezclado, afuera, reducido, onSacar }) {
  const fondo = fondoDe(disco, banda)
  const medidas = LOMO[disco.formato] ?? LOMO_POR_DEFECTO
  return (
    <div
      data-pieza
      style={{ width: medidas.ancho, height: mezclado ? `${medidas.alto * 100}%` : '100%' }}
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
        className={`flex size-full justify-center overflow-hidden border border-metal [backface-visibility:hidden] ${reducido ? '' : 'transition-transform duration-200 ease-out'}`}
      >
        {/* Texto de arriba hacia abajo: primero la banda y después el título; lo que no entra se corta con "…". */}
        <span
          aria-hidden="true"
          className={`h-full overflow-hidden py-2 text-ellipsis whitespace-nowrap [writing-mode:vertical-rl] ${medidas.letra} leading-none`}
        >
          <span className="etiqueta">{banda?.nombre}</span> <span className="font-normal">{disco.titulo}</span>
        </span>
      </button>
      {/* La tapa, pegada al canto derecho del lomo, perpendicular, hacia adentro de la pantalla (en CSS, rotateY positivo
          aleja el lado derecho). Girar la pieza sobre ese canto la trae al frente. */}
      <div
        aria-hidden="true"
        data-tapa={tapa}
        style={{ backgroundColor: fondo }}
        className="absolute top-0 left-full hidden aspect-square h-full origin-left rotate-y-90 border border-metal bg-cover bg-center [backface-visibility:hidden]"
      />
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

// Si el estante falla al dibujarse, la pantalla sigue entera (con la barra y el cambio de vista) y se puede volver a la
// cuadrícula: la vista elegida se recuerda, y sin esto la app quedaba en blanco cada vez que se abría.
export default function Estante(props) {
  return (
    <LimiteDeError clave={props.clave} alFallar={<FallaDelEstante />}>
      <Lomos {...props} />
    </LimiteDeError>
  )
}

function FallaDelEstante() {
  return (
    <div role="alert">
      <Vacio titulo="No se pudo mostrar el estante">
        <p>Algo falló al dibujar los discos.</p>
        <Boton className="mt-6" onClick={() => cambiarPreferencia('vista', 'grilla')}>
          Ver como cuadrícula
        </Boton>
      </Vacio>
    </div>
  )
}

// llenar: pantalla completa; el estante ocupa todo el alto que queda, sin el tope de ALTO_MAXIMO.
// control: ref opcional que recibe el control del estante (la guía lo usa): ver `motor` más abajo.
function Lomos({ secuencia, clave, control, bordesSeguros = false, llenar = false }) {
  const contenedor = useRef(null)
  const pista = useRef(null)
  const motor = useRef(null)
  const sacarRef = useRef(null) // el motor saca un disco con el doble toque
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
  }, [])

  useEffect(() => () => clearTimeout(espera.current), [])

  // ─── El motor: posición, arrastre con inercia, rueda, saltos y hojear (lib/hojear.js) ───
  // El estante no usa el scroll del navegador: m es el punto del estante que está en el medio de la pantalla, y todo se
  // dibuja en el mismo cuadro, sin re-render. Arrastrar mueve y abre el estante; tocar sin arrastrar saca un disco.
  useLayoutEffect(() => {
    const el = contenedor.current
    const fila = pista.current
    let med = null // medidas: se toman al empezar y al cambiar el tamaño
    let m = 0
    let progreso = 0 // de la apertura, lineal en el tiempo; la apertura que se ve es easeInOut(progreso)
    let apertura = 0
    let k = 1 // 1 + estiramiento
    let progresoFrente = 0 // de 0 a 1: el dedo apretado y quieto pone de frente la del medio
    let progresoSentido = 0.5 // de 0 (hacia la izquierda) a 1 (hacia la derecha): hacia dónde se inclinan al pasar
    let giro = { frente: 0, sentido: 0 }
    let ancla = null // px desde el borde izquierdo: el punto que no se mueve al abrir o cerrar (el dedo; si no, el medio)
    let arrastre = null // { id, inicio, x, t, movido, abierto, quieto } (quieto: desde cuándo no se mueve el dedo)
    let velocidad = 0 // px/ms en la pantalla, la del dedo
    let inercia = false
    let ultimaRueda = -Infinity
    let salto = null // { desde, hasta, t0, duracion }
    let suprimirClic = false
    let cuadro = 0
    let tiempo = 0
    let transformadas = new Set()
    let angulos = new Map() // el ángulo de cada disco dibujado, para saber si una tapa está casi de frente
    let ultimoToque = null // { t, x }: el último toque con el estante abierto, para el doble toque
    const oyentes = new Set()

    const medir = () => {
      const elementos = [...fila.querySelectorAll('[data-pieza]')]
      const izquierda = elementos.map((p) => p.offsetLeft)
      const anchos = elementos.map((p) => p.offsetWidth)
      const paso = elementos.length > 1 ? (izquierda.at(-1) - izquierda[0]) / (elementos.length - 1) : 0
      const alturas = elementos.map((p) => p.offsetHeight)
      const alto = Math.max(0, ...alturas)
      const ancho = el.clientWidth
      const total = fila.offsetWidth
      const tapa = tamTapa(alto, ancho)
      med = {
        elementos,
        izquierda,
        anchos,
        alturas,
        tapa,
        achicar: alto > 0 ? tapa / alto : 1,
        ancho,
        total,
        margen: parseFloat(getComputedStyle(fila).paddingLeft) || 0,
        primero: elementos.length ? izquierda[0] + anchos[0] / 2 : total / 2,
        ultimo: elementos.length ? izquierda.at(-1) + anchos.at(-1) / 2 : total / 2,
        separacion: separacionPara(tapa, paso, { cantidad: elementos.length, ancho }),
      }
    }
    const mitad = () => med.ancho / 2
    const acotar = () => {
      const [lo, hi] = limites(med, apertura)
      if (m < lo || m > hi) {
        m = Math.min(hi, Math.max(lo, m))
        inercia = false
      }
    }

    // ─── Dibujar: la pista se corre y, abierto, los discos visibles se separan, giran y se curvan ───
    const soltar = (i) => {
      const pieza = med.elementos[i]
      if (!pieza) return
      pieza.style.transform = ''
      pieza.style.transformOrigin = ''
      pieza.style.transformStyle = ''
      pieza.style.zIndex = ''
      pieza.style.visibility = ''
      pieza.lastElementChild.style.display = ''
    }
    const aplanar = () => {
      transformadas.forEach(soltar)
      transformadas = new Set()
      angulos = new Map()
      fila.style.perspective = ''
      fila.style.perspectiveOrigin = ''
    }
    const dibujar = () => {
      const medio = mitad()
      fila.style.transform = `translate3d(${(medio - m).toFixed(2)}px, 0, 0)`
      if (apertura <= 0) {
        if (transformadas.size) aplanar()
      } else {
        const { elementos, izquierda, anchos, alturas, tapa, separacion, achicar } = med
        // Quien mira está frente al medio de la pantalla, que en la pista es m.
        // Con una pantalla angosta, la cámara quedaba demasiado cerca y las tapas que giran hacia adelante se deformaban.
        fila.style.perspective = `${Math.round(Math.max(med.ancho * 1.1, PERSPECTIVA_MINIMA))}px`
        fila.style.perspectiveOrigin = `${m.toFixed(1)}px 50%`
        const ahora = new Set()
        angulos = new Map()
        // Abrir solo aleja del medio: lo que no estaba en la pantalla no entra.
        for (let i = Math.max(0, primeroDesde(izquierda, m - medio) - 1); i < elementos.length && izquierda[i] < m + medio; i++) {
          const pieza = elementos[i]
          const cara = pieza.lastElementChild
          const d = izquierda[i] + anchos[i] / 2 - m
          const { angulo, x, z, centrar, escala } = transformarPieza(d, medio, apertura, separacion, achicar, alturas[i], giro)
          ahora.add(i)
          angulos.set(i, angulo)
          // La separación saca de la pantalla a la mayoría: esos no se dibujan.
          const fuera = Math.abs(d + x) > medio + tapa
          pieza.style.visibility = fuera ? 'hidden' : ''
          if (fuera) continue
          pieza.style.transformStyle = 'preserve-3d'
          // Gira sobre el canto derecho (la bisagra) y se achica hacia el medio del alto, sin bajar. En los tres ejes: la
          // tapa está girada 90° dentro de la pieza, así que su ancho va en Z. La tapa sale del canto hacia la derecha:
          // se corre a la izquierda para quedar centrada donde va el disco.
          const e = escala.toFixed(3)
          pieza.style.transformOrigin = '100% 50%'
          pieza.style.transform = `translate3d(${(x - centrar).toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${(-angulo).toFixed(2)}deg) scale3d(${e}, ${e}, ${e})`
          // Los del medio, arriba: las tapas se apilan hacia los costados.
          pieza.style.zIndex = String(10000 - Math.round(Math.abs(d)))
          if (cara.dataset.tapa && !cara.style.backgroundImage) cara.style.backgroundImage = `url("${cara.dataset.tapa}")`
          cara.style.display = 'block'
        }
        transformadas.forEach((i) => ahora.has(i) || soltar(i))
        transformadas = ahora
      }
      posiciones.set(clave, m - medio)
      oyentes.forEach((f) => f())
    }

    // ─── Un cuadro: apertura (ease in-out), inercia, saltos, límites, dibujo ───
    const paso = (t) => {
      cuadro = 0
      const dt = Math.min(64, Math.max(0, t - tiempo))
      tiempo = t
      // Abierto mientras se arrastra (o se apretó con el estante abierto), sigue de largo o gira la rueda.
      const moviendo = !!arrastre?.abierto || inercia || t - ultimaRueda < QUIETO
      if (!reducido) progreso = avanzar(progreso, moviendo ? 1 : 0, dt, moviendo ? ABRIR : CERRAR)
      // De frente solo si el dedo sigue apretado y quieto un rato; pasando, inclinadas.
      // Al soltar sigue de frente mientras se cierra (así se puede tocar dos veces): solo pasar la vuelve a inclinar.
      const detenido = !!arrastre?.abierto && t - arrastre.quieto > ESPERA_FRENTE
      const pasando = (!!arrastre?.movido && !detenido) || inercia || t - ultimaRueda < QUIETO
      if (detenido) progresoFrente = avanzar(progresoFrente, 1, dt, PONER_DE_FRENTE)
      else if (pasando) progresoFrente = avanzar(progresoFrente, 0, dt, VOLVER_A_PASAR)
      // Hacia dónde se inclinan: hacia donde va el dedo (con la inercia, hacia donde iba).
      if (Math.abs(velocidad) > VELOCIDAD_MINIMA * 2 && (arrastre?.movido || inercia || t - ultimaRueda < QUIETO)) {
        const objetivo = velocidad > 0 ? 1 : 0
        // Recién abriendo, se inclinan directo hacia ese lado; ya abierto, giran de a poco.
        progresoSentido = apertura < 0.05 ? objetivo : avanzar(progresoSentido, objetivo, dt, CAMBIAR_SENTIDO)
      }
      giro = { frente: easeInOut(progresoFrente), sentido: 2 * easeInOut(progresoSentido) - 1 }
      const nueva = easeInOut(progreso)
      const kNuevo = 1 + estiramiento(nueva, med.separacion)
      // Al abrir o cerrar, el punto bajo el dedo (o el medio) no se mueve.
      if (kNuevo !== k) m = anclar(m, ancla ?? mitad(), mitad(), k, kNuevo)
      apertura = nueva
      k = kNuevo
      if (inercia) {
        m -= (velocidad * dt) / k
        velocidad = frenar(velocidad, dt)
        if (Math.abs(velocidad) < VELOCIDAD_MINIMA) inercia = false
      }
      if (salto) {
        const f = Math.min(1, (t - salto.t0) / salto.duracion)
        m = salto.desde + (salto.hasta - salto.desde) * easeInOut(f)
        if (f >= 1) salto = null
      }
      acotar()
      dibujar()
      if (arrastre || inercia || salto || progreso > 0 || t - ultimaRueda < QUIETO) cuadro = requestAnimationFrame(paso)
      else {
        // Cerrado del todo: la próxima vez se abre pasando, no de frente.
        ancla = null
        progresoFrente = 0
      }
    }
    const despertar = () => {
      if (cuadro) return
      tiempo = performance.now()
      cuadro = requestAnimationFrame(paso)
    }
    const saltar = (hasta) => {
      inercia = false
      ancla = null
      if (reducido) {
        salto = null
        m = hasta
        acotar()
        return dibujar()
      }
      salto = { desde: m, hasta, t0: performance.now(), duracion: Math.min(800, 300 + Math.abs(hasta - m) / 8) }
      despertar()
    }
    const enPista = (clientX) => clientX - el.getBoundingClientRect().left

    // ─── Gestos: arrastrar (con el dedo o el mouse) mueve; soltar sigue de largo; tocar sin arrastrar saca un disco ───
    const alApoyar = (e) => {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
      // Si el estante se está moviendo (o está abierto), tocar solo lo frena: no saca el disco que pasaba por abajo.
      const abierto = apertura > 0.05
      suprimirClic = inercia || !!salto || abierto
      inercia = false
      salto = null
      velocidad = 0
      const t = performance.now()
      // Apretar con el estante abierto lo mantiene abierto: quieto un rato, la del medio se pone de frente.
      arrastre = { id: e.pointerId, inicio: e.clientX, x: e.clientX, t, movido: false, abierto, quieto: t, xQuieto: e.clientX }
      despertar()
    }
    const alMover = (e) => {
      if (!arrastre || e.pointerId !== arrastre.id) return
      if (!arrastre.movido) {
        if (Math.abs(e.clientX - arrastre.inicio) < ARRASTRE) return
        arrastre.movido = true
        arrastre.abierto = true
        el.setPointerCapture?.(e.pointerId)
      }
      const t = performance.now()
      const dx = e.clientX - arrastre.x
      const dt = t - arrastre.t
      // Las tapas siguen al dedo: en la pista, el movimiento se divide por lo estirado.
      m -= dx / k
      if (dt > 0) velocidad = 0.7 * (dx / dt) + 0.3 * velocidad
      // Un dedo nunca queda del todo quieto: hasta TEMBLOR px no cuenta como moverse.
      if (Math.abs(e.clientX - arrastre.xQuieto) > TEMBLOR) {
        arrastre.quieto = t
        arrastre.xQuieto = e.clientX
      }
      ancla = enPista(e.clientX)
      arrastre.x = e.clientX
      arrastre.t = t
      acotar()
      despertar()
    }
    const alSoltar = (e) => {
      if (!arrastre || e.pointerId !== arrastre.id) return
      if (arrastre.movido) {
        suprimirClic = true
        // Si el dedo seguía moviéndose al soltar, el estante sigue de largo.
        inercia = !reducido && performance.now() - arrastre.t < 80 && Math.abs(velocidad) > VELOCIDAD_MINIMA * 5
      } else if (arrastre.abierto) {
        // Un toque con el estante abierto solo lo frena; dos seguidos sobre una tapa casi de frente sacan ese disco.
        const toque = { t: performance.now(), x: e.clientX }
        if (esDobleToque(ultimoToque, toque)) {
          ultimoToque = null
          const pieza = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-pieza]')
          const i = pieza && fila.contains(pieza) ? med.elementos.indexOf(pieza) : -1
          if (i !== -1 && casiDeFrente(angulos.get(i) ?? 0, apertura)) sacarRef.current?.(pieza.querySelector('button').dataset.clave)
        } else ultimoToque = toque
      }
      arrastre = null
      // Al soltar, se cierra hacia el medio: lo que se estaba mirando queda donde está (y la guía no cambia de marca).
      ancla = null
      setTimeout(() => (suprimirClic = false), 0)
      despertar()
    }
    const alCancelar = (e) => {
      if (arrastre && e.pointerId === arrastre.id) arrastre = null
      despertar()
    }
    const alTocar = (e) => {
      if (!suprimirClic) return
      suprimirClic = false
      e.stopPropagation()
      e.preventDefault()
    }
    // En la computadora, la rueda (vertical u horizontal) mueve el estante.
    const rueda = (e) => {
      if (e.ctrlKey) return
      const [lo, hi] = limites(med, 1)
      if (hi - lo < 1) return
      e.preventDefault()
      const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : 1)
      salto = null
      inercia = false
      m += delta / k
      // La rueda hacia abajo lleva el estante hacia la izquierda, como el dedo hacia la izquierda.
      velocidad = delta > 0 ? -1 : 1
      ancla = enPista(e.clientX)
      ultimaRueda = performance.now()
      acotar()
      despertar()
    }
    // Con el teclado: el disco que recibe el foco, si no se ve, va al medio.
    const alEnfocar = (e) => {
      const pieza = e.target.closest?.('[data-pieza]')
      if (!pieza) return
      const centro = pieza.offsetLeft + pieza.offsetWidth / 2
      if (Math.abs(centro - m) > mitad() - pieza.offsetWidth) saltar(centro)
    }

    // ─── El control, para la guía y para pasar de disco en la capa ───
    // Las posiciones son de la pista (px desde su principio); pos es como un scroll: m menos media pantalla.
    const api = {
      suscribir: (f) => {
        oyentes.add(f)
        return () => oyentes.delete(f)
      },
      lugar: (indice) => fila.querySelector(`[data-indice="${indice}"]`)?.offsetLeft ?? 0,
      medidas: () => ({ maximo: Math.max(0, med.total - med.ancho), ancho: med.ancho, margen: med.margen }),
      // El punto que marca la guía. Quieto, el de lib/guia.js (se corre hacia los bordes en los extremos); abierto, el
      // medio de la pantalla, que es desde donde se abre. En el medio, mezclado según la apertura.
      referencia: () => {
        const medidas = api.medidas()
        const quieto = referenciaGuia(Math.min(medidas.maximo, Math.max(0, m - mitad())), medidas)
        return quieto + (m - quieto) * apertura
      },
      irA: (pos) => saltar(pos + mitad()),
      // Arrastrar sobre la guía: fraccion de 0 a 1 de todo el estante, sin animación.
      recorrer: (fraccion) => {
        const [lo, hi] = limites(med, 0)
        salto = null
        inercia = false
        m = lo + (hi - lo) * fraccion
        acotar()
        dibujar()
      },
      mostrar: (c) => {
        const boton = fila.querySelector(`[data-clave="${CSS.escape(c)}"]`)
        if (boton) alEnfocar({ target: boton })
      },
    }

    medir()
    m = (posiciones.get(clave) ?? -Infinity) + mitad()
    acotar()
    dibujar()
    motor.current = api
    if (control) control.current = api

    const remedir = () => {
      const pos = m - mitad()
      medir()
      m = pos + mitad()
      acotar()
      dibujar()
    }
    const observador = new ResizeObserver(remedir)
    observador.observe(el)
    el.addEventListener('pointerdown', alApoyar)
    el.addEventListener('pointermove', alMover)
    el.addEventListener('pointerup', alSoltar)
    el.addEventListener('pointercancel', alCancelar)
    el.addEventListener('click', alTocar, true)
    el.addEventListener('wheel', rueda, { passive: false })
    el.addEventListener('focusin', alEnfocar)
    return () => {
      observador.disconnect()
      el.removeEventListener('pointerdown', alApoyar)
      el.removeEventListener('pointermove', alMover)
      el.removeEventListener('pointerup', alSoltar)
      el.removeEventListener('pointercancel', alCancelar)
      el.removeEventListener('click', alTocar, true)
      el.removeEventListener('wheel', rueda)
      el.removeEventListener('focusin', alEnfocar)
      cancelAnimationFrame(cuadro)
      aplanar()
      fila.style.transform = ''
      motor.current = null
      if (control?.current === api) control.current = null
    }
  }, [clave, secuencia, reducido, llenar, control])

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
  useEffect(() => {
    sacarRef.current = sacar
  }, [sacar])
  const guardarDisco = () => {
    clearTimeout(espera.current)
    setCapa(false)
    setAfuera(null)
  }
  const pasar = (direccion) => {
    const otro = lomos[posicion + (direccion === 'siguiente' ? 1 : -1)]
    if (!otro) return
    setAfuera(otro.clave)
    motor.current?.mostrar(otro.clave)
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
        // pan-y: el gesto horizontal es del estante y el vertical sigue desplazando la página. overflow-clip: ni el
        // navegador ni el foco lo desplazan; la posición la maneja el motor.
        className="relative touch-pan-y overflow-clip pt-4 select-none"
      >
        {/* La repisa: los lomos se apoyan abajo. El motor la corre (con pocos discos, la centra). */}
        <div ref={pista} className={`relative flex h-full w-max items-end gap-0.5 border-b-4 border-metal ${margen}`}>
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
