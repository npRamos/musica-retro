## ADDED Requirements

### Requirement: Controles distinguibles
Las líneas y los bordes que delimitan un control habilitado (campos, botones, chips que se tocan y selectores) MUST tener al menos 3:1 de contraste con el fondo, en cualquier combinación de tema y acento, también cuando el control está activo o con el foco. Los separadores, los marcos de las imágenes y las etiquetas que no se tocan MAY ser más tenues.

#### Scenario: Campo en el tema oscuro
- **WHEN** se muestra un formulario en el tema oscuro
- **THEN** la línea de cada campo tiene al menos 3:1 de contraste con el fondo

#### Scenario: Control activo o con el foco
- **WHEN** un campo tiene el foco o un chip está elegido, con el acento violeta o rojo
- **THEN** su línea o su borde tiene al menos 3:1 de contraste con el fondo

#### Scenario: Separadores tenues
- **WHEN** se muestra una lista en el tema oscuro
- **THEN** las líneas entre filas se ven más tenues que las de los campos
