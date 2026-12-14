## MODIFIED Requirements

### Requirement: Cambiar de disco deslizando
En el detalle de un disco, deslizar horizontalmente fuera de la imagen SHALL pasar al disco anterior o siguiente de la misma banda y el mismo formato, en el orden elegido para la pantalla de la banda. Deslizar sobre la imagen MUST cambiar solo entre tapa y contratapa, y MUST NOT cambiar de disco, aunque el disco no tenga contratapa. El gesto MUST NOT tener botones ni indicadores visibles. En el primer y el último disco, deslizar hacia el extremo MUST NOT hacer nada. Cambiar de disco MUST NOT agregar entradas al historial. Con una capa abierta, el gesto MUST NOT cambiar de disco. El desplazamiento vertical MUST seguir funcionando igual.

#### Scenario: Disco siguiente
- **WHEN** la usuaria está en "Signos", con "Doble Vida" después en el orden de la banda, y desliza hacia la izquierda sobre los datos del disco
- **THEN** el sistema muestra el detalle de "Doble Vida", desde la tapa y desde arriba

#### Scenario: Disco anterior
- **WHEN** la usuaria está en "Doble Vida" y desliza hacia la derecha sobre los datos del disco
- **THEN** el sistema muestra el detalle de "Signos"

#### Scenario: Sobre la imagen
- **WHEN** la usuaria desliza sobre la tapa de un disco con contratapa
- **THEN** se muestra la contratapa y sigue en el mismo disco

#### Scenario: Sobre la imagen en el extremo
- **WHEN** la usuaria está viendo la contratapa y sigue deslizando hacia el mismo lado sobre la imagen
- **THEN** sigue en el mismo disco

#### Scenario: Disco sin contratapa
- **WHEN** el disco solo tiene tapa y la usuaria desliza sobre ella
- **THEN** sigue en el mismo disco

#### Scenario: Último disco
- **WHEN** la usuaria está en el último disco de la banda en ese formato y desliza hacia la izquierda
- **THEN** sigue en el mismo disco

#### Scenario: Solo discos del mismo formato
- **WHEN** la usuaria está en un CD de una banda que también tiene vinilos
- **THEN** al deslizar solo pasa por los CDs de esa banda

#### Scenario: Atrás después de deslizar
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos", desliza dos discos y usa atrás
- **THEN** el sistema vuelve a la pantalla de Soda Stereo

#### Scenario: Con el visor abierto
- **WHEN** la usuaria tiene la tapa abierta en el visor y la desliza
- **THEN** el visor pasa a la contratapa (si la tiene) y sigue en el mismo disco

#### Scenario: Scroll vertical
- **WHEN** la usuaria desplaza el detalle hacia abajo con un movimiento apenas inclinado
- **THEN** la pantalla se desplaza y sigue en el mismo disco
