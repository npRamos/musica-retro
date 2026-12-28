import { useEffect, useLayoutEffect, useState } from 'react'
import { EsperaDelCatalogo } from './componentes/PrimeraCarga.jsx'
import { Encabezado, Vacio } from './componentes/ui.jsx'
import { CatalogoProvider, useCatalogo } from './lib/catalogoContexto.jsx'
import { pestanaDeSlug } from './lib/formatos.js'
import { cambiarPreferencia, usePreferencias } from './lib/preferencias.js'
import { posiciones, useRuta } from './lib/router.js'
import { configurado, supabase, vinoDeRecuperacion } from './lib/supabase.js'
import Ajustes from './pantallas/Ajustes.jsx'
import Banda from './pantallas/Banda.jsx'
import { CambiarClave, NuevaClave } from './pantallas/Clave.jsx'
import Completar from './pantallas/Completar.jsx'
import CompletarGeneros from './pantallas/CompletarGeneros.jsx'
import Deseados from './pantallas/Deseados.jsx'
import Disco from './pantallas/Disco.jsx'
import EditarBanda from './pantallas/EditarBanda.jsx'
import Estados from './pantallas/Estados.jsx'
import FormDeseado from './pantallas/FormDeseado.jsx'
import FormDisco from './pantallas/FormDisco.jsx'
import Importar from './pantallas/Importar.jsx'
import Inicio from './pantallas/Inicio.jsx'
import Login from './pantallas/Login.jsx'
import Sorteo from './pantallas/Sorteo.jsx'

