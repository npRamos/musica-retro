## Why

**#34.** Había que decidir si «Origen» sale de «Más datos» en el alta. Los discos normalmente son comprados, así que puede seguir ahí, pero arrancando en «Compra»: solo hay que abrirlo cuando fue un regalo.

## What Changes

- En el alta, **«Origen» arranca en «Compra»**, dentro de «Más datos».
- El texto de ayuda dice **cómo se guarda el disco** si no se cambia nada.
- **No cambian** los discos ya cargados sin origen, la edición ni la importación de planillas: ahí no se sabe si fueron comprados.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `catalogo`: «Origen del disco» define el valor inicial del alta.

## Impact

- **`src/lib/origen.js` y `src/pantallas/FormDisco.jsx`.** Sin migración ni dependencias nuevas.
