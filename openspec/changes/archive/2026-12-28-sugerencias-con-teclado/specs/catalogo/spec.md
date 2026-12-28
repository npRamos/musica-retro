## ADDED Requirements

### Requirement: Elegir sugerencias con el teclado
En los campos de banda y de disco, las sugerencias SHALL poder elegirse con el teclado. Las flechas arriba y abajo MUST recorrer todas las opciones de la lista, incluidas "Usar tal cual" y "Reintentar", y abrir la lista si está cerrada y hay opciones. Enter MUST elegir la opción marcada, sin guardar el formulario, y Escape MUST cerrar la lista sin cambiar lo escrito. Tab MUST pasar al control siguiente sin elegir. La opción marcada MUST verse, quedar a la vista al recorrer la lista y anunciarse a los lectores de pantalla. Al abrir la lista, o al seguir escribiendo, MUST NOT haber ninguna opción marcada. Si llegan resultados nuevos, la marca MUST quedar en la misma opción. Elegir con el dedo o el mouse MUST funcionar igual que sin teclado.

#### Scenario: Elegir una banda con las flechas
- **WHEN** la usuaria escribe "soda", baja con la flecha hasta "Soda Stereo" y aprieta Enter
- **THEN** el campo queda con "Soda Stereo", la lista se cierra y el formulario no se guarda

#### Scenario: Elegir un disco agrupado
- **WHEN** la usuaria baja con la flecha desde el último disco del grupo Estudio
- **THEN** se marca el primer disco del grupo siguiente, sin pasar por el título del grupo

#### Scenario: Cerrar con Escape
- **WHEN** la usuaria aprieta Escape con la lista abierta
- **THEN** la lista se cierra, lo escrito no cambia y el foco sigue en el campo

#### Scenario: Seguir con Tab
- **WHEN** la usuaria aprieta Tab con una sugerencia marcada
- **THEN** el foco pasa al control siguiente del formulario y no se elige la sugerencia

#### Scenario: Llegan resultados de MusicBrainz
- **WHEN** hay una banda del catálogo marcada y llegan los artistas de MusicBrainz
- **THEN** la marca sigue en esa banda

#### Scenario: Enter sin marcar
- **WHEN** la usuaria escribe una banda y aprieta Enter sin marcar ninguna sugerencia
- **THEN** no se elige ninguna y el formulario se intenta guardar
