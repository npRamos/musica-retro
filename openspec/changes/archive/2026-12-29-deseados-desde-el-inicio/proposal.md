## Why

**#29.** La lista de deseados se consulta al comprar, pero está en Ajustes, debajo del tema y los géneros. No es una configuración: tiene que abrirse desde la pantalla principal.

## What Changes

- El encabezado del inicio suma el botón **«Lista de deseados»** (el corazón), entre sortear y Ajustes. La lista se abre con **un toque**.
- La entrada de **Ajustes se saca**: no quedan dos caminos a lo mismo.
- **Atrás** desde la lista vuelve a la pantalla desde donde se abrió. Si la app se abrió directo en la lista, va al inicio y no a Ajustes.

La cantidad de deseados deja de verse antes de entrar: la lista ya la muestra arriba.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `deseados`: la lista se abre desde la pantalla principal, no desde Ajustes.
- `consulta`: el encabezado principal suma la lista de deseados, y la jerarquía de pantallas la ubica debajo del inicio.

## Impact

- **`src/pantallas/Inicio.jsx`:** el botón nuevo.
- **`src/pantallas/Ajustes.jsx`:** sale la entrada.
- **`src/pantallas/Deseados.jsx` y `src/App.jsx`:** la pantalla de arriba pasa a ser el inicio.
- **Sin migración ni dependencias nuevas.**
