## ADDED Requirements

### Requirement: Primera carga del catálogo
Mientras el dispositivo no tenga una copia del catálogo, el sistema MUST NOT indicar que la colección o una lista está vacía, ni que un disco o una banda no existe. Durante la carga, la pantalla principal SHALL mostrar un solo esqueleto con la forma de la vista elegida, y las pestañas SHALL reservar el lugar de sus cantidades para que nada se corra al llegar los datos. Si la carga no se puede completar, el sistema MUST indicar el motivo y ofrecer "Reintentar". Con una copia guardada, MUST mostrarla directamente, sin esqueleto.

#### Scenario: Dispositivo nuevo
- **WHEN** la usuaria entra por primera vez en un celular y el catálogo tarda en llegar
- **THEN** ve el esqueleto y después sus discos, sin ver antes "Todavía no hay vinilos"

#### Scenario: Colección vacía
- **WHEN** termina la primera carga y el catálogo no tiene discos
- **THEN** ve "Todavía no hay vinilos", con la opción de importar una lista

#### Scenario: Sin conexión en la primera carga
- **WHEN** no hay copia en el dispositivo ni conexión
- **THEN** el sistema indica que hace falta conexión para la primera carga y ofrece "Reintentar"

#### Scenario: Entrada directa a un disco
- **WHEN** la usuaria abre el link de un disco en un dispositivo sin copia
- **THEN** ve que se está cargando y después el disco, sin ver antes "No encontramos ese disco"

#### Scenario: Con copia guardada
- **WHEN** la usuaria abre la app en un dispositivo donde ya la usó
- **THEN** ve la copia guardada de inmediato, sin esqueleto

## MODIFIED Requirements

### Requirement: Navegación jerárquica
Las pantallas SHALL seguir una jerarquía: inicio → banda → detalle de disco → edición del disco → Completar; inicio → banda → edición de la banda; inicio → sorteo; inicio → Ajustes → sus pantallas. Las acciones que llevan a una pantalla de más arriba (guardar, completar, borrar, unir bandas, tocar el nombre de la banda en el detalle) MUST volver a la entrada de esa pantalla si ya está en el historial, y MUST NOT agregar una entrada nueva. Al volver a la ficha de una banda, la ficha MUST mostrar lo mismo que se había elegido en su selector. Ninguna acción SHALL dejar en el historial una pantalla repetida ni una pantalla de algo que ya no existe. Los saltos laterales (abrir un disco desde el buscador, "Ir al existente", abrir un disco desde la edición de una banda, abrir el disco sorteado, abrir la banda del disco sorteado, ir a "Completar géneros" desde el sorteo) SHALL agregar una entrada, y atrás MUST volver a la pantalla desde donde se saltó. La flecha ← del encabezado MUST llevar al mismo lugar que el botón atrás del celular. En un formulario con cambios sin guardar, las dos MUST preguntar antes de salir.

#### Scenario: Guardar la edición de un disco
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos", toca "Editar" y guarda
- **THEN** el sistema vuelve al detalle de "Signos", y un solo atrás la lleva a la pantalla de Soda Stereo

#### Scenario: Atrás desde la edición de un disco
- **WHEN** la usuaria usa atrás en la edición de "Signos" sin haber cambiado nada
- **THEN** el sistema vuelve al detalle de "Signos"

#### Scenario: Atrás desde una edición con cambios
- **WHEN** la usuaria cambió el año de "Signos" y usa atrás
- **THEN** el sistema pregunta antes de salir y, si elige "Salir sin guardar", vuelve al detalle de "Signos", sin pasos intermedios en el historial

#### Scenario: Completar desde la edición
- **WHEN** la usuaria, desde la edición de "Signos", abre "Completar" y confirma el candidato
- **THEN** el sistema vuelve al detalle de "Signos" y atrás la lleva a la pantalla de Soda Stereo, sin pasar por el formulario de edición

#### Scenario: Guardar la edición de una banda
- **WHEN** la usuaria abre Soda Stereo, toca "Editar banda" y guarda
- **THEN** el sistema vuelve a la pantalla de Soda Stereo, y un solo atrás la lleva a la grilla de bandas

#### Scenario: Unir bandas
- **WHEN** la usuaria renombra "Soda Estereo" a "Soda Stereo" desde su edición y confirma la unión
- **THEN** el sistema muestra la pantalla de Soda Stereo, y atrás la lleva a la grilla de bandas sin pasar por "Soda Estereo"

#### Scenario: Nombre de la banda en el detalle
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos" y toca el nombre de la banda
- **THEN** el sistema vuelve a la pantalla de Soda Stereo, y atrás la lleva a la grilla de bandas, no al detalle

#### Scenario: Volver a Todos desde un CD
- **WHEN** la usuaria entra a Soda Stereo desde "Vinilos", elige "Todos", abre un título que solo tiene en CD y usa atrás
- **THEN** el sistema vuelve a la ficha de Soda Stereo con "Todos" elegido, y otro atrás la lleva a la grilla de "Vinilos"

#### Scenario: Borrar un disco
- **WHEN** la usuaria borra "Signos" y Soda Stereo tiene otros CDs
- **THEN** el sistema vuelve a la pantalla de Soda Stereo, y atrás la lleva a la grilla de bandas

#### Scenario: Borrar el último disco de la banda
- **WHEN** la usuaria borra el único CD de Soda Stereo
- **THEN** el sistema vuelve a la grilla de CDs, y la pantalla vacía de Soda Stereo no queda en el historial

#### Scenario: Disco desde el buscador
- **WHEN** la usuaria busca "signos" en el inicio, abre el disco y usa atrás
- **THEN** el sistema vuelve al inicio con la búsqueda y los resultados como estaban

#### Scenario: Disco sorteado
- **WHEN** la usuaria sortea "Rust in Peace", toca "Ver disco" y usa atrás
- **THEN** el sistema vuelve al sorteo con "Rust in Peace" como resultado, y otro atrás la lleva al inicio

#### Scenario: Banda del disco sorteado
- **WHEN** la usuaria sortea "Rust in Peace", toca "Ver banda" y usa atrás
- **THEN** el sistema vuelve al sorteo con "Rust in Peace" como resultado, sin repetir la animación

#### Scenario: Flecha y atrás coinciden
- **WHEN** la usuaria toca la flecha ← del encabezado en cualquier pantalla de la app que tenga otra pantalla de la app detrás
- **THEN** el sistema lleva al mismo lugar que el botón atrás del celular

#### Scenario: Entrada directa a una pantalla
- **WHEN** la app se abre directamente en el detalle de "Signos" y la usuaria toca la flecha ←
- **THEN** el sistema muestra la pantalla de Soda Stereo
