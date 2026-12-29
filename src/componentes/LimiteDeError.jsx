import { Component, useState } from 'react'
import { borrarTodo } from '../lib/almacen.js'
import { restablecerLista } from '../lib/preferencias.js'
import { Boton } from './ui.jsx'

// Límite de error: si lo de adentro falla al dibujarse, muestra alFallar en su lugar en vez de desmontar toda la app.
// clave: al cambiar, vuelve a intentar (por ejemplo, otro estante). El error queda en la consola.
export class LimiteDeError extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Falla al dibujar:', error, info?.componentStack)
  }

  componentDidUpdate(previas) {
    if (this.state.error && previas.clave !== this.props.clave) this.setState({ error: null })
  }

  render() {
    return this.state.error ? this.props.alFallar : this.props.children
  }
}

// Recargar sola no alcanza: la ruta del hash y las preferencias sobreviven y pueden volver a fallar. Va al inicio y recarga.
function irAlInicio() {
  history.replaceState(null, '', `${location.pathname}${location.search}#/`)
  location.reload()
}

// Aviso de la raíz: reemplaza a toda la app, así que no usa contextos, capas ni el router; solo botones y el tema.
export function FallaDeLaApp() {
  const [confirmando, setConfirmando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const sinRed = globalThis.navigator?.onLine === false

  const volverAlInicio = () => {
    restablecerLista()
    irAlInicio()
  }
  const borrar = async () => {
    setBorrando(true)
    await borrarTodo()
    irAlInicio()
  }

  return (
    <main role="alert" className="grid min-h-dvh place-items-center fondo-luz px-6 py-16 text-center text-texto">
      <div className="flex w-full max-w-sm flex-col items-stretch gap-3">
        <p className="etiqueta text-lg tracking-[0.08em]">Algo falló</p>
        <p className="mb-4 font-light text-suave">
          La app no pudo mostrar esta pantalla. Volvé al inicio y, si sigue fallando, borrá los datos guardados en este dispositivo.
        </p>
        {confirmando ? (
          <>
            <p className="font-light text-suave">
              Se borran las preferencias, la copia del catálogo y las imágenes guardadas. La sesión sigue iniciada y el catálogo se vuelve a bajar.
              {sinRed && ' Ahora no hay conexión: el catálogo no se va a ver hasta que vuelva la señal.'}
            </p>
            <Boton variante="peligro" disabled={borrando} onClick={borrar}>
              {borrando ? 'Borrando…' : 'Sí, borrar'}
            </Boton>
            <Boton variante="fantasma" disabled={borrando} onClick={() => setConfirmando(false)}>
              Cancelar
            </Boton>
          </>
        ) : (
          <>
            <Boton onClick={volverAlInicio}>Volver al inicio</Boton>
            <Boton variante="secundario" onClick={() => setConfirmando(true)}>
              Borrar los datos guardados en este dispositivo
            </Boton>
          </>
        )}
      </div>
    </main>
  )
}
