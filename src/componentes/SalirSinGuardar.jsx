import { useEffect, useRef, useState } from 'react'
import { ponerGuardia, quitarGuardia, seguirEnElFormulario } from '../lib/router.js'
import { Boton, Dialogo } from './ui.jsx'

// Pregunta antes de salir de un formulario con cambios (hay). alPreguntar cierra las capas que tenga abiertas la
// pantalla: la pregunta las reemplaza. Devuelve { pregunta, soltar }: soltar deja salir, y va antes de navegar al guardar.
export function useSalirSinGuardar(hay, alPreguntar) {
  const [salida, setSalida] = useState(null) // { continuar }
  const soltada = useRef(false)
  const cerrarCapas = useRef(alPreguntar)
  useEffect(() => {
    cerrarCapas.current = alPreguntar
  })

  useEffect(() => {
    if (!hay || soltada.current) return
    const quitar = ponerGuardia((continuar) => {
      cerrarCapas.current?.()
      setSalida({ continuar })
    })
    // Al recargar o cerrar la pestaña pregunta el navegador, con su texto.
    const alDescargar = (e) => !soltada.current && e.preventDefault()
    addEventListener('beforeunload', alDescargar)
    return () => {
      quitar()
      removeEventListener('beforeunload', alDescargar)
    }
  }, [hay])

  const soltar = () => {
    soltada.current = true
    quitarGuardia()
  }
  const seguir = () => {
    seguirEnElFormulario()
    setSalida(null)
  }
  const salir = () => {
    soltar()
    setSalida(null)
    salida.continuar()
  }

  const pregunta = salida && (
    <Dialogo
      titulo="¿Salir sin guardar?"
      alCerrar={seguir}
      acciones={
        <>
          <Boton variante="fantasma" onClick={seguir}>
            Seguir editando
          </Boton>
          <Boton variante="peligro" onClick={salir}>
            Salir sin guardar
          </Boton>
        </>
      }
    >
      Se pierde lo que cambiaste.
    </Dialogo>
  )
  return { pregunta, soltar }
}
