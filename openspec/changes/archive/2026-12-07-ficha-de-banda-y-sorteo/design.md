## Context

**Banda.** La ruta es `#/vinilos/banda/:id` o `#/cd/banda/:id`. `Banda.jsx` recibe el formato de la ruta y muestra `discosDeBanda(discos, id, formato, ordenBanda)`, los géneros, la barra de la lista, los pendientes de ese formato (`pendientesDeBanda`), "Agregar a deseados", "Compartir esta banda" y el `Fab` para agregar un disco. El encabezado tiene el nombre, el formato como subtítulo y el lápiz de "Editar banda".

**Navegación.** `claveDe` ignora el formato y la consulta: para la jerarquía, `vinilos/banda/X` y `cd/banda/X` son la misma pantalla. `subir(destino)` retrocede hasta esa entrada y, si la ruta guardada no es igual a `destino`, la reemplaza por `destino`. El detalle de un disco sube a `${SLUG_FORMATO[disco.formato]}/banda/:id`.

**Mismo título en dos formatos.** El sorteo ya agrupa los discos en "bolas", por banda y título normalizado (`src/lib/sorteo.js`). Cada bola tiene sus discos con el vinilo primero.

**Sorteo.** `filtrosAbiertos` solo vuelve a `false` al sortear. Los filtros se ven siempre si no hay resultado. "Otro" es uno de los dos botones del final del resultado.

## Goals / Non-Goals

**Goals:**
- Ver en un lugar los datos de la banda y todo lo que hay de ella, sabiendo qué formato es cada disco.
- Que entrar desde una pestaña siga mostrando lo mismo que hoy, sin un toque de más.
- Sortear otro sin bajar, y poder plegar los filtros.

**Non-Goals:**
- Datos nuevos de MusicBrainz (país, años, integrantes): quedan en el issue #18.
- Cambiar la pantalla de edición de la banda.
- Que deslizar en el detalle pase entre formatos: sigue dentro del formato del disco.

## Decisions

### El selector va en la ruta, no en las preferencias

`?ver=todos|vinilo|cd`. Sin `ver`, se usa el formato de la ruta. Cambiar el selector hace `navegar(..., { reemplazar: true })`: no agrega entradas al historial y `claveDe` sigue siendo `banda/:id`.

- Entrar desde la pestaña Vinilos abre en Vinilos, como hoy.
- El sorteo abre `…/banda/:id?ver=todos`.
- Atrás desde la ficha vuelve a la pestaña de la ruta (o al sorteo, si se saltó desde ahí).

**Alternativa descartada:** recordarlo en las preferencias. Entrar desde Vinilos y ver CDs porque la última vez se eligió CDs rompería la costumbre.

**Volver del detalle sin perder el selector.** Si `subir` llega a una entrada `banda/:id`, la deja como está (con su formato de ruta y su `ver`), en vez de reemplazarla por la ruta del formato del disco. En la práctica, `Disco.jsx` calcula el destino a partir de la entrada guardada, o `subir` admite no reemplazar. Lo que importa es que el selector se conserve. Cuando no hay entrada de banda detrás (entrada directa), se navega a `${formato del disco}/banda/:id`, como hoy.

### Cuándo se muestra el selector

Solo si la banda tiene discos en los dos formatos. Si tiene uno solo, la ficha muestra ese formato y no ofrece Todos, porque sería lo mismo.

Hay un caso borde: se llega con un formato que la banda ya no tiene, por ejemplo después de borrar su último CD desde otro dispositivo. La ficha muestra el formato que sí tiene. Si no le queda ninguno, se ve el vacío de siempre.

El selector usa `Segmentado`, con la cantidad en cada opción: "Todos 11 · Vinilos 8 · CDs 5".

### Todos: un título por tarjeta, con sus formatos

Una función nueva en `catalogo.js`, por ejemplo `titulosDeBanda(discos, bandaId, orden)`, devuelve `[{ clave, discos: [vinilo?, cd?] }]` con la misma clave que las bolas del sorteo y el vinilo primero. Se puede extraer la agrupación de `sorteo.js` para usarla en los dos lados.

Orden, el de `ordenBanda`:
- **Por año** y **A→Z / Z→A:** por los datos del título, iguales en los dos formatos en la práctica. Si difieren, se usa el vinilo.
- **Última compra:** por la `fecha_carga` más reciente de los dos.

