import { useState } from 'react'
import { flushSync } from 'react-dom'
import { CampoBanda, CampoDisco } from '../componentes/Formulario.jsx'
import { IconoFormato } from '../componentes/Iconos.jsx'
import { useSalirSinGuardar } from '../componentes/SalirSinGuardar.jsx'
import { Boton, Encabezado, Segmentado } from '../componentes/ui.jsx'
import { hayCambios } from '../lib/cambios.js'
import { useCatalogo } from '../lib/catalogoContexto.jsx'
import { motivoParaNoAgregar } from '../lib/deseados.js'
import { mensajeError } from '../lib/errores.js'
import { ORDEN, etiquetaDe } from '../lib/formatos.js'
import { irAlPrimerError } from '../lib/primerError.js'
import { volver } from '../lib/router.js'
import { formatearTitulo, normalizar } from '../lib/texto.js'

const CUALQUIERA = 'cualquiera'
const OPCIONES_FORMATO = [
  { valor: CUALQUIERA, texto: 'Cualquiera' },
  ...ORDEN.map((f) => ({ valor: f, texto: etiquetaDe(f), icono: <IconoFormato formato={f} /> })),
]
const MOTIVOS = { 'ya-lo-tenes': 'Ya lo tenés', 'ya-esta': 'Ya está en deseados' }

// Agregar un disco a la lista de deseados. El formato es opcional: si se sabe en cuál se quiere, se elige.
export default function FormDeseado({ bandaInicial = '' }) {
  const { bandas, discos, deseados, online, agregarDeseado } = useCatalogo()
  const [banda, setBanda] = useState(bandaInicial)
  const [titulo, setTitulo] = useState('')
  const [formato, setFormato] = useState(CUALQUIERA)
  const [artistaMb, setArtistaMb] = useState(null) // artista elegido para una banda que no está en el catálogo
  const [discoMb, setDiscoMb] = useState(null)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const bandaLocal = bandas.find((b) => b.nombre_norm === normalizar(banda))
  const artistaElegido = artistaMb && normalizar(artistaMb.nombre) === normalizar(banda) ? artistaMb : null
  const artista = bandaLocal?.mbid ?? artistaElegido?.id ?? null

  const actual = { banda, titulo, formato, disco: discoMb?.id ?? null }
  const [alAbrir] = useState(actual)
  const { pregunta, soltar } = useSalirSinGuardar(hayCambios(alAbrir, actual))

  const cambiarBanda = (texto) => {
    setBanda(texto)
    setDiscoMb(null)
  }
  // Escribir otro título suelta el disco elegido.
  const cambiarTitulo = (texto) => {
    setTitulo(texto)
    if (discoMb && normalizar(texto) !== normalizar(formatearTitulo(discoMb.titulo))) setDiscoMb(null)
  }
  const elegirDisco = (d) => {
    setDiscoMb(d)
    if (d) setTitulo(formatearTitulo(d.titulo))
  }

  const guardar = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (!banda.trim()) e.banda = 'Falta la banda'
    if (!titulo.trim()) e.titulo = 'Falta el disco'
    // Se dibujan ya: el foco va al primero en cada intento, también si el error es el mismo.
    flushSync(() => setErrores(e))
    if (Object.keys(e).length) return irAlPrimerError(ev.currentTarget)

    const elegido = formato === CUALQUIERA ? null : formato
    setErrorGeneral(null)
    const motivo = motivoParaNoAgregar({ bandaId: bandaLocal?.id ?? null, titulo, formato: elegido }, discos, deseados)
    if (motivo) {
      setErrorGeneral(MOTIVOS[motivo])
      return
    }

    setGuardando(true)
    try {
      const r = await agregarDeseado({
        banda,
        bandaTalCual: Boolean(artistaElegido && !bandaLocal),
        titulo,
        formato: elegido,
        anio: discoMb?.anio ?? null,
        mb_release_group: discoMb?.id ?? null,
        mbid: artista ?? discoMb?.artista?.id ?? null,
      })
      if (r.estado === 'repetido') setErrorGeneral(MOTIVOS['ya-esta'])
      else {
        soltar()
        volver('deseados')
      }
    } catch (err) {
      setErrorGeneral(mensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <Encabezado titulo="Agregar a deseados" display={false} atras="deseados" />
      <form onSubmit={guardar} className="mx-auto max-w-md space-y-7 px-5 pt-6 pb-16" noValidate>
        <CampoBanda
          valor={banda}
          onChange={cambiarBanda}
          onElegirMb={setArtistaMb}
          enlazada={Boolean(artistaElegido)}
          conMusicbrainz={online}
          error={errores.banda}
          autoFocus={!bandaInicial}
        />
        <CampoDisco valor={titulo} onChange={cambiarTitulo} onElegir={elegirDisco} banda={banda} artista={artista} conMusicbrainz={online} error={errores.titulo} />
        <div>
          <Segmentado etiqueta="Formato" opciones={OPCIONES_FORMATO} valor={formato} onChange={setFormato} compacto={OPCIONES_FORMATO.length > 3} />
          <p className="mt-2 text-sm font-light text-suave">{formato === CUALQUIERA ? 'Sirve en cualquier formato.' : 'Solo se resuelve al cargarlo en este formato.'}</p>
        </div>
        {errorGeneral && (
          <p role="alert" className="text-sm text-acento-texto">
            {errorGeneral}
          </p>
        )}
        <Boton type="submit" className="w-full" disabled={guardando || !online}>
          {!online ? 'Sin conexión' : guardando ? 'Guardando…' : 'Guardar'}
        </Boton>
      </form>

      {pregunta}
    </>
  )
}
