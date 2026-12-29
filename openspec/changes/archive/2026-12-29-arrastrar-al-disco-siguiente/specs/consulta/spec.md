## MODIFIED Requirements

### Requirement: Cambiar de disco deslizando
En el detalle de un disco, deslizar horizontalmente fuera de la imagen SHALL pasar al disco anterior o siguiente de la misma banda y el mismo formato, en el orden elegido para la pantalla de la banda. Deslizar sobre la imagen MUST cambiar solo entre tapa y contratapa, y MUST NOT cambiar de disco, aunque el disco no tenga contratapa. Mientras se arrastra, el disco SHALL seguir al dedo y el de al lado MUST entrar desde el borde; al soltar, MUST terminar de pasar o volver a su lugar. El gesto MUST NOT tener botones ni indicadores visibles en reposo. En el primer y el último disco, arrastrar hacia el extremo MUST NOT cambiar de disco: el disco cede apenas y vuelve. Las flechas ← y → del teclado MUST pasar al anterior y al siguiente, salvo con el foco en la imagen. Con movimiento reducido, el cambio MUST ser sin animación. Cambiar de disco MUST NOT agregar entradas al historial. Con una capa abierta, el gesto MUST NOT cambiar de disco. El desplazamiento vertical MUST seguir funcionando igual.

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

#### Scenario: Se ve el disco de al lado
- **WHEN** la usuaria arrastra "Signos" hacia la izquierda sin soltar
- **THEN** "Signos" se corre con el dedo y "Doble Vida" entra desde la derecha, con su tapa y su título

#### Scenario: Se arrepiente
- **WHEN** la usuaria arrastra apenas hacia un costado y suelta
- **THEN** el disco vuelve a su lugar y sigue siendo el mismo

#### Scenario: Con el teclado
- **WHEN** la usuaria está en "Signos" y aprieta →
- **THEN** el sistema muestra "Doble Vida", sin agregar entradas al historial

#### Scenario: Soltar sobre un botón
- **WHEN** la usuaria arrastra de costado empezando sobre "Editar" y suelta
- **THEN** no se abre la edición
