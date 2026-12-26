## Why

**#24 · Lista de deseados con orden y buscador.** La lista ya sale ordenada por banda y título, pero la pantalla no lo dice, no se puede elegir otro orden y no hay forma de buscar un disco.

## What Changes

- **Buscador** por disco o banda, sin importar mayúsculas ni tildes.
- **Orden** a elección: Banda (por defecto), Disco (A-Z) o Agregados recientemente. Se recuerda en el dispositivo.
- La pantalla muestra **cuántos deseados se ven y con qué orden**.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `deseados`: buscador y orden de la lista.

## Impact

- **`src/lib/deseados.js`:** filtrar y ordenar, con tests.
- **`src/pantallas/Deseados.jsx`:** buscador y selector de orden.
- **`src/componentes/ui.jsx` e `Inicio.jsx`:** el campo de búsqueda pasa a ser un componente compartido.
- **`src/lib/preferencias.js`:** `ordenDeseados`.
- **Sin migración.**
