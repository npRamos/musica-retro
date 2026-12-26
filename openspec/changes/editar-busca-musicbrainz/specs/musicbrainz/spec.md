## ADDED Requirements

### Requirement: Buscar en MusicBrainz al editar
Con conexión, al cambiar la banda o el nombre en la edición de un disco, el sistema SHALL sugerir bandas y discos de MusicBrainz como en el alta. Abrir la edición sin cambiar esos campos MUST NOT mostrar sugerencias. Al elegir un disco, el sistema MUST precargar título, año, edición, temas e imágenes, y al guardar MUST reemplazar los datos de MusicBrainz anteriores del disco. Los temas de un disco distinto MUST NOT conservarse, aunque la edición elegida no tenga temas. Las imágenes MUST llenar solo los lugares vacíos, salvo que la usuaria elija reemplazar las que ya están. Sin elegir una sugerencia, MUST guardarse lo escrito tal cual, sin cambiar los demás datos. Una banda nueva elegida de MusicBrainz MUST guardarse con el nombre de MusicBrainz y enlazada a ese artista. Mientras se buscan las ediciones o los temas del disco elegido, MUST NOT poder guardarse.

#### Scenario: Corregir el nombre y elegir
- **WHEN** la usuaria edita "Sigons", escribe "Signos", elige "Signos" en las sugerencias y guarda
- **THEN** el disco queda como "Signos", con su año, sus temas y el enlace a MusicBrainz

#### Scenario: Sin elegir
- **WHEN** la usuaria cambia el título y guarda sin elegir una sugerencia
- **THEN** el disco queda con lo escrito y conserva año, temas e imágenes

#### Scenario: Llenar lugares vacíos
- **WHEN** el disco no tiene contratapa y la edición elegida sí
- **THEN** la contratapa se precarga

#### Scenario: Conservar la tapa
- **WHEN** el disco ya tiene tapa y la usuaria elige un disco de MusicBrainz sin marcar que la reemplace
- **THEN** la tapa se conserva

#### Scenario: Reemplazar la tapa
- **WHEN** la usuaria marca "Reemplazar la tapa por la de MusicBrainz" y guarda
- **THEN** el disco queda con la tapa de MusicBrainz

#### Scenario: Otro disco sin temas
- **WHEN** el disco tenía temas y la usuaria elige otro disco cuya edición no tiene lista de temas
- **THEN** el disco queda sin temas

#### Scenario: Solo abrir la edición
- **WHEN** la usuaria abre la edición y no cambia la banda ni el nombre
- **THEN** no aparecen sugerencias

#### Scenario: Ya existe
- **WHEN** la usuaria elige un disco que ya tiene en ese formato y guarda
- **THEN** el sistema avisa "Ya tenés ese disco" y no cambia ningún dato
