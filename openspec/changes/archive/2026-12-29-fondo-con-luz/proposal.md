## Why

**#48.** La app se ve plana. El fondo ya tiene una luz del color de acento, pero en el inicio no se nota: cae casi toda detrás del encabezado, que es casi opaco.

## What Changes

- El fondo pasa a tener **dos luces difusas del color de acento**, una arriba y otra abajo a la derecha, que se funden hacia el centro.
- El **encabezado** muestra la misma luz, sin dejar ver la lista que pasa por detrás.
- Vale en **todas las pantallas**, en los dos temas y con los dos acentos.
- Dos colores se ajustan apenas para **leerse igual de bien** sobre la luz: el borde de los controles en el tema oscuro y el texto suave en el claro.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `identidad-visual`: la luz del fondo tiene que notarse, también en el encabezado, y el contraste se mide en su punto más fuerte.

## Impact

- **`src/index.css`:** las luces, su intensidad y los dos colores.
- **`src/pantallas/Inicio.jsx` y `src/componentes/ui.jsx`:** el fondo de los encabezados.
- **`src/lib/contrasteControles.test.js`:** suma el contraste de los textos sobre la luz.
- **Sin migración ni dependencias nuevas.**
