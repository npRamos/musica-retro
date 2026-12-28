## ADDED Requirements

### Requirement: Errores de un formulario a la vista
Al intentar guardar un disco o un deseado con campos inválidos, el sistema MUST mostrar en pantalla el primer campo con error, con su mensaje, y darle el foco. Si el campo está dentro de una sección plegada, MUST abrirla. Cada campo con error MUST indicarlo también a los lectores de pantalla.

#### Scenario: Guardar sin completar nada
- **WHEN** la usuaria abre el alta en un celular, baja hasta el final y toca "Guardar" sin completar nada
- **THEN** la pantalla sube hasta "Banda", con "Falta la banda" a la vista y el foco en ese campo

#### Scenario: Falta el formato
- **WHEN** la usuaria completa banda y título, no elige formato y toca "Guardar"
- **THEN** la pantalla muestra el selector de formato con su error y el foco en su primera opción

#### Scenario: Error en una sección plegada
- **WHEN** la fecha de carga es inválida, "Más datos" está plegado y la usuaria toca "Guardar"
- **THEN** "Más datos" se abre, con la fecha y su error a la vista

#### Scenario: Mismo error dos veces
- **WHEN** la usuaria vuelve a bajar y toca "Guardar" sin haber corregido el error
- **THEN** la pantalla vuelve a llevarla al campo

### Requirement: Salir con cambios sin guardar
En el alta y la edición de un disco, en el alta de un deseado y en la edición de una banda, el sistema MUST preguntar antes de salir si hay cambios sin guardar, con las opciones "Seguir editando" y "Salir sin guardar". La pregunta MUST aparecer con la flecha ←, con el atrás del celular y con cualquier acción del formulario que lleve a otra pantalla. Sin cambios, MUST NOT preguntar. Los datos precargados al abrir y los que MusicBrainz completa solo MUST NOT contar como cambios. Al recargar o cerrar la pestaña con cambios, el sistema SHALL pedir la confirmación del navegador, donde esté disponible.

#### Scenario: Volver con cambios
- **WHEN** la usuaria escribió una banda en el alta y toca la flecha ←
- **THEN** el sistema pregunta si quiere salir sin guardar

#### Scenario: Seguir editando
- **WHEN** ante la pregunta, la usuaria elige "Seguir editando"
- **THEN** sigue en el formulario con todo lo que había cargado, incluidas las fotos

#### Scenario: Salir sin guardar
- **WHEN** ante la pregunta, la usuaria elige "Salir sin guardar"
- **THEN** el sistema va adonde iba y descarta los cambios

#### Scenario: Sin cambios
- **WHEN** la usuaria abre la edición de un disco, no toca nada y vuelve atrás
- **THEN** el sistema vuelve sin preguntar

#### Scenario: Alta desde un deseado
- **WHEN** la usuaria toca "Cargar" en un deseado, MusicBrainz trae la tapa y ella vuelve sin tocar nada
- **THEN** el sistema vuelve sin preguntar y el deseado sigue en la lista

#### Scenario: Guardar
- **WHEN** la usuaria cambia el título de un disco y toca "Guardar"
- **THEN** el sistema guarda y vuelve al detalle sin preguntar

#### Scenario: Ir a otra pantalla desde el formulario
- **WHEN** la usuaria cambió el nombre de una banda y toca uno de sus discos en la misma pantalla
- **THEN** el sistema pregunta antes de abrir el disco
