## Why

**#21 · Agregar el formato cassette.** La colección sumó un cassette y la app solo acepta vinilos y CDs. Por un solo cassette no tiene sentido una pestaña propia, y no se espera que aparezcan muchos formatos más. Además, hoy "vinilo y CD" está escrito en muchos lugares por separado (base, pestañas, ruta, estados, importación, estante, batea, sorteo, exportación) y en varios se da por hecho que hay exactamente dos formatos ("en los dos", "el otro formato").

## What Changes

- **Nuevo formato `cassette`** en la base y en toda la app: alta, edición, detalle, ficha de banda, deseados, sorteo, importación, exportación, MusicBrainz, estante, batea e imagen para compartir.
- **Pestañas: Vinilos · CDs · Otros.** El cassette va en "Otros", y ahí mismo irían formatos futuros. "Otros" solo aparece si hay al menos un disco de esos formatos. En "Otros", cada disco muestra su formato.
- **Ficha de la banda:** el selector muestra Todos y solo los formatos que tiene la banda (por ejemplo, Todos · Vinilos · Cassettes). "En los dos" pasa a "en más de un formato".
- **"También en …"** del detalle ofrece un acceso por cada otro formato en que se tiene el título.
- **Buscador:** "También lo tenés en …" se ofrece por cada otra pestaña con coincidencias.
- **Estados del cassette:** Cinta enredada, Caja rota, Sin caja y Sin carátula.
- **Importar:** acepta `cassette`, `casete`, `k7` y `cas`. `c` sigue siendo CD.
- **Sorteo y exportación:** suman la opción "Cassettes", solo si hay alguno.
- **Dibujos propios:** ícono, lomo del estante (más bajo que el CD), cassette que asoma de la caja en la batea y en la imagen para compartir.
- **La tapa sigue siendo cuadrada,** como en los otros formatos.
- **Refactor previo, sin cambios visibles:** un registro único de formatos (`src/lib/formatos.js`) reemplaza las constantes repetidas. La lógica que supone dos formatos pasa a funcionar con N.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`:
  - "Pestañas por formato" suma "Otros".
  - "Pantalla de banda" usa un selector con los formatos de la banda.
  - "Buscador" avisa por cada otra pestaña con coincidencias.
  - "Mismo disco en el otro formato" ofrece un acceso por cada formato.
- `catalogo`:
  - "Alta de disco" suma el formato cassette.
  - "Estado del disco" suma las etiquetas del cassette.
- `identidad-visual`: "Identificación visual del formato" suma el ícono del cassette.
- `importacion`: "Formato tolerante" suma las abreviaturas del cassette.
- `exportacion`: "Descargar el catálogo como planilla" suma el alcance Cassettes.
- `estante`: "Lomos" define el lomo del cassette.
- `sorteo`:
  - "Filtros del sorteo" suma Cassettes.
  - "Sortear un disco" y "Animación de la batea" muestran el cassette que asoma.
- `musicbrainz`: "Elección automática de la edición" reconoce las ediciones en cassette.

## Impact

- **Migración:** `alter type formato_disco add value 'cassette'`. El check `discos_estado_valores` suma `cinta_enredada` y `sin_caratula`. Las funciones (`agregar_disco`, `importar_discos`, `fusionar_bandas`) ya usan el enum y no cambian.
- **`src/lib/formatos.js` (nuevo):** registro de formatos y pestañas. Con tests.
- **Usan el registro:** `catalogo.js`, `router.js`, `estado.js`, `importar.js`, `exportar.js`, `sorteo.js`, `discografia.js`, `estante.js`, `preferencias.js`.
- **Pantallas y componentes:** `Inicio.jsx` (pestañas y buscador), `Banda.jsx`, `Disco.jsx`, `FormDisco.jsx`, `FormDeseado.jsx`, `Sorteo.jsx`, `Importar.jsx`, `Ajustes.jsx` (exportar), `Tarjetas.jsx`, `Iconos.jsx`, `Estante.jsx`, `Batea.jsx`, `Estado.jsx`, `imagenCompartir.js`.
- **Depende de `sorteo-filtros-por-visita`:** el requisito "Filtros del sorteo" de este change parte del texto de ese. Hay que archivar primero aquel.
