import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { Grilla, Lista } from './Tarjetas.jsx'
import { Boton, Vacio } from './ui.jsx'

// Lo que se ve mientras el dispositivo no tiene una copia del catálogo (lib/carga.js).

const Barra = ({ className }) => <span className={`block bg-metal/40 ${className}`} />
const repetir = (n, dibujar) => Array.from({ length: n }, (_, i) => dibujar(i))
const ANCHOS_LOMO = [24, 24, 34, 24, 34, 24, 24, 34]

// Con las medidas de las tarjetas, las filas y los lomos, para que nada se corra al llegar los datos.
const FORMAS = {
  grilla: () => (
    <Grilla>
      {repetir(8, (i) => (
        <li key={i}>
          <div className="aspect-square border border-metal/50 bg-superficie-solida" />
          <div className="mt-2 flex h-6 items-center">
            <Barra className="h-3 w-3/4" />
          </div>
          <div className="flex h-5 items-center">
            <Barra className="h-2.5 w-1/3" />
          </div>
        </li>
      ))}
    </Grilla>
  ),
  lista: () => (
    <Lista>
      {repetir(10, (i) => (
        <li key={i} className="flex min-h-16 items-center gap-3 border-b border-metal/40 py-2">
          <div className="size-12 shrink-0 border border-metal/50 bg-superficie-solida" />
          <Barra className="h-3 w-1/2" />
        </li>
      ))}
    </Lista>
  ),
  estante: () => (
    // pt-12: el lugar de la guía. El alto, el del estante (Estante.jsx).
    <div className="overflow-hidden px-4 pt-12">
      <div className="h-[clamp(220px,calc(100dvh-17.6rem),520px)] pt-4">
        <div className="flex h-full items-end gap-0.5 border-b-4 border-metal">
          {repetir(40, (i) => (
            <div key={i} style={{ width: ANCHOS_LOMO[i % ANCHOS_LOMO.length] }} className="h-full shrink-0 border border-metal/50 bg-superficie-solida" />
          ))}
        </div>
      </div>
    </div>
  ),
}

export function Esqueleto({ vista }) {
  const Forma = FORMAS[vista]
  return (
    <div role="status">
      <span className="sr-only">Cargando tus discos…</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <Forma />
      </div>
    </div>
  )
}

export function FallaDeCarga() {
  const { online, error, sincronizar } = useCatalogo()
  return (
    <div role="status">
      <Vacio titulo={online ? 'No se pudieron traer tus discos' : 'Hace falta conexión'}>
        <p>{online ? `El servicio respondió con un error (${error}).` : 'La primera vez, tus discos se traen de internet. Después los ves también sin conexión.'}</p>
        <Boton variante="secundario" className="mt-5" onClick={sincronizar}>
          Reintentar
        </Boton>
      </Vacio>
    </div>
  )
}

// Para las demás pantallas que dependen del catálogo.
export function EsperaDelCatalogo() {
  const { carga } = useCatalogo()
  if (carga === 'fallo') return <FallaDeCarga />
  return (
    <p role="status" className="px-6 py-16 text-center font-light text-suave">
      Cargando…
    </p>
  )
}
