## MODIFIED Requirements

### Requirement: Estética rock/metal propia
La interfaz SHALL combinar una identidad rock/metal (tipografía blackletter solo en el logo y los títulos de sección, etiquetas condensadas en mayúsculas) con el estilo de la referencia: fondo casi negro en el tema oscuro, con luces difusas del color de acento, muy leves, separadores finos, íconos de línea, controles circulares delineados y las imágenes como protagonistas. El fondo MUST mostrar una luz arriba y otra abajo que se funden hacia el centro, en todas las pantallas y también en el encabezado; MUST ser apenas perceptible, sin que el fondo llegue a verse de color. El encabezado MUST NOT dejar ver el contenido que pasa por detrás. La interfaz MUST NOT usar degradés lineales violeta→azul o violeta→rosa, glassmorphism con blur, sombras difusas, tarjetas muy redondeadas, emojis como íconos, ni Inter como fuente principal.

#### Scenario: Tipografía display acotada
- **WHEN** se muestra cualquier pantalla
- **THEN** la fuente blackletter aparece solo en el logo y los títulos de sección, nunca en datos de discos, campos ni botones

#### Scenario: Acento no invasivo
- **WHEN** se muestra el catálogo
- **THEN** el color de acento se usa solo en la acción primaria, la pestaña activa, los avisos, la selección y las luces difusas del fondo, nunca como relleno de áreas grandes

#### Scenario: Fondo con luz
- **WHEN** se abre la pantalla principal en cualquier combinación de tema y acento
- **THEN** el fondo se ve casi negro en el tema oscuro, o color papel en el claro, con una luz apenas perceptible del acento arriba y abajo

#### Scenario: Encabezado al desplazarse
- **WHEN** la usuaria desplaza una lista larga
- **THEN** el encabezado conserva la luz y la lista no se ve a través de él
