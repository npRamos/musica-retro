## MODIFIED Requirements

### Requirement: Detalle de disco
Al tocar un disco, el sistema SHALL mostrar su detalle con la tapa grande, banda, título, año (si lo tiene), formato, cantidad de copias, fecha de carga, origen (si lo tiene), la lista de temas (si la tiene) y las acciones "Escuchar en Spotify", "Editar" y "Borrar". La lista de temas MUST mostrar el número y la duración de cada tema, y separar los medios cuando hay más de uno. Un regalo MUST mostrarse con un ícono de regalo y el nombre de quien lo hizo, si se sabe.

#### Scenario: Abrir detalle
- **WHEN** la usuaria toca "Signos" en la pantalla de Soda Stereo
- **THEN** el sistema muestra el detalle de ese disco con sus datos y acciones

#### Scenario: Deslizar a la contratapa
- **WHEN** el disco tiene contratapa y la usuaria desliza la tapa hacia un costado
- **THEN** se muestra la contratapa, con un indicador de cuál de las dos se está viendo

#### Scenario: Volver desde el detalle
- **WHEN** la usuaria usa el botón atrás en el detalle
- **THEN** el sistema vuelve a la pantalla de la banda

#### Scenario: Lista de temas
- **WHEN** la usuaria abre el detalle de "Signos" completado desde MusicBrainz
- **THEN** ve los 8 temas con su número y duración, empezando por "1 Sin sobresaltos 4:24"

#### Scenario: Disco doble
- **WHEN** el disco tiene dos medios
- **THEN** los temas se muestran separados bajo "Disco 1" y "Disco 2"

#### Scenario: Sin temas
- **WHEN** el disco no tiene lista de temas
- **THEN** el detalle no muestra esa sección

#### Scenario: Disco regalado
- **WHEN** la usuaria abre un disco regalado por Juan
- **THEN** ve el ícono de regalo y "Regalo de Juan"

#### Scenario: Sin origen
- **WHEN** el disco no tiene origen
- **THEN** el detalle no muestra esa fila
