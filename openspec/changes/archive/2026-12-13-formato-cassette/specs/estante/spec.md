## MODIFIED Requirements

### Requirement: Lomos
En el estante, cada disco SHALL verse como un lomo vertical del color de su tapa, con la banda y el título escritos en vertical. El texto MUST tener al menos 4,5:1 de contraste con el color del lomo, y lo que no entra MUST cortarse con "…". Un disco sin tapa, o sin color calculado todavía, MUST tomar un tono sobrio que depende de la banda y el título. El lomo de un vinilo MUST ser más angosto que el de un CD o un cassette. Cuando hay formatos distintos en el mismo estante, el lomo del CD MUST ser más bajo que el del vinilo, y el del cassette más bajo que el del CD, todos apoyados abajo. Cada lomo MUST poder leerse con un lector de pantalla como banda, título, año y formato.

#### Scenario: Color de la tapa
- **WHEN** la tapa de "Signos" es mayormente blanca
- **THEN** su lomo es blanco, con el texto oscuro

#### Scenario: Tapa oscura
- **WHEN** la tapa de "Master of Puppets" es mayormente oscura
- **THEN** su lomo es oscuro, con el texto claro

#### Scenario: Sin tapa
- **WHEN** un disco no tiene tapa
- **THEN** su lomo tiene un tono sobrio, el mismo cada vez que se abre la app

#### Scenario: Vinilos y CDs juntos
- **WHEN** la usuaria ve la ficha de Soda Stereo en "Todos" como estante y tiene "Signos" en vinilo y en CD
- **THEN** ve dos lomos de "Signos" juntos: el del vinilo alto y angosto, y el del CD más bajo y más ancho

#### Scenario: Título largo
- **WHEN** el título no entra en el lomo
- **THEN** se corta con "…"

#### Scenario: Con un cassette
- **WHEN** la usuaria ve la ficha de Sumo en "Todos" como estante, con vinilos y un cassette
- **THEN** el lomo del cassette es el más bajo, apoyado abajo junto a los vinilos
