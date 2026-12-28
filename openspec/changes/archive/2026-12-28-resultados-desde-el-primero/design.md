## Context

La página usa el scroll del navegador. `App.jsx` guarda la posición de cada pantalla al salir y la recupera al volver, pero la búsqueda no cambia de pantalla: el scroll queda donde estaba. El estante maneja su propia posición horizontal, guardada en `posiciones` con una clave que es la misma para todas las búsquedas de una pestaña.

## Goals / Non-Goals

**Goals:**

- Ver siempre el primer resultado de una búsqueda nueva, sin perder el lugar en la lista ni en los resultados al volver.

**Non-Goals:**

- La lista de deseados: su buscador no queda fijo, así que al escribir ya se está arriba.
- Cambiar el orden o la vista con una búsqueda escrita: la pantalla queda como hoy.

## Decisions

**1. Al limpiar, la lista vuelve a donde estaba.** Buscar es una consulta de paso: quien recorría la lista sigue desde ahí. La alternativa, quedar arriba, obliga a buscar el lugar de nuevo. Si la lista ya no es la misma (otra pestaña, vista u orden), esa posición no significa nada y se empieza desde el principio.

**2. La posición se toma al escribir, no después de dibujar.** Con menos resultados la página se acorta y el navegador recorta el scroll: leerlo en un efecto daría un valor equivocado. El destino se aplica en un `useLayoutEffect`, antes de que se vea la pantalla, y solo si lo pidió un cambio de búsqueda; al montar no hace nada, y sigue mandando la recuperación de `App.jsx`.

**3. La posición previa vive fuera del componente**, como `pantallaCompletaPedida`: el inicio se desmonta al abrir un disco, y al volver y limpiar hay que recordarla.

**4. En el estante, se borra la posición guardada de la búsqueda** al cambiarla, en lugar de sumar el texto a la clave: con el texto en la clave, repetir una búsqueda la abriría corrida.

## Risks / Trade-offs

- [Si se carga o borra un disco entre buscar y limpiar, la posición queda corrida unas filas] → Se acepta: es lo mismo que pasa hoy al volver de un detalle.
