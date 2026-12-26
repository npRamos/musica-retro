## Why

**#26 · Fecha personalizada** y **#25 · Agregar regalado.** Un disco se puede cargar días después de recibirlo, pero en el alta la fecha no se puede elegir: hay que guardar y después editar. Y no todos los discos se compraron: falta registrar si fue una compra o un regalo, y de quién.

## What Changes

- **Fecha de carga en el alta**, dentro de "Más datos": por defecto hoy, se puede cambiar y no puede ser futura.
- **Origen del disco:** Compra o Regalo, opcional, en el alta y en la edición. Si es regalo, quién lo hizo (opcional).
- El detalle muestra el origen, con un **ícono de regalo** si corresponde.
- La planilla suma las columnas **Origen** y **Regalo de**, al exportar y al importar.
- Los discos ya cargados quedan sin origen.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `catalogo`: fecha en el alta y origen del disco.
- `consulta`: el detalle muestra el origen.
- `exportacion`: dos columnas más en la planilla.
- `importacion`: lee y guarda esas columnas.

## Impact

- **Migración:** columnas `discos.origen` y `discos.regalo_de`; `importar_discos` y `fusionar_bandas` las tienen en cuenta.
- **Código:** `src/lib/origen.js` (nuevo), `FormDisco.jsx`, `Disco.jsx`, `Iconos.jsx`, `catalogoContexto.jsx`, `exportar.js`, `importar.js`, `Importar.jsx`, `README.md`.
- **La migración se aplica antes de publicar la app:** la app nueva pide esas columnas al sincronizar.
