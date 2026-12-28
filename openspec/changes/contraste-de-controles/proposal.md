## Why

**#32 · En el tema oscuro casi no se ve dónde hay un campo para escribir.** La línea de los campos tiene 1,7:1 de contraste con el fondo, y los chips y botones redondos, 1,4:1. Lo recomendado para controles es 3:1. En el tema claro no pasa.

## What Changes

- En el tema oscuro, las líneas y los bordes de los **controles** (campos, botones, chips, selectores) pasan a un gris más claro, con al menos 3:1.
- El borde del control **activo o con el foco** usa el tono claro del acento, el mismo de su texto. El violeta y el rojo de hoy no llegan a 3:1 sobre todos los fondos.
- Los **separadores**, los marcos de las tapas y las etiquetas que no se tocan siguen tenues.
- En el tema claro, los chips y los botones redondos tienen el borde un poco más marcado. Lo demás queda igual.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `identidad-visual`: se define el contraste mínimo de las líneas y los bordes de los controles.

## Impact

- **`src/index.css`:** un color nuevo para los controles.
- **Componentes y pantallas con controles:** cambia la clase del borde, sin tocar medidas ni comportamiento.
- **Sin cambios de base ni de dependencias.**
