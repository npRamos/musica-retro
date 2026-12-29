## ADDED Requirements

### Requirement: Elegir géneros sugeridos con el teclado
En el campo para agregar géneros, las sugerencias SHALL poder elegirse con el teclado. Las flechas arriba y abajo MUST recorrer todas las opciones de la lista, incluida la de agregar el texto escrito, y abrir la lista si está cerrada y hay opciones. Enter MUST agregar solo la opción marcada o, si no hay ninguna, el texto escrito, y en ningún caso guardar el formulario. Escape MUST cerrar la lista sin cambiar lo escrito, y Tab MUST pasar al control siguiente sin agregar nada. La opción marcada MUST verse y anunciarse a los lectores de pantalla. Al abrir la lista, o al seguir escribiendo, MUST NOT haber ninguna opción marcada. Elegir con el dedo o el mouse MUST funcionar igual que sin teclado.

#### Scenario: Agregar una sugerencia con las flechas
- **WHEN** la usuaria escribe "thr", baja con la flecha hasta "thrash metal" y aprieta Enter
- **THEN** se agrega solo "thrash metal", el campo queda vacío con el foco y el formulario no se guarda

#### Scenario: Enter sin marcar
- **WHEN** la usuaria escribe "rock" sin marcar nada y aprieta Enter, y el catálogo sugiere "rock nacional"
- **THEN** se agrega "rock" y el formulario no se guarda

#### Scenario: Cerrar con Escape
- **WHEN** la usuaria aprieta Escape con la lista abierta
- **THEN** la lista se cierra, lo escrito no cambia y no se agrega ningún género

#### Scenario: Seguir con Tab
- **WHEN** la usuaria aprieta Tab con una sugerencia marcada
- **THEN** el foco pasa al control siguiente y no se agrega ningún género