`TarjetaDisco` suma la prop `formatos` (lista de formatos) y muestra un `BadgeFormato` por cada uno, en la grilla y en la lista. Tocar la tarjeta abre el primer disco (el vinilo), como "Ver disco" en el sorteo. El CD se alcanza desde "También en CD" en el detalle, o desde el selector.

La barra cuenta tarjetas ("11 discos"). La cabecera da el desglose: "8 vinilos · 5 CDs · 2 en los dos".

**Alternativa descartada:** una tarjeta por fila de `discos`. Un mismo título aparecería dos veces, una al lado de la otra, y "¿qué tengo de esta banda?" se lee peor.

### Cabecera de la ficha

```
┌──────────────────────────────────────┐
│ ←  Soda Stereo                   ✎   │  encabezado: nombre + Editar banda (sin subtítulo)
├──────────────────────────────────────┤
│ ┌───────┐  rock · pop latino         │  PortadaBanda chica, la misma de la grilla
│ │ logo  │  8 vinilos · 5 CDs         │  (imagen, logo o mosaico de tapas de los dos formatos)
│ └───────┘  · 2 en los dos            │
│            Ver en MusicBrainz ↗      │  solo con mbid; link externo
│ [ Todos 11 | Vinilos 8 | CDs 5 ]     │  solo con los dos formatos
├──────────────────────────────────────┤
│ 11 discos · Por año             ▤    │  BarraLista, como hoy
│ ▦ Signos 1986        VINILO  CD      │
│ …                                    │
│ Pendientes (3) ▸                     │
│ Agregar a deseados · Compartir       │
└──────────────────────────────────────┘
```

- La cabecera se desplaza con la lista. No es fija.
- "Ver en MusicBrainz" abre `https://musicbrainz.org/artist/<mbid>` en otra pestaña. Es un link y funciona igual sin conexión: el navegador avisa si no puede abrirlo.
- El `Fab` precarga el formato del selector y, en Todos, el formato de la ruta.

### Detalle del disco

- El nombre de la banda suma una flecha (`IconoSiguiente`), para que se lea como un enlace. El comportamiento no cambia: sube a la ficha.
- Si hay otro disco de la misma banda con el mismo título normalizado en el otro formato, debajo de los datos aparece una fila, "También en CD →" o "También en vinilo →". Lleva al detalle de ese disco **reemplazando la entrada**, igual que deslizar, así atrás sigue volviendo a la ficha.

### Sorteo

- **Botón flotante:** se usa `Fab` con `IconoDado` y la etiqueta "Sortear otro". Se ve cuando hay un resultado y la ronda no se agotó. Se deshabilita mientras corre la animación. Antes del primer sorteo queda el botón grande "Sortear", porque está arriba y a la vista. Con la ronda agotada queda "Empezar de nuevo". El `main` suma espacio abajo para que el `Fab` no tape "Compartir".
- **Ver banda:** los dos botones de abajo pasan a ser "Ver disco" y "Ver banda". "Ver banda" es un salto lateral a `${formato del primer disco}/banda/:id?ver=todos`.
- **Filtros plegables:** con un resultado y los filtros abiertos, el título de la sección ("Filtros", con la flecha hacia arriba) los pliega y vuelve a mostrar el resumen. Sin resultado, los filtros quedan abiertos como hoy. Cambiar un filtro empieza una ronda nueva sin resultado, y por eso los filtros quedan abiertos.

## Risks / Trade-offs

- **[El CD queda a un toque más]** → en Todos, tocar un título que está en los dos formatos abre el vinilo. Se mitiga con "También en CD", y el selector CDs muestra los CDs directamente.
- **[Los datos de un título difieren entre formatos]** (el año o la tapa) → la tarjeta usa los del vinilo, como el sorteo. Es raro, porque las dos filas suelen salir de la misma edición de MusicBrainz.
- **[La cabecera empuja la lista hacia abajo]** → es compacta: una imagen chica y tres líneas. En una banda con muchos discos, la lista empieza a la mitad de la primera pantalla.
- **[El `Fab` tapa contenido en pantallas bajas]** → espacio abajo en `main`, como en Inicio (`pb-28`).

## Open Questions

_Ninguna._
