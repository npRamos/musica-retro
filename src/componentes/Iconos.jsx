// Íconos de línea propios (trazo 1.5px), heredan el color del texto.
function Icono({ children, className = 'size-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  )
}

export const IconoVinilo = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="6.2" strokeOpacity="0.45" />
    <circle cx="12" cy="12" r="2.6" />
    <circle cx="12" cy="12" r="0.4" fill="currentColor" />
  </Icono>
)

export const IconoCd = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M6.8 9.2a6 6 0 0 1 3.4-3.1" />
    <path d="M17.2 14.8a6 6 0 0 1-3.4 3.1" strokeOpacity="0.5" />
  </Icono>
)

// Cassette de frente: la carcasa, la ventanita con los dos carretes y la base de la cinta.
export const IconoCassette = (p) => (
  <Icono {...p}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="1.8" />
    <rect x="6.5" y="8.8" width="11" height="4.8" rx="2.4" strokeOpacity="0.45" />
    <circle cx="9" cy="11.2" r="1.1" />
    <circle cx="15" cy="11.2" r="1.1" />
    <path d="M7 18.5l1.2-2.5h7.6l1.2 2.5" />
  </Icono>
)

// El ícono de cada formato del registro (lib/formatos.js).
const ICONOS = { vinilo: IconoVinilo, cd: IconoCd, cassette: IconoCassette }
export const IconoFormato = ({ formato, ...p }) => {
  const Dibujo = ICONOS[formato] ?? IconoCd
  return <Dibujo {...p} />
}

export const IconoBuscar = (p) => (
  <Icono {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.8-4.8" />
  </Icono>
)

export const IconoMas = (p) => (
  <Icono {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icono>
)

export const IconoAtras = (p) => (
  <Icono {...p}>
    <path d="m15 5-7 7 7 7" />
  </Icono>
)

export const IconoSiguiente = (p) => (
  <Icono {...p}>
    <path d="m9 5 7 7-7 7" />
  </Icono>
)

export const IconoGrilla = (p) => (
  <Icono {...p}>
    <rect x="4" y="4" width="6.5" height="6.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" />
  </Icono>
)

export const IconoLista = (p) => (
  <Icono {...p}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <path d="M4 6h1M4 12h1M4 18h1" />
  </Icono>
)

// Lomos en una repisa: tres derechos y uno apoyado.
export const IconoEstante = (p) => (
  <Icono {...p}>
    <path d="M3 20h18" />
    <path d="M5 20V6h3v14M9.5 20V8h3v12" />
    <path d="m14 9.3 2.9-.8 3.1 11.5" />
  </Icono>
)

export const IconoOrden = (p) => (
  <Icono {...p}>
    <path d="M7 4v16M3.5 7.5 7 4l3.5 3.5" />
    <path d="M17 20V4M13.5 16.5 17 20l3.5-3.5" />
  </Icono>
)

export const IconoDado = (p) => (
  <Icono {...p}>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <circle cx="8.5" cy="8.5" r="0.9" fill="currentColor" />
    <circle cx="15.5" cy="8.5" r="0.9" fill="currentColor" />
    <circle cx="12" cy="12" r="0.9" fill="currentColor" />
    <circle cx="8.5" cy="15.5" r="0.9" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="0.9" fill="currentColor" />
  </Icono>
)

export const IconoSonido = (p) => (
  <Icono {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </Icono>
)

export const IconoSilencio = (p) => (
  <Icono {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
  </Icono>
)

export const IconoAjustes = (p) => (
  <Icono {...p}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </Icono>
)

export const IconoEditar = (p) => (
  <Icono {...p}>
    <path d="M14.5 5.5 18.5 9.5" />
    <path d="M4 20l1-5L16 4l4 4L9 19z" />
  </Icono>
)

export const IconoBorrar = (p) => (
  <Icono {...p}>
    <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />
  </Icono>
)

export const IconoRegalo = (p) => (
  <Icono {...p}>
    <path d="M4 8.5h16v3.5H4zM5.5 12v8h13v-8M12 8.5V20M12 8.5C9.5 8.5 7.5 7.5 7.5 5.8S10.8 3.8 12 8.5c1.2-4.7 4.5-4.4 4.5-2.7S14.5 8.5 12 8.5" />
  </Icono>
)

export const IconoCamara = (p) => (
  <Icono {...p}>
    <path d="M3.5 8h4l1.8-2.5h5.4L16.5 8h4v11h-17z" />
    <circle cx="12" cy="13.2" r="3.4" />
  </Icono>
)

export const IconoGaleria = (p) => (
  <Icono {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" />
    <path d="m3.5 16 5-5 4 4 2.5-2.5 5.5 5.5" />
    <circle cx="15.5" cy="9" r="1.4" />
  </Icono>
)

export const IconoSpotify = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M7.2 9.4c3.3-1 6.8-.7 9.8.9" />
    <path d="M7.8 12.4c2.7-.8 5.5-.5 7.9.8" />
    <path d="M8.4 15.2c2.1-.6 4.2-.4 6 .6" />
  </Icono>
)

// Esquinas hacia afuera: pantalla completa; hacia adentro: salir.
export const IconoPantallaCompleta = (p) => (
  <Icono {...p}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </Icono>
)

export const IconoSalirPantallaCompleta = (p) => (
  <Icono {...p}>
    <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
  </Icono>
)

export const IconoCerrar = (p) => (
  <Icono {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icono>
)

export const IconoEtiqueta = (p) => (
  <Icono {...p}>
    <path d="M4 4h7.5l8.5 8.5-7.5 7.5L4 11.5z" />
    <circle cx="8.5" cy="8.5" r="1.3" />
  </Icono>
)

export const IconoImportar = (p) => (
  <Icono {...p}>
    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
    <path d="M4.5 15.5V20h15v-4.5" />
  </Icono>
)

export const IconoSalir = (p) => (
  <Icono {...p}>
    <path d="M10 4.5H4.5v15H10" />
    <path d="M14.5 8 18.5 12l-4 4M18.5 12H9" />
  </Icono>
)

export const IconoDeseado = (p) => (
  <Icono {...p}>
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />
  </Icono>
)

export const IconoEstado = (p) => (
  <Icono {...p}>
    <path d="M12 4 2.8 20h18.4L12 4Z" />
    <path d="M12 10v5M12 17.6v.1" />
  </Icono>
)

export const IconoCompartir = (p) => (
  <Icono {...p}>
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="17.5" cy="6" r="2.5" />
    <circle cx="17.5" cy="18" r="2.5" />
    <path d="m8.3 10.8 7-3.6M8.3 13.2l7 3.6" />
  </Icono>
)

export const IconoCopiar = (p) => (
  <Icono {...p}>
    <rect x="8.5" y="8.5" width="11" height="11" />
    <path d="M15.5 8.5V4.5h-11v11h4" />
  </Icono>
)

export const IconoMensaje = (p) => (
  <Icono {...p}>
    <path d="M4.5 19.5 6 15.6A7.5 7.5 0 1 1 9 18.6z" />
  </Icono>
)

export const IconoPlanilla = (p) => (
  <Icono {...p}>
    <rect x="4.5" y="4.5" width="15" height="15" />
    <path d="M4.5 9.5h15M4.5 14.5h15M10 9.5v10" />
  </Icono>
)
