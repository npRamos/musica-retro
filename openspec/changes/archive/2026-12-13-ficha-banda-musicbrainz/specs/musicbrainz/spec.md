## ADDED Requirements

### Requirement: Datos de la banda desde MusicBrainz
Para una banda enlazada a MusicBrainz, el sistema SHALL traer con un solo pedido su tipo (grupo, solista, orquesta u otro), su origen (zona y país), sus años de actividad y sus integrantes, cada uno con sus instrumentos o roles y sus años en la banda. Los datos MUST guardarse en el catálogo compartido, junto con la fecha en que se trajeron.

El sistema SHALL pedirlos en segundo plano al abrir la ficha con conexión si la banda todavía no los tiene, y al enlazar la banda. MUST NOT pedirlos para todas las bandas de una vez. Una falla MUST NOT marcar la banda como consultada. Si la banda se enlaza a otro artista, los datos traídos MUST descartarse y volver a pedirse.

Para un artista solista, el sistema MUST NOT tomar sus fechas de nacimiento y muerte como años de actividad. Los pedidos MUST respetar el "Límite de pedidos".

#### Scenario: Primera vez que se abre la ficha
- **WHEN** la usuaria abre con conexión la ficha de Megadeth, enlazada y sin datos traídos
- **THEN** el sistema pide los datos una vez, los guarda y la ficha los muestra sin recargar

#### Scenario: Ya los tiene
- **WHEN** la usuaria vuelve a abrir la ficha de Megadeth
- **THEN** el sistema no hace ningún pedido a MusicBrainz

#### Scenario: Falla
- **WHEN** MusicBrainz no responde al abrir la ficha
- **THEN** la ficha se ve sin esos datos y se vuelven a pedir la próxima vez que se abra

#### Scenario: Integrante en dos etapas
- **WHEN** un integrante estuvo de 1983 a 1990 y de 2004 a 2010
- **THEN** aparece una sola vez, con los dos períodos

#### Scenario: Solista
- **WHEN** la banda está enlazada a un artista solista
- **THEN** se guardan el tipo y el origen, y no se muestran años de actividad ni integrantes

#### Scenario: Cambiar el enlace
- **WHEN** la usuaria enlaza la banda a otro artista de MusicBrainz
- **THEN** los datos traídos del artista anterior se descartan y se piden los del nuevo

### Requirement: Actualizar los datos de la banda
La ficha de una banda enlazada SHALL indicar que los datos vienen de MusicBrainz y la fecha en que se trajeron, y SHALL ofrecer "Actualizar" para volver a pedirlos. "Actualizar" MUST reemplazar los datos traídos y MUST NOT cambiar los datos corregidos en la app. Sin conexión, "Actualizar" MUST estar deshabilitado.

#### Scenario: Actualizar
- **WHEN** la usuaria toca "Actualizar" en la ficha de Megadeth
- **THEN** el sistema vuelve a pedir los datos, los guarda y muestra la fecha nueva

#### Scenario: Actualizar con una corrección
- **WHEN** la usuaria corrigió el país de la banda y toca "Actualizar"
- **THEN** el país sigue siendo el corregido, y el resto de los datos se actualiza

#### Scenario: Sin conexión
- **WHEN** la usuaria abre la ficha sin conexión
- **THEN** ve los datos guardados y "Actualizar" deshabilitado
