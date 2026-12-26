## Why

**#27 · Editar nombre de disco no busca de nuevo.** Si un disco se cargó con el nombre mal, al corregirlo no se buscan sus datos. Hoy hay que guardar y entrar a "Completar desde MusicBrainz", que no se descubre fácil, o borrar el disco y cargarlo de nuevo.

## What Changes

- Al cambiar la banda o el nombre en la edición, aparecen las **sugerencias de MusicBrainz**, como en el alta.
- Al elegir una, se precargan **año, edición, temas e imágenes**. Sin elegir, se guarda lo escrito, como hoy.
- Las imágenes llenan los lugares vacíos. Si ya hay una, se **ofrece reemplazarla**.
- Los temas del disco anterior **no quedan mezclados** con los datos del nuevo.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `musicbrainz`: búsqueda desde la edición de un disco.

## Impact

- **`src/pantallas/FormDisco.jsx`:** búsqueda en la edición y opción de reemplazar imágenes.
- **`src/lib/catalogoContexto.jsx`:** `actualizarDisco` guarda los datos de MusicBrainz y enlaza la banda.
- **`src/lib/musicbrainz.js`:** qué columnas cambian al editar, con tests.
- **Sin migración.** "Completar desde MusicBrainz" sigue como está.
