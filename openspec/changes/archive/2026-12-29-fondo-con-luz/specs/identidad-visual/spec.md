## MODIFIED Requirements

### Requirement: Estética rock/metal propia
La interfaz SHALL combinar una identidad rock/metal (tipografía blackletter solo en el logo y los títulos de sección, etiquetas condensadas en mayúsculas) con el estilo de la referencia: fondo casi negro en el tema oscuro, con luces difusas del color de acento, separadores finos, íconos de línea, controles circulares delineados y las imágenes como protagonistas. El fondo MUST mostrar una luz arriba y otra abajo que se funden hacia el centro, y MUST notarse en todas las pantallas, también en el encabezado, que MUST NOT dejar ver el contenido que pasa por detrás. La interfaz MUST NOT usar degradés lineales violeta→azul o violeta→rosa, glassmorphism con blur, sombras difusas, tarjetas muy redondeadas, emojis como íconos, ni Inter como fuente principal.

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

### Requirement: Tema oscuro y claro
El sistema SHALL ofrecer un tema oscuro ("escenario") y uno claro ("fanzine"). Por defecto MUST seguir la preferencia del sistema operativo, y SHALL permitir un cambio manual que se recuerde en el dispositivo.

#### Scenario: Preferencia del sistema
- **WHEN** el celular está en modo oscuro y la usuaria nunca eligió un tema
- **THEN** la app se muestra en tema oscuro

#### Scenario: Elección manual
- **WHEN** la usuaria elige el tema claro
- **THEN** la app usa el tema claro y lo mantiene en las próximas visitas en ese dispositivo

#### Scenario: Contraste legible
- **WHEN** se muestra texto sobre el fondo en cualquier combinación de tema y acento
- **THEN** el contraste del texto principal, del texto suave y del texto de acento cumple al menos WCAG AA (4.5:1), también donde la luz del fondo es más fuerte
