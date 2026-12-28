import { rutaCargar } from '../lib/deseados.js'
import { singular } from '../lib/formatos.js'
import { navegar } from '../lib/router.js'
import { IconoFormato, IconoSiguiente } from './Iconos.jsx'
import { PortadaBanda, Tapa } from './Portadas.jsx'
import { Boton } from './ui.jsx'

const textoDiscos = (n) => `${n} ${n === 1 ? 'disco' : 'discos'}`

export function Grilla({ children }) {
  return <ul className="grid grid-cols-2 gap-x-3 gap-y-5 px-4 py-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{children}</ul>
}

export function Lista({ children }) {
  return <ul className="px-4 py-2">{children}</ul>
}

// marca: la del índice al costado, solo en el primer elemento de cada tramo. formatos: las etiquetas de los formatos
// que tiene, en una pestaña que junta varios.
export function TarjetaBanda({ item, formato, formatos, vista, marca, onClick }) {
  const { banda, cantidad, tapas } = item
  if (vista === 'lista') {
    return (
      <li data-marca={marca}>
        <button type="button" onClick={onClick} className="flex min-h-16 w-full items-center gap-3 border-b border-metal/40 py-2 text-left">
          <div className="w-12 shrink-0">
            <PortadaBanda banda={banda} tapas={tapas.slice(0, 1)} formato={formato} chica />
          </div>
          <span className="min-w-0 flex-1">
            <span className="etiqueta block truncate text-lg tracking-[0.06em]">{banda.nombre}</span>
            <Formatos formatos={formatos} className="mt-1" />
          </span>
          <span className="text-sm font-light text-suave">{textoDiscos(cantidad)}</span>
          <IconoSiguiente className="size-4 text-suave" />
        </button>
      </li>
    )
  }
  return (
    <li data-marca={marca}>
      <button type="button" onClick={onClick} className="block w-full text-left">
        <PortadaBanda banda={banda} tapas={tapas} formato={formato} />
        <p className="etiqueta mt-2 truncate text-base tracking-[0.06em]">{banda.nombre}</p>
        <p className="text-sm font-light text-suave">{textoDiscos(cantidad)}</p>
        <Formatos formatos={formatos} className="mt-1.5" />
      </button>
    </li>
  )
}

function Copias({ copias }) {
  return <span className={copias > 1 ? 'text-acento-texto' : 'text-suave'}>×{copias}</span>
}

const Anio = ({ anio }) => (anio ? <span className="text-suave">{anio} ·</span> : null)

// Las etiquetas de los formatos en que se tiene un título ("Todos" en la ficha de la banda) o una banda.
function Formatos({ formatos, className = '' }) {
  if (!formatos?.length) return null
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {formatos.map((f) => (
        <BadgeFormato key={f} formato={f} chico />
      ))}
    </span>
  )
}

export function TarjetaDisco({ disco, banda, vista, mostrarBanda = false, formatos, marca, onClick }) {
  if (vista === 'lista') {
    return (
      <li data-marca={marca}>
        <button type="button" onClick={onClick} className="flex min-h-16 w-full items-center gap-3 border-b border-metal/40 py-2 text-left">
          <Tapa disco={disco} className="w-12 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{disco.titulo}</span>
            {mostrarBanda && <span className="etiqueta block truncate text-xs text-suave">{banda?.nombre}</span>}
            <Formatos formatos={formatos} className="mt-1" />
          </span>
          <span className="text-sm font-light">
            <Anio anio={disco.anio} /> <Copias copias={disco.copias} />
          </span>
          <IconoSiguiente className="size-4 text-suave" />
        </button>
      </li>
    )
  }
  return (
    <li data-marca={marca}>
      <button type="button" onClick={onClick} className="block w-full text-left">
        <Tapa disco={disco} />
        <p className="mt-2 line-clamp-2 leading-tight font-medium">{disco.titulo}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-light">
          {mostrarBanda ? <span className="etiqueta min-w-0 truncate text-xs text-suave">{banda?.nombre}</span> : null}
          <Anio anio={disco.anio} />
          <Copias copias={disco.copias} />
        </p>
        <Formatos formatos={formatos} className="mt-1.5" />
      </button>
    </li>
  )
}

export function BadgeFormato({ formato, chico = false }) {
  return (
    <span className={`etiqueta inline-flex items-center border border-metal ${chico ? 'gap-1 px-1.5 py-0.5 text-[0.65rem]' : 'gap-1.5 px-2 py-1 text-xs'}`}>
      <IconoFormato formato={formato} className={chico ? 'size-3.5' : 'size-4'} />
      {singular(formato)}
    </span>
  )
}

// Un deseado con "Cargar", que abre el alta desde ese deseado. children: otra acción (en la lista, quitarlo).
export function FilaDeseado({ deseado, banda, online, children }) {
  return (
    <li className="flex min-h-16 items-center gap-2 border-b border-metal/40 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{deseado.titulo}</p>
        <p className="etiqueta truncate text-xs text-suave">
          {[banda?.nombre, deseado.formato && singular(deseado.formato)].filter(Boolean).join(' · ')}
        </p>
      </div>
      <Boton variante="secundario" className="px-3" disabled={!online} onClick={() => navegar(rutaCargar(deseado, banda))}>
        Cargar
      </Boton>
      {children}
    </li>
  )
}
