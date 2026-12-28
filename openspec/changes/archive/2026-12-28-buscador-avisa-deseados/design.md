## Context

El inicio busca solo en la colección (`buscar`). `buscarDeseados` ya usa la misma regla de coincidencia, y `rutaCargar` abre el alta ligada al deseado, que se resuelve al guardar. El alta acepta `banda` y `titulo` en la ruta.

## Goals / Non-Goals

**Goals:**

- Que un deseado encontrado se cargue desde el buscador igual que desde su lista.
- Que agregar no ponga la banda en el campo del disco.

**Non-Goals:**

- Quitar deseados o agregar a deseados desde el buscador.
- Separar solo la banda del disco cuando se escriben juntos («judas priest turbo»): se elige uno y se corrige en el alta.

## Decisions

**1. Los deseados se ven siempre que coinciden, no solo cuando no hay discos.** Con «soda» puede haber dos discos en la colección y un tercero en deseados. Van debajo de los resultados, bajo el título «En deseados»: lo que se tiene va primero, porque es lo que se busca al comprar.

**2. De cualquier formato, con el suyo a la vista.** Un deseado puede no tener formato, y filtrarlo por la pestaña lo escondería.

**3. La misma fila que la lista de deseados**, extraída como componente. «Quitar» queda solo en la lista.

**4. Dos botones en lugar de «Agregarlo»:** «Es la banda» y «Es el disco», después de la pregunta «¿Qué es “Judas Priest”?». Un paso intermedio o adivinarlo por el catálogo serían más lentos o fallarían con lo que no está cargado. Se ofrecen también si hay deseados que coinciden, porque puede ser otro disco.

## Risks / Trade-offs

- [Con muchos resultados, «En deseados» queda abajo de todo] → Se acepta: al escribir también el disco, la lista se achica.
