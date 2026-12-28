## Why

**#36 · Los resultados no se ven desde el primero.** Si la lista del inicio está desplazada y se escribe en el buscador, la pantalla queda a la misma altura y los primeros resultados quedan arriba, fuera de la vista. Parece que lo buscado no está.

## What Changes

- Al escribir o cambiar la búsqueda, la pantalla va al **primer resultado**, también en la vista estante.
- Lo mismo al pasar a otra pestaña con una búsqueda escrita.
- Al limpiar la búsqueda, la lista **vuelve a donde estaba** antes de buscar.
- Al abrir un disco desde los resultados y volver, se conserva la posición, como hasta ahora.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`: se define en qué posición quedan los resultados al buscar y la lista al limpiar la búsqueda.

## Impact

- **`src/pantallas/Inicio.jsx`:** la posición al cambiar la búsqueda y al limpiarla.
- **Sin cambios de base ni de dependencias.**
