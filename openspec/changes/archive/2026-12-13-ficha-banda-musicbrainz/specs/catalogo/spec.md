## ADDED Requirements

### Requirement: Corregir los datos de una banda
La edición de una banda SHALL permitir cambiar su tipo, origen (zona y país), años de actividad e integrantes (agregar, quitar y cambiar nombre, roles y años). Lo corregido MUST guardarse aparte de lo traído de MusicBrainz, campo por campo, y MUST tener prioridad sobre lo traído. Cada campo corregido SHALL indicarlo y ofrecer volver al valor de MusicBrainz. Una banda sin enlazar SHALL poder cargar estos datos a mano. Al unir dos bandas, la que queda MUST conservar sus datos y completar los que le falten con los de la otra.

#### Scenario: Corregir el país
- **WHEN** la usuaria cambia el país de la banda a "Argentina" en "Editar banda" y guarda
- **THEN** la ficha muestra "Argentina", y en la edición el país aparece como corregido

#### Scenario: Volver al de MusicBrainz
- **WHEN** la usuaria toca "Volver al de MusicBrainz" en el país corregido y guarda
- **THEN** la ficha vuelve a mostrar el país que trajo MusicBrainz

#### Scenario: Corregir integrantes
- **WHEN** la usuaria agrega un integrante que falta en MusicBrainz y guarda
- **THEN** la ficha muestra la lista con ese integrante, y "Actualizar" no lo saca

#### Scenario: Banda sin enlazar
- **WHEN** la banda no está enlazada y la usuaria carga "Rosario, Argentina" y "1995"
- **THEN** la ficha muestra esos datos, sin el pie de MusicBrainz

#### Scenario: Unir bandas
- **WHEN** la usuaria une "Los Redondos", sin datos, con "Patricio Rey y sus Redonditos de Ricota", que tiene datos
- **THEN** la banda que queda tiene los datos de la otra
