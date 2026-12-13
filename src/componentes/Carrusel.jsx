import { useRef, useState } from 'react'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { useDeslizar } from '../lib/deslizar.js'
import { IconoCerrar } from './Iconos.jsx'
import { Imagen, Tapa } from './Portadas.jsx'
import { Capa } from './ui.jsx'

// Tapa y contratapa deslizables; al tocar una imagen se abre en una capa sobre el detalle.
export default function Carrusel({ disco }) {
  const pista = useRef(null)
  const [actual, setActual] = useState(0)
  // Índice de la cara abierta en el visor, o null.
  const [abierta, setAbierta] = useState(null)
  const caras = [
    { ruta: disco.tapa_path, nombre: 'Tapa' },
    disco.contratapa_path && { ruta: disco.contratapa_path, nombre: 'Contratapa' },
  ].filter(Boolean)

  const irA = (i, behavior = 'smooth') => pista.current?.scrollTo({ left: i * pista.current.clientWidth, behavior })
  const alDeslizar = () => {
    const el = pista.current
    if (el) setActual(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div>
      <div
        ref={pista}
        onScroll={alDeslizar}
        data-sin-deslizar
        className="flex touch-pan-x touch-pan-y snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {caras.map((cara, i) => (
          <button
            key={cara.nombre}
            type="button"
            aria-label={cara.ruta ? `Ampliar ${cara.nombre.toLowerCase()}` : cara.nombre}
            disabled={!cara.ruta}
            onClick={() => setAbierta(i)}
            className="w-full shrink-0 snap-center"
          >
            {i === 0 ? (
              <Tapa disco={disco} />
            ) : (
              <div className="relative aspect-square overflow-hidden border border-metal/50 bg-superficie-solida">
                <Imagen ruta={cara.ruta} alt={`Contratapa de ${disco.titulo}`} ajuste="contain" />
              </div>
            )}
          </button>
        ))}
      </div>

      <Indicador caras={caras} actual={actual} alElegir={irA} className="mt-3" />

      {abierta !== null && (
        <Visor
          caras={caras}
          indice={abierta}
          titulo={disco.titulo}
          alCambiar={setAbierta}
          alCerrar={() => {
            // El detalle queda en la cara que se estaba viendo, sin animar.
            irA(abierta, 'instant')
            setAbierta(null)
          }}
        />
      )}
    </div>
  )
}

// Puntos y nombre de la cara que se ve; los puntos llevan a cada cara. Solo con tapa y contratapa.
// claro: en blanco, sobre el fondo oscuro del visor.
function Indicador({ caras, actual, alElegir, claro = false, className = '' }) {
  if (caras.length < 2) return null
  return (
    <div className={`flex items-center justify-center gap-1 ${className}`}>
      {caras.map((cara, i) => (
        <button
          key={cara.nombre}
          type="button"
          aria-label={`Ver ${cara.nombre.toLowerCase()}`}
          aria-current={actual === i}
          onClick={() => alElegir(i)}
          className="grid size-8 place-items-center"
        >
          <span
            className={`block size-2.5 rounded-full transition-colors ${actual === i ? (claro ? 'bg-white' : 'bg-acento') : claro ? 'bg-white/35' : 'bg-metal'}`}
          />
        </button>
      ))}
      <span className={`etiqueta ml-2 text-xs ${claro ? 'text-white/80' : 'text-suave'}`}>{caras[actual]?.nombre}</span>
    </div>
  )
}

// Capa sobre el detalle: la imagen entera, y al tocarla, al doble con scroll. Tocar fuera, la ✕ o atrás la cierran.
// Con la imagen entera, deslizar pasa entre tapa y contratapa (sin dar la vuelta); ampliada, deslizar la desplaza.
function Visor({ caras, indice, titulo, alCambiar, alCerrar }) {
  const { urls } = useCatalogo()
  const [ampliada, setAmpliada] = useState(false)
  const cara = caras[indice]
  const nombre = `${cara.nombre} de ${titulo}`
  const irA = (i) => {
    if (i < 0 || i >= caras.length || i === indice || !caras[i].ruta) return
    setAmpliada(false)
    alCambiar(i)
  }
  const gestos = useDeslizar((direccion) => irA(indice + (direccion === 'siguiente' ? 1 : -1)), { enCapa: true })
  const varias = caras.length > 1

  return (
    <Capa
      etiqueta={nombre}
      alCerrar={alCerrar}
      {...(ampliada ? {} : gestos)}
      className={`px-3 pt-[calc(4.5rem+env(safe-area-inset-top))] backdrop:bg-black/85 open:flex ${
        varias ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))]' : 'pb-[calc(3rem+env(safe-area-inset-bottom))]'
      } ${ampliada ? 'items-start justify-start' : 'items-center justify-center [touch-action:pan-y_pinch-zoom]'}`}
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={alCerrar}
        className="fixed top-[calc(0.75rem+env(safe-area-inset-top))] right-3 grid size-11 place-items-center rounded-full border border-white/40 bg-black/60 text-white"
      >
        <IconoCerrar />
      </button>
      <img
        key={cara.ruta}
        src={urls[cara.ruta]}
        alt={nombre}
        crossOrigin="anonymous"
        onClick={() => setAmpliada(!ampliada)}
        className={ampliada ? 'w-[200%] max-w-none shrink-0 cursor-zoom-out' : 'max-h-full max-w-full cursor-zoom-in'}
      />
      {/* El pie deja pasar los toques (tocar fuera de la imagen cierra), salvo los puntos. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <Indicador caras={caras} actual={indice} alElegir={irA} claro className="mb-1 [&>button]:pointer-events-auto" />
        <p className="text-center text-sm font-light text-white/60">
          {ampliada ? 'Tocá la imagen para verla entera' : 'Tocá la imagen para ampliar'}
        </p>
      </div>
    </Capa>
  )
}
