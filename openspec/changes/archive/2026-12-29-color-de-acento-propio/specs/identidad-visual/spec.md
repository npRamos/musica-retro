## MODIFIED Requirements

### Requirement: Estética rock/metal propia
La interfaz SHALL combinar una identidad rock/metal (tipografía blackletter solo en el logo y los títulos de sección, etiquetas condensadas en mayúsculas) con el estilo de la referencia: fondo casi negro en el tema oscuro, con luces difusas que le dan apenas una tonalidad del color de acento, separadores finos, íconos de línea, controles circulares delineados y las imágenes como protagonistas. El fondo MUST mostrar una luz arriba y otra abajo que se funden hacia el centro, y MUST notarse en todas las pantallas, también en el encabezado, que MUST NOT dejar ver el contenido que pasa por detrás. La interfaz MUST NOT usar degradés lineales violeta→azul o violeta→rosa, glassmorphism con blur, sombras difusas, tarjetas muy redondeadas, emojis como íconos, ni Inter como fuente principal.

#### Scenario: Tipografía display acotada
- **WHEN** se muestra cualquier pantalla
- **THEN** la fuente blackletter aparece solo en el logo y los títulos de sección, nunca en datos de discos, campos ni botones

#### Scenario: Acento no invasivo
- **WHEN** se muestra el catálogo
- **THEN** el color de acento se usa solo en la acción primaria, la pestaña activa, los avisos, la selección y las luces difusas del fondo, nunca como relleno de áreas grandes

#### Scenario: Fondo con luz
- **WHEN** se abre la pantalla principal en cualquier combinación de tema y acento
- **THEN** el fondo se ve con luz del color de acento arriba y abajo, no de un color parejo

#### Scenario: Encabezado al desplazarse
- **WHEN** la usuaria desplaza una lista larga
- **THEN** el encabezado conserva la luz y la lista no se ve a través de él

### Requirement: Color de acento elegible
El sistema SHALL permitir elegir el color de acento entre violeta "Sabbath" (por defecto), rojo sangre y un color propio, que se elige con un selector de color. Con un color propio, el sistema MUST ajustar el tono donde haga falta para cumplir los contrastes de los textos y de los controles en los dos temas. La elección MUST sincronizarse entre los dispositivos de la usuaria y aplicarse al instante, incluida la luz del fondo.

#### Scenario: Acento por defecto
- **WHEN** la usuaria nunca eligió un acento
- **THEN** la app usa el violeta

#### Scenario: Cambiar a rojo
- **WHEN** la usuaria elige rojo sangre en Ajustes
- **THEN** la app cambia el acento al instante y, al abrirla en otro dispositivo con conexión, también se ve en rojo

#### Scenario: Color propio
- **WHEN** la usuaria toca "Color propio" en Ajustes y elige un verde
- **THEN** la app usa ese verde al instante, también en la luz del fondo, y lo mantiene al volver a abrirla

#### Scenario: Color difícil de leer
- **WHEN** la usuaria elige un azul muy oscuro con el tema oscuro, o un amarillo claro con el tema claro
- **THEN** los textos de acento se ven en un tono de ese color con al menos 4.5:1 de contraste

#### Scenario: Volver a un color de la app
- **WHEN** la usuaria tiene un color propio y elige violeta "Sabbath"
- **THEN** la app vuelve al violeta