export default function App() {
  const [sesion, setSesion] = useState(undefined)
  const [recuperando, setRecuperando] = useState(vinoDeRecuperacion)

  useEffect(() => {
    if (!configurado) return
    // getSession lee la sesión guardada: funciona también sin conexión.
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    const { data } = supabase.auth.onAuthStateChange((evento, nueva) => {
      setSesion(nueva)
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // El acento elegido viaja con la cuenta entre dispositivos.
  const acentoCuenta = sesion?.user?.user_metadata?.acento
  useEffect(() => {
    if (acentoCuenta) cambiarPreferencia('acento', acentoCuenta, { sincronizar: false })
  }, [acentoCuenta])

  if (!configurado) {
    return (
      <Vacio titulo="Falta configurar Supabase">
        Copiá <code>.env.example</code> como <code>.env.local</code> y completá la URL y la clave del proyecto.
      </Vacio>
    )
  }
  if (sesion === undefined) return null
  if (!sesion) return <Login />
  if (recuperando) return <NuevaClave alTerminar={() => setRecuperando(false)} />

  return (
    <CatalogoProvider key={sesion.user.id} sesion={sesion}>
      <Rutas mail={sesion.user.email} />
    </CatalogoProvider>
  )
}

// El encabezado de las pantallas que dependen del catálogo, mientras se espera la primera carga. El inicio y Ajustes
// resuelven la espera ellos; null: no espera.
function encabezadoDeEspera(primera, segunda, tercera) {
  if (segunda === 'banda') return { titulo: 'Banda', atras: primera }
  if (primera === 'banda') return { titulo: 'Editar banda', atras: '' }
  if (primera === 'disco') return { titulo: { editar: 'Editar disco', completar: 'Completar' }[tercera] ?? 'Detalle', atras: tercera ? `disco/${segunda}` : '' }
  if (primera === 'completar') return { titulo: 'Pendientes', atras: 'ajustes' }
  if (primera === 'sorteo') return { titulo: 'Sorteo', atras: '' }
  if (primera === 'generos') return { titulo: 'Géneros', atras: 'ajustes' }
  if (primera === 'agregar') return { titulo: 'Agregar disco', atras: '' }
  if (primera === 'deseados') return { titulo: segunda ? 'Agregar a deseados' : 'Lista de deseados', atras: segunda ? 'deseados' : 'ajustes', display: false }
  if (primera === 'estados') return { titulo: 'Discos con estado', atras: 'ajustes', display: false }
  if (primera === 'importar') return { titulo: 'Importar', atras: 'ajustes' }
  return null
}

function Rutas({ mail }) {
  const { partes, consulta } = useRuta()
  const [prefs] = usePreferencias()
  const { discosPorId, error, miembro, carga } = useCatalogo()
  const [busqueda, setBusqueda] = useState('')
  const [primera, segunda, tercera] = partes
  // La pestaña de la ruta (#/vinilos, #/otros/banda/:id). La preferencia `formato` guarda la última pestaña.
  const pestanaDeRuta = pestanaDeSlug(primera)

  useEffect(() => {
    if (pestanaDeRuta) cambiarPreferencia('formato', pestanaDeRuta)
  }, [pestanaDeRuta])

  // Al volver a una pantalla, recupera la posición de scroll que tenía.
  const claveRuta = partes.join('/')
  useLayoutEffect(() => {
    scrollTo(0, posiciones.get(claveRuta) ?? 0)
    return () => posiciones.set(claveRuta, scrollY)
  }, [claveRuta])

  const espera = carga === 'listo' ? null : encabezadoDeEspera(primera, segunda, tercera)

  let pantalla
  if (!primera || (pestanaDeRuta && !segunda)) {
    pantalla = <Inicio pestana={pestanaDeRuta ?? prefs.formato} busqueda={busqueda} setBusqueda={setBusqueda} />
  } else if (espera) {
    pantalla = (
      <>
        <Encabezado {...espera} />
        <EsperaDelCatalogo />
      </>
    )
  } else if (pestanaDeRuta && segunda === 'banda') {
    pantalla = <Banda key={tercera} id={tercera} pestana={pestanaDeRuta} ver={consulta.get('ver')} />
  } else if (primera === 'banda' && tercera === 'editar') {
    pantalla = <EditarBanda key={segunda} id={segunda} />
  } else if (primera === 'disco' && tercera === 'editar') {
    const disco = discosPorId.get(segunda)
    pantalla = disco ? (
      <FormDisco key={segunda} disco={disco} />
    ) : (
      <>
        <Encabezado titulo="Editar disco" atras="" />
        <Vacio titulo="No encontramos ese disco" />
      </>
    )
  } else if (primera === 'disco' && tercera === 'completar') {
    pantalla = <Completar key={segunda} id={segunda} />
  } else if (primera === 'disco') {
    pantalla = <Disco key={segunda} id={segunda} />
  } else if (primera === 'completar') {
    pantalla = <Completar />
  } else if (primera === 'sorteo') {
    pantalla = <Sorteo />
  } else if (primera === 'generos') {
    pantalla = <CompletarGeneros />
  } else if (primera === 'agregar') {
    const inicial = { banda: consulta.get('banda') ?? '', titulo: consulta.get('titulo') ?? '', formato: consulta.get('formato'), deseado: consulta.get('deseado') }
    pantalla = <FormDisco key={consulta.toString()} inicial={inicial} />
  } else if (primera === 'deseados' && segunda === 'agregar') {
    pantalla = <FormDeseado key={consulta.toString()} bandaInicial={consulta.get('banda') ?? ''} />
  } else if (primera === 'deseados') {
    pantalla = <Deseados />
  } else if (primera === 'estados') {
    pantalla = <Estados consulta={consulta} />
  } else if (primera === 'importar') {
    pantalla = <Importar />
  } else if (primera === 'ajustes' && segunda === 'clave') {
    pantalla = <CambiarClave />
  } else if (primera === 'ajustes') {
    pantalla = <Ajustes mail={mail} />
  } else {
    pantalla = <Inicio pestana={prefs.formato} busqueda={busqueda} setBusqueda={setBusqueda} />
  }

  return (
    <>
      {miembro === false && (
        <p role="alert" className="border-b border-metal/50 px-4 py-2 text-center text-sm text-acento-texto">
          Tu cuenta todavía no está habilitada en el catálogo compartido. Hay que sumarla a los miembros en Supabase.
        </p>
      )}
      {/* Sin una copia, el motivo lo dice la pantalla. */}
      {error && carga === 'listo' && (
        <p role="alert" className="border-b border-metal/50 px-4 py-2 text-center text-sm text-acento-texto">
          No se pudo sincronizar: {error}
        </p>
      )}
      {pantalla}
    </>
  )
}
