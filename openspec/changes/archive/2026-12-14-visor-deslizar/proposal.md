## Why

**#19 · Ver disco, imagen maximizada: pasar a la otra imagen.** En el detalle de un disco, al tocar la tapa o la contratapa se abre una capa con la imagen. Desde ahí no se puede pasar a la otra. Para ver la contratapa después de la tapa hay que cerrar, deslizar el carrusel y volver a abrir.

## What Changes

- En el visor, **deslizar hacia un costado pasa de la tapa a la contratapa** y al revés, si el disco tiene las dos.
- Con la imagen **ampliada al doble**, deslizar sigue moviéndose por la imagen y no cambia de cara. Para cambiar, primero se vuelve a verla entera.
- El visor muestra **un indicador de posición** (los puntos y el nombre, como en el carrusel) cuando hay dos imágenes.
- Al cerrar el visor, el carrusel del detalle queda en la cara que se estaba viendo.
- Deslizar en el visor nunca cambia de disco, igual que hoy.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `imagenes`: en "Contratapa del disco", el visor permite deslizar entre tapa y contratapa.
- `consulta`: en "Cambiar de disco deslizando", el escenario del visor abierto dice ahora qué pasa al deslizar.

## Impact

- **`src/componentes/Carrusel.jsx`:** el `Visor` recibe la lista de caras y el índice, y usa `useDeslizar(…, { enCapa: true })` mientras la imagen no está ampliada. Al cerrar, avisa al carrusel en qué cara quedó.
- **`src/lib/deslizar.js`:** sin cambios, ya tiene la opción para capas.
- **Sin migración.**
