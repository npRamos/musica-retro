## MODIFIED Requirements

### Requirement: Alta de disco
El sistema SHALL permitir agregar un disco indicando banda, título y formato (`vinilo`, `cd` o `cassette`), con tapa, contratapa, año y lista de temas opcionales. La fecha de carga MUST registrarse automáticamente con el momento del alta y la cantidad de copias MUST valer 1 por defecto, editable antes de guardar.

#### Scenario: Alta con valores por defecto
- **WHEN** la usuaria carga banda "Sumo", título "Divididos por la felicidad", formato CD, y guarda sin tocar las copias
- **THEN** el sistema guarda el disco con 1 copia y la fecha de carga del momento

#### Scenario: Alta con varias copias
- **WHEN** la usuaria indica 2 copias antes de guardar
- **THEN** el sistema guarda el disco con 2 copias

#### Scenario: Campos obligatorios
- **WHEN** la usuaria intenta guardar sin banda, sin título o sin formato
- **THEN** el sistema no guarda e indica qué campo falta

#### Scenario: Alta con datos de MusicBrainz
- **WHEN** la usuaria guarda un disco elegido de MusicBrainz
- **THEN** el disco queda guardado con su año, su lista de temas y el enlace a la edición elegida

#### Scenario: Alta de un cassette
- **WHEN** la usuaria carga banda "Sumo", título "Llegando los monos", formato cassette, y guarda
- **THEN** el sistema guarda el disco como cassette y aparece en la pestaña "Otros"

### Requirement: Estado del disco
Al agregar o editar un disco, el sistema SHALL permitir, dentro de la sección plegada "Más datos", marcar etiquetas de estado y escribir una observación libre, ambas opcionales. Las etiquetas MUST depender del formato: Rayado, Muy rayado, Caja rota y Sin caja para CD; Rayado, Muy rayado, Tapa rota y Necesita funda para vinilo; Cinta enredada, Caja rota, Sin caja y Sin carátula para cassette. Rayado y Muy rayado MUST excluirse entre sí; las demás MUST poder combinarse. Si se cambia el formato, MUST quitarse las etiquetas que no corresponden al nuevo. La sección "Más datos" MUST estar plegada, salvo que el disco ya tenga un estado. Al sumar copias a un disco existente, su estado MUST NOT cambiar. Al unir dos bandas con el mismo disco, el disco que queda MUST tener las etiquetas de los dos, con Muy rayado en lugar de Rayado, y sus dos observaciones.

#### Scenario: Marcar el estado
- **WHEN** la usuaria edita un CD, abre "Más datos", marca "Rayado" y "Caja rota" y guarda
- **THEN** el disco queda con esos dos estados

#### Scenario: Estado al cargar
- **WHEN** la usuaria agrega un vinilo, abre "Más datos", marca "Necesita funda" y guarda
- **THEN** el disco queda con ese estado

#### Scenario: Oculto por defecto
- **WHEN** la usuaria abre la edición de un disco sin estado
- **THEN** las etiquetas no se ven hasta que abre "Más datos"

#### Scenario: Etiquetas según el formato
- **WHEN** la usuaria edita un vinilo
- **THEN** puede marcar "Tapa rota" y no ve "Caja rota"

#### Scenario: Rayado y muy rayado
- **WHEN** el disco tiene "Rayado" y la usuaria marca "Muy rayado"
- **THEN** queda solo "Muy rayado"

#### Scenario: Observación
- **WHEN** la usuaria escribe "Una de las dos copias está rayada" y guarda
- **THEN** el disco queda con esa observación

#### Scenario: Cambiar de formato
- **WHEN** la usuaria cambia un CD con "Rayado" y "Caja rota" a vinilo y guarda
- **THEN** el disco queda solo con "Rayado"

#### Scenario: Sumar una copia
- **WHEN** la usuaria carga un disco repetido marcando "Rayado" y acepta "Sumar copia"
- **THEN** el disco existente suma la copia y conserva el estado que tenía

#### Scenario: Unir bandas con el mismo disco
- **WHEN** se unen dos bandas con el mismo CD, uno "Rayado" y otro "Muy rayado" y "Sin caja"
- **THEN** queda un solo disco con "Muy rayado" y "Sin caja"

#### Scenario: Etiquetas del cassette
- **WHEN** la usuaria edita un cassette y abre "Más datos"
- **THEN** puede marcar "Cinta enredada", "Caja rota", "Sin caja" y "Sin carátula", y no ve "Rayado"

#### Scenario: De CD a cassette
- **WHEN** la usuaria cambia un CD con "Rayado" y "Caja rota" a cassette y guarda
- **THEN** el disco queda solo con "Caja rota"
