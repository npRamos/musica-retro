## MODIFIED Requirements

### Requirement: Lomos
En el estante, cada disco SHALL verse como un lomo vertical del color de su tapa, con la banda y el título escritos en vertical. El texto MUST tener al menos 4,5:1 de contraste con el color del lomo, y lo que no entra MUST cortarse con "…". Un disco sin tapa, o sin color calculado todavía, MUST tomar un tono sobrio que depende de la banda y el título. El lomo de un vinilo MUST ser más angosto que el de un CD o un cassette. Cuando hay formatos distintos en el mismo estante, el lomo del CD MUST ser más bajo que el del vinilo, y el del cassette más bajo que el del CD, todos apoyados abajo. El tamaño de la letra del lomo SHALL depender del formato: la del vinilo, la más chica; la del CD, la más grande; la del cassette, entre las dos. Un disco de un formato que el estante no conoce MUST verse igual como lomo, con medidas por defecto, en lugar de romper el estante. Cada lomo MUST poder leerse con un lector de pantalla como banda, título, año y formato.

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
- **THEN** el lomo del cassette es el más bajo, apoyado abajo junto a los vinilos, con una letra más grande que la de los vinilos y más chica que la de un CD

#### Scenario: Una banda con un solo CD
- **WHEN** la usuaria elige el estante en la ficha de una banda que solo tiene un CD
- **THEN** ve el lomo del CD, con la banda y el título

#### Scenario: Formato desconocido
- **WHEN** un disco tiene un formato que el estante no tiene en su tabla de medidas
- **THEN** se ve como un lomo con las medidas por defecto, y el resto del estante se ve normal

## ADDED Requirements

### Requirement: Falla del estante
Si el estante falla al dibujarse, el sistema MUST mostrar en su lugar un aviso de que el estante no se pudo mostrar, con un botón para ver la lista como cuadrícula. El resto de la pantalla (encabezado, pestañas y barra de la lista, con el cambio de vista) MUST seguir funcionando. Elegir la cuadrícula desde el aviso MUST quedar recordado como la vista elegida, así la app abre bien la próxima vez. La falla MUST NOT dejar la app en blanco ni obligar a borrar los datos del sitio.

#### Scenario: El estante falla
- **WHEN** la vista elegida es el estante y el estante falla al dibujarse
- **THEN** en lugar de los lomos aparece el aviso con el botón "Ver como cuadrícula", y la barra de la lista sigue visible

#### Scenario: Volver a la cuadrícula
- **WHEN** la usuaria toca "Ver como cuadrícula" en el aviso
- **THEN** la lista se ve como cuadrícula, y al volver a abrir la app sigue en cuadrícula

#### Scenario: Reabrir con el estante recordado
- **WHEN** el estante falla, la vista recordada es el estante y la usuaria recarga la app
- **THEN** la app abre, con el aviso en lugar del estante, sin tener que borrar los datos del sitio
