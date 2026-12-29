## Context

`useTecladoSugerencias` (`src/lib/sugerencias.js`) ya resuelve flechas, Enter y Escape en Banda y Disco. `EditorGeneros` usa la misma lista, pero tiene su propio manejo de Enter: agrega lo escrito y evita que se guarde el formulario.

## Goals / Non-Goals

**Goals:** el mismo teclado que en Banda y Disco, sin perder lo que hoy hace Enter.

**Non-Goals:**
- Cambiar el hook o los otros dos campos.
- El foco al llegar al máximo de géneros: el campo se deshabilita, como hoy.

## Decisions

**Primero el hook, después el Enter del campo.** Si hay una opción marcada, el hook la elige y evita el envío del formulario. El campo ve que la tecla ya se usó (`defaultPrevented`) y no agrega además lo escrito. Sin marca, sigue el camino de hoy. Meter este caso en el hook lo complicaría para los otros dos campos, donde Enter sin marcar guarda.

**Nada viene marcado al abrir**, igual que en los otros campos. Así, escribir un género nuevo y apretar Enter agrega lo escrito y no una sugerencia parecida.

## Risks / Trade-offs

- [Enter podría agregar dos géneros: el marcado y lo escrito] → Se prueba en el navegador con texto escrito y una sugerencia marcada.
