import { useMemo, useState } from 'react'
import { IconoBorrar, IconoMas, IconoSiguiente } from '../componentes/Iconos.jsx'
import { Boton, BotonCirculo, CampoBuscar, Dialogo, Encabezado, Fab, Hoja, Vacio } from '../componentes/ui.jsx'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { ORDENES_DESEADOS, buscarDeseados, ordenarDeseados, rutaCargar } from '../lib/deseados.js'
import { mensajeError } from '../lib/errores.js'
import { singular } from '../lib/formatos.js'
import { usePreferencias } from '../lib/preferencias.js'
import { navegar } from '../lib/router.js'

const OPCIONES_ORDEN = Object.entries(ORDENES_DESEADOS).map(([valor, texto]) => ({ valor, texto }))

// Los discos que se quieren comprar, compartidos entre los miembros. Sin conexión, solo se consultan.
export default function Deseados() {
  const { deseados, bandasPorId, online, quitarDeseado } = useCatalogo()
  const [{ ordenDeseados: orden }, cambiar] = usePreferencias()
  const [busqueda, setBusqueda] = useState('')
  const [eligiendoOrden, setEligiendoOrden] = useState(false)
  const lista = useMemo(() => ordenarDeseados(buscarDeseados(deseados, bandasPorId, busqueda), bandasPorId, orden), [deseados, bandasPorId, busqueda, orden])
  const buscando = busqueda.trim() !== ''
  const [quitando, setQuitando] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState(null)

  const confirmar = async () => {
    setOcupado(true)
    setError(null)
    try {
      await quitarDeseado(quitando)
    } catch (e) {
      setError(mensajeError(e, 'quitar'))
    } finally {
      setOcupado(false)
      setQuitando(null)
    }
  }

  return (
    <>
      <Encabezado titulo="Lista de deseados" display={false} atras="ajustes" />
      <main className="mx-auto max-w-md px-4 pt-2 pb-28">
        {!online && <p className="py-2 text-center text-sm font-light text-suave">Sin conexión: solo lectura.</p>}
        {error && <p className="py-2 text-center text-sm text-acento-texto">{error}</p>}
        {deseados.length > 0 && (
          <>
            <CampoBuscar etiqueta="Buscar disco o banda" valor={busqueda} onChange={setBusqueda} />
            <button type="button" onClick={() => setEligiendoOrden(true)} className="flex min-h-12 w-full items-center gap-1.5 border-b border-metal/40 text-left">
              <span className="etiqueta truncate text-xs">
                <span className="text-suave">
                  {buscando ? `${lista.length} de ${deseados.length}` : `${deseados.length} ${deseados.length === 1 ? 'disco' : 'discos'}`} ·
                </span>{' '}
                {ORDENES_DESEADOS[orden]}
              </span>
              <IconoSiguiente className="size-4 shrink-0 rotate-90 text-suave" />
            </button>
          </>
        )}
        {lista.length ? (
          <ul>
            {lista.map((d) => {
              const banda = bandasPorId.get(d.banda_id)
              return (
                <li key={d.id} className="flex min-h-16 items-center gap-2 border-b border-metal/40 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.titulo}</p>
                    <p className="etiqueta truncate text-xs text-suave">
                      {[banda?.nombre, d.formato && singular(d.formato)].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <Boton variante="secundario" className="px-3" disabled={!online} onClick={() => navegar(rutaCargar(d, banda))}>
                    Cargar
                  </Boton>
                  <BotonCirculo etiqueta={`Quitar ${d.titulo}`} className="border-transparent" disabled={!online} onClick={() => setQuitando(d)}>
                    <IconoBorrar />
                  </BotonCirculo>
                </li>
              )
            })}
          </ul>
        ) : deseados.length ? (
          <Vacio titulo="No está en la lista">Ningún deseado coincide con “{busqueda.trim()}”.</Vacio>
        ) : (
          <Vacio titulo="La lista está vacía">
            <p>Sumá los discos que querés comprar.</p>
            <Boton className="mt-5" disabled={!online} onClick={() => navegar('deseados/agregar')}>
              <IconoMas /> Agregar uno
            </Boton>
          </Vacio>
        )}
      </main>

      {deseados.length > 0 && (
        <Fab etiqueta={online ? 'Agregar a deseados' : 'Sin conexión'} disabled={!online} onClick={() => navegar('deseados/agregar')}>
          <IconoMas className="size-7" />
        </Fab>
      )}

      {eligiendoOrden && (
        <Hoja
          titulo="Ordenar por"
          opciones={OPCIONES_ORDEN}
          valor={orden}
          onElegir={(v) => {
            cambiar('ordenDeseados', v)
            setEligiendoOrden(false)
          }}
          alCerrar={() => setEligiendoOrden(false)}
        />
      )}

      {quitando && (
        <Dialogo
          titulo="¿Quitar de deseados?"
          alCerrar={() => !ocupado && setQuitando(null)}
          acciones={
            <>
              <Boton variante="fantasma" disabled={ocupado} onClick={() => setQuitando(null)}>
                Cancelar
              </Boton>
              <Boton disabled={ocupado} onClick={confirmar}>
                {ocupado ? 'Quitando…' : 'Quitar'}
              </Boton>
            </>
          }
        >
          “{quitando.titulo}” de {bandasPorId.get(quitando.banda_id)?.nombre} deja de estar en la lista.
        </Dialogo>
      )}
    </>
  )
}
