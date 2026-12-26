## Context

`Deseados.jsx` lista `ordenarDeseados(...)`, siempre por banda y título. `creado_en` ya se sincroniza. El buscador de `Inicio.jsx` está escrito dentro de la pantalla.

## Goals / Non-Goals

**Goals:**
- Encontrar un deseado y ordenar la lista, también sin conexión.

**Non-Goals:**
- Filtrar por formato, y cambiar los "Pendientes" de la ficha de la banda.

## Decisions

- **Un solo campo de búsqueda.** Se extrae `CampoBuscar` a `ui.jsx` y lo usan Inicio y Deseados, así se ven y se comportan igual.
- **El orden se elige en una `Hoja`**, como en las listas de discos. Un selector segmentado con tres textos largos no entra en 360 px.
- **El orden es una preferencia del dispositivo; la búsqueda no se recuerda**, como en la pantalla principal.
- **El título desempata por banda y la banda por título**, para que el orden sea siempre el mismo.

## Risks / Trade-offs

- [Una copia vieja del dispositivo puede no tener `creado_en`] → esos deseados van al final en "Agregados recientemente".
