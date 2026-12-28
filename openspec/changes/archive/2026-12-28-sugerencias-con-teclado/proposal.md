## Why

**#31.** Las sugerencias de los campos Banda y Disco solo se eligen con el dedo o el mouse. Las flechas no hacen nada, y con Tab la lista se cierra antes de poder elegir. Quien usa teclado o lector de pantalla no puede traer datos de MusicBrainz ni elegir una banda del catálogo.

## What Changes

- Las **flechas** recorren las sugerencias, **Enter** elige la marcada y **Escape** cierra la lista.
- La sugerencia marcada **se ve** y la **anuncia el lector de pantalla**.
- **Tab** pasa al campo siguiente sin elegir.
- Elegir con el dedo o el mouse, y Enter sin nada marcado, **siguen igual**.

Vale donde se usan esos campos: el alta y la edición de un disco, los deseados y el nombre al editar una banda.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `catalogo`: requisito nuevo sobre elegir sugerencias de banda y disco con el teclado.

## Impact

- **`src/lib/sugerencias.js`:** cálculo de la opción siguiente, con tests, y el hook que maneja las teclas.
- **`src/componentes/Formulario.jsx`:** `CampoBanda`, `CampoDisco` y la lista que comparten.
- **`Generos.jsx`:** usa la misma lista, así que hay que comprobar que siga igual. Sus flechas quedan fuera de #31.
- **Sin migración ni dependencias nuevas.**
