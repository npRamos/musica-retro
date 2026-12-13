## Why

**#20 · Bug sorteo con filtros.** Los filtros del sorteo (formato y géneros) se guardan en el dispositivo y reaparecen en cada sorteo nuevo. Si los géneros elegidos quedaron detrás de "Ver todos", no se ve que hay un filtro aplicado: se sortea sobre una parte de la colección sin saberlo. Resortear con los mismos filtros está bien, pero al salir del sorteo y volver a entrar tendría que arrancar de cero.

## What Changes

- **Los filtros duran una visita, no se guardan en el dispositivo.** Abrir el sorteo desde la pantalla principal arranca con Todos y sin géneros.
- Mientras se está en el sorteo, los filtros se mantienen al sortear otro, al empezar de nuevo, y al ir al disco, a la banda o a "Completar géneros" y volver. La ronda se conserva igual que hoy.
- **BREAKING (de comportamiento):** se quita el escenario "Recordar filtros" del spec. Las preferencias `sorteoFormato` y `sorteoGeneros` dejan de usarse.
- **Los géneros elegidos se ven siempre:** si uno elegido queda fuera de los primeros 8 chips, se muestra igual, antes de "Ver todos".
- El sonido del sorteo (`sorteoSonido`) se sigue recordando en el dispositivo.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `sorteo`:
  - En "Acceso al sorteo", abrir el sorteo arranca sin filtros.
  - En "Filtros del sorteo", los filtros duran la visita en lugar de recordarse, y los géneros elegidos siempre quedan visibles.

## Impact

- **`src/lib/sorteo.js`:** los filtros de la visita viven en el módulo, como `ronda`, con una función para limpiarlos. Con tests.
- **`src/pantallas/Inicio.jsx`:** "Sortear un disco" limpia los filtros antes de navegar.
- **`src/pantallas/Sorteo.jsx`:** lee y escribe los filtros del módulo en lugar de las preferencias. Los chips ponen primero los géneros elegidos.
- **`src/lib/preferencias.js`:** se sacan `sorteoFormato` y `sorteoGeneros` de los valores por defecto. Lo que ya está guardado en el dispositivo se ignora.
- **Sin migración.**
