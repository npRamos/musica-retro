## MODIFIED Requirements

### Requirement: Pendientes en la pantalla de banda
La ficha de una banda SHALL mostrar, debajo de sus discos y solo si hay alguno, una sección plegada "Pendientes" con la cantidad. Con un formato elegido en el selector, lista los deseados de la banda en ese formato o sin formato. Con "Todos", lista todos los deseados de la banda, y cada uno MUST mostrar su formato si lo tiene. Tocar un pendiente MUST abrir "Cargar". La ficha SHALL ofrecer también "Agregar a deseados", con la banda precargada y el formato en "Cualquiera".

#### Scenario: Ver los pendientes
- **WHEN** la usuaria entra a Soda Stereo en "Vinilos" y hay dos deseados de la banda en vinilo
- **THEN** ve "Pendientes (2)" plegado y, al abrirlo, esos dos discos

#### Scenario: Deseado sin formato
- **WHEN** un deseado de Soda Stereo no tiene formato
- **THEN** aparece en los pendientes de "Vinilos" y de "CDs"

#### Scenario: Deseado de otro formato
- **WHEN** la usuaria está en "CDs" y el único deseado de la banda es en vinilo
- **THEN** la pantalla no muestra la sección "Pendientes"

#### Scenario: Pendientes en Todos
- **WHEN** la usuaria elige "Todos" y la banda tiene un deseado en vinilo, uno en CD y uno sin formato
- **THEN** ve "Pendientes (3)", con la etiqueta de vinilo y la de CD en los dos primeros

#### Scenario: Agregar desde la banda
- **WHEN** la usuaria toca "Agregar a deseados" en la ficha de Soda Stereo
- **THEN** se abre el formulario con la banda precargada y el formato en "Cualquiera"
