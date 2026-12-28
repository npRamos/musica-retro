## Context

`CampoBanda` y `CampoDisco` ya se anuncian como `combobox` con una lista `listbox`, pero no manejan teclas. Cada opción es un `<li role="option">` con un `<button>` adentro: Tab lleva el foco a ese botón, el campo lo pierde y la lista se cierra a los 150 ms.

La lista cambia sola mientras está abierta: los artistas de MusicBrainz llegan después y se insertan antes de "Usar tal cual".

## Goals / Non-Goals

**Goals:** elegir con flechas y Enter, cerrar con Escape, y que la opción marcada se vea y se anuncie.

**Non-Goals:**
- Las flechas en "Agregar género" (`Generos.jsx`), que #31 no pide.
- Inicio, Fin y Re Pág en la lista: en un campo de texto, Inicio y Fin mueven el cursor.

## Decisions

**El foco queda siempre en el campo.** La opción marcada se indica con `aria-activedescendant` y `aria-selected`, el patrón de ARIA para un combobox. Así se puede seguir escribiendo y el celular no cierra el teclado. Mover el foco a la lista obligaría a rehacer el cierre al salir del campo.

**La opción pasa a ser el propio `<li>`, sin botón.** Un botón dentro de una opción recibe el foco con Tab y los lectores no lo esperan ahí. Conserva el `mousedown` que evita perder el foco y el `click` de hoy.

**El orden de las opciones se lee de la lista en pantalla.** Un hook busca los `[role="option"]` al apretar una flecha, y Enter hace `click()` sobre la marcada. Armar aparte un arreglo de opciones duplicaría los grupos, "Reintentar" y "Usar tal cual" en los dos campos, y podría desincronizarse.

**Se marca por id, no por posición.** Si llegan resultados de MusicBrainz, la marca queda en la misma opción. Si la opción desaparece, no queda ninguna marcada. Escribir también quita la marca.

**Nada viene marcado al abrir.** Enter sin marcar sigue guardando el formulario, como hoy. Marcar la primera por defecto haría elegir sin querer.

**Las flechas dan la vuelta** en los extremos, así "Usar tal cual", que está al final, queda a una tecla. Con la lista cerrada, la flecha abajo o arriba la abre.

**La marca usa el contorno del foco** (`--acento-texto`), que ya tiene 3:1 en todos los temas.

## Risks / Trade-offs

- [Escape también saca de la pantalla completa] → Con la lista abierta, Escape solo cierra la lista.
- [Un `<li>` podría no recibir el toque en iPhone] → React ya resuelve el toque en elementos que no son botones; se prueba en el celular.
- [La lista compartida cambia también en Géneros] → Se prueba que elegir con el mouse y Enter sigan igual ahí.
