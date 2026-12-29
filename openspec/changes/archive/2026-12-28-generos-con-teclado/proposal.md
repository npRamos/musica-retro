## Why

**#45.** En «Agregar género», las sugerencias solo se eligen con el dedo o el mouse. Con el teclado solo se puede agregar el texto escrito. Banda y Disco ya se eligen con las flechas desde #31, y este campo usa la misma lista.

## What Changes

- Las **flechas** recorren las sugerencias, **Enter** agrega la marcada y **Escape** cierra la lista.
- La sugerencia marcada **se ve** y la **anuncia el lector de pantalla**.
- **Enter sin nada marcado** sigue agregando lo escrito, sin guardar el formulario.
- Elegir con el dedo o el mouse **sigue igual**.

Vale en los dos lugares donde está el campo: «Completar géneros» y la edición de una banda.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `generos`: requisito nuevo sobre elegir géneros sugeridos con el teclado.

## Impact

- **`src/componentes/Generos.jsx`:** `EditorGeneros` usa `useTecladoSugerencias`, que ya existe.
- **Sin migración ni dependencias nuevas.** Banda y Disco no cambian.
