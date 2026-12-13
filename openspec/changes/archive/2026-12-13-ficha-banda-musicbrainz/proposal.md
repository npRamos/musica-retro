## Why

**#18 · Ficha de banda: datos de MusicBrainz.** La ficha de la banda muestra imagen, géneros y discos, pero no dice nada de la banda en sí: de dónde es, cuándo estuvo activa ni quiénes la forman. MusicBrainz tiene esos datos para las bandas enlazadas (`mbid`). Como son datos comunitarios, a veces vienen incompletos o equivocados, y hay que poder corregirlos dentro de la app.

## What Changes

- **Datos nuevos en la ficha:** tipo (grupo, solista, orquesta…), origen (ciudad y país), años de actividad e integrantes con sus instrumentos y años.
- **Se guardan en la base**, en la fila de la banda. Así se ven sin conexión y son los mismos para todos los miembros del catálogo. Los integrantes van en una sección plegable, para no empujar los discos hacia abajo.
- **Cuándo se traen:** al abrir la ficha con conexión, si la banda está enlazada y todavía no los tiene, en segundo plano. También al enlazar la banda. No hay una carga masiva de todas las bandas.
- **"Actualizar"** vuelve a pedirlos. Al pie se ve de dónde vienen y cuándo se trajeron.
- **Correcciones dentro de la app**, en "Editar banda": se puede cambiar cualquiera de esos datos. Lo corregido se guarda aparte y **gana sobre MusicBrainz**, así que "Actualizar" no lo pisa. Cada dato corregido se puede devolver al valor de MusicBrainz.
- Una banda **sin enlazar** también puede cargar estos datos a mano, con la misma pantalla.
- Si la banda se enlaza a **otro artista**, los datos traídos se descartan y se piden de nuevo. Las correcciones se conservan.
- Al **unir dos bandas**, la que queda conserva sus datos y completa lo que le falte con los de la otra.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `musicbrainz`: se agrega "Datos de la banda desde MusicBrainz".
- `consulta`: se agrega "Datos de la banda en la ficha".
- `catalogo`: se agrega "Corregir los datos de una banda".

## Impact

- **Migración nueva:** columnas `mb_datos jsonb`, `mb_datos_en timestamptz` y `correcciones jsonb` en `bandas`. Un trigger que limpia `mb_datos` cuando cambia `mbid`. `fusionar_bandas` se redefine para combinar los datos.
- **`src/lib/musicbrainz.js`:** `datosDeArtista(mbid)` con un solo pedido (`artist/{mbid}?inc=artist-rels`) y su simplificación. Con tests sobre respuestas guardadas.
- **`src/lib/bandaDatos.js` (nuevo):** combinar `mb_datos` con `correcciones`, armar los textos ("Grupo · Buenos Aires, Argentina · 1982–1997") y agrupar integrantes. Con tests.
- **`src/lib/catalogoContexto.jsx`:** sumar las columnas al `select`, traer los datos en segundo plano y guardar correcciones.
- **`src/pantallas/Banda.jsx`:** línea de datos en la cabecera, sección plegable de integrantes y pie con la fuente y "Actualizar".
- **`src/pantallas/EditarBanda.jsx`:** sección "Datos de la banda" con los campos corregibles.
