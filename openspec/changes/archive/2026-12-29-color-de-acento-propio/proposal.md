## Why

**#51.** El fondo con luz (#48) quedó demasiado violeta: tiene que verse casi negro, con apenas una tonalidad del acento. Además, el acento solo puede ser violeta o rojo, y se quiere poder elegir un color propio.

## What Changes

- **La luz del fondo baja a menos de la mitad** en el tema oscuro (de 36 % a 16 %) y a la mitad en el claro (de 22 % a 12 %).
- En Ajustes, «Color de acento» suma **«Color propio»**, que abre el selector de color del dispositivo. Violeta Sabbath y Rojo sangre siguen.
- Con **cualquier color** los textos y los botones se leen bien: la app aclara u oscurece el tono donde hace falta.
- El color propio **se guarda en la cuenta**, como el acento de hoy, y se aplica al instante.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `identidad-visual`: la luz del fondo es más tenue y el acento puede ser un color propio.

## Impact

- **`src/index.css`:** la intensidad y las variables del color propio.
- **`src/lib/acento.js` (nuevo):** los tonos que salen del color elegido, con pruebas.
- **`src/lib/preferencias.js`, `index.html` y `src/App.jsx`:** guardar, aplicar sin parpadeo y sincronizar.
- **`src/pantallas/Ajustes.jsx`:** la opción nueva.
- **Sin migración ni dependencias nuevas.**
