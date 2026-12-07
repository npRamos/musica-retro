## MODIFIED Requirements

### Requirement: Bandas en cuadrícula o lista
Dentro de cada pestaña, el sistema SHALL mostrar las bandas como tarjetas grandes en cuadrícula (estilo álbumes) o como lista compacta. La vista por defecto MUST ser cuadrícula y la elección SHALL recordarse en el dispositivo. Cada tarjeta MUST mostrar el nombre de la banda, la cantidad de discos en ese formato y una imagen: la de la banda si tiene; si no, y la banda tiene logo, el logo sobre el mosaico oscurecido de sus tapas de ese formato (o sobre un fondo de color si no hay tapas); si no tiene logo, el mosaico con las tapas, y si no hay tapas, una tarjeta tipográfica con su nombre. El logo MUST mostrarse sobre un fondo oscuro, con sus colores originales, salvo los logos marcados para invertirse. Al guardar un logo, el sistema MUST marcarlo para invertirse solo si tiene fondo transparente y no se leería sobre el fondo oscuro: lo visible tiene menos de 3:1 de contraste. Un logo invertido MUST invertir la luz y conservar el tono: lo negro se ve blanco y lo de color se ve en una versión clara del mismo color, nunca en el color opuesto.

#### Scenario: Vista por defecto
- **WHEN** la usuaria abre la app por primera vez
- **THEN** las bandas se muestran en cuadrícula de tarjetas grandes

#### Scenario: Cambiar a lista
- **WHEN** la usuaria elige la vista lista
- **THEN** las bandas se muestran como filas compactas con miniatura, y la próxima vez la app abre en lista

#### Scenario: Contador por formato
- **WHEN** "Soda Stereo" tiene 4 CDs y 1 vinilo y la usuaria está en "CDs"
- **THEN** la tarjeta de "Soda Stereo" indica 4 discos

#### Scenario: Banda sin imagen con tapas
- **WHEN** una banda no tiene imagen propia ni logo y 3 de sus CDs tienen tapa
- **THEN** en la pestaña "CDs" su tarjeta muestra un mosaico con esas tapas

#### Scenario: Banda sin imágenes
- **WHEN** ni la banda ni sus discos de ese formato tienen imagen, y la banda no tiene logo
- **THEN** la tarjeta muestra el nombre de la banda en grande

#### Scenario: Banda con logo
- **WHEN** "Iron Maiden" tiene logo y no tiene imagen propia
- **THEN** su tarjeta muestra el logo con sus colores sobre el mosaico oscurecido de sus tapas, y el nombre debajo

#### Scenario: Logo oscuro
- **WHEN** el logo de "Metallica" es un trazo negro sobre fondo transparente
- **THEN** la tarjeta lo muestra invertido (blanco) sobre el fondo oscuro

#### Scenario: Logo rojo
- **WHEN** la usuaria guarda el logo de "Slipknot", rojo puro sobre fondo transparente
- **THEN** la tarjeta lo muestra rojo, sin invertir

#### Scenario: Logo invertido de color
- **WHEN** un logo rojo oscuro con fondo transparente está marcado para invertirse
- **THEN** la tarjeta lo muestra en un rojo claro, no en celeste

#### Scenario: Logo azul marino
- **WHEN** la usuaria guarda un logo azul marino sobre fondo transparente
- **THEN** la tarjeta lo muestra en azul claro

#### Scenario: Tema claro
- **WHEN** la usuaria usa el tema claro
- **THEN** las tarjetas con logo mantienen el fondo oscuro y el logo se lee igual
