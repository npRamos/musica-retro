## MODIFIED Requirements

### Requirement: Buscador
El sistema SHALL ofrecer un buscador siempre visible que filtra por título de disco y nombre de banda dentro de la pestaña activa, ignorando mayúsculas, tildes, signos y espacios sobrantes. Cada palabra escrita MUST coincidir con una parte del nombre de la banda o del título del disco, en cualquier orden. Si lo escrito son solo signos, MUST buscarse tal cual en el título o en la banda. Con texto en el buscador, MUST mostrar directamente los discos que coinciden. Si hay coincidencias en otras pestañas, MUST avisarlo con un acceso por cada una que lleve a esa pestaña con la misma búsqueda.

Con texto en el buscador, MUST mostrar también, después de los discos, los deseados que coinciden con la misma regla, de cualquier formato, cada uno con "Cargar", que abre el alta desde ese deseado. Si no hay discos que coincidan en ninguna pestaña, MUST ofrecer agregar lo escrito, eligiendo si es la banda o el disco. Sin conexión, cargar y agregar MUST estar deshabilitado.

#### Scenario: Buscar por título
- **WHEN** la usuaria, en "CDs", escribe "senales"
- **THEN** el sistema muestra "Señales" de Callejeros, si lo tiene en CD

#### Scenario: Banda y disco juntos
- **WHEN** la usuaria tiene "Painkiller" de Judas Priest y escribe "judas priest painkiller" o "painkiller judas"
- **THEN** el sistema muestra "Painkiller"

#### Scenario: Una palabra que no coincide
- **WHEN** la usuaria tiene "Painkiller" de Judas Priest y escribe "judas priest turbo"
- **THEN** el sistema no muestra "Painkiller"

#### Scenario: Sin los signos del nombre
- **WHEN** la usuaria escribe "acdc", "ac dc" o "ac/dc"
- **THEN** el sistema muestra los discos de AC/DC

#### Scenario: Solo signos
- **WHEN** la usuaria escribe "!!!"
- **THEN** el sistema muestra solo los discos que tienen "!!!" en el título o en la banda

#### Scenario: Lo tiene en otro formato
- **WHEN** la usuaria, en "Vinilos", busca "signos" y solo lo tiene en CD
- **THEN** el sistema indica que no lo tiene en vinilo y muestra "También lo tenés en CD (1)", que lleva a esa pestaña con la búsqueda

#### Scenario: Sin resultados en ningún formato
- **WHEN** la búsqueda no coincide con ningún disco de ninguna pestaña
- **THEN** el sistema indica "No lo tenés" y ofrece agregarlo, eligiendo si lo escrito es la banda o el disco

#### Scenario: Agregar lo buscado como banda
- **WHEN** la usuaria busca "Judas Priest", no tiene nada de esa banda y elige "Es la banda"
- **THEN** el alta se abre con "Judas Priest" en Banda, Disco vacío y el formato de la pestaña

#### Scenario: Agregar lo buscado como disco
- **WHEN** la usuaria busca "Painkiller", no lo tiene y elige "Es el disco"
- **THEN** el alta se abre con "Painkiller" en Disco, Banda vacío y el formato de la pestaña

#### Scenario: Está en deseados
- **WHEN** la usuaria busca "painkiller", no lo tiene y está en deseados
- **THEN** el sistema indica "No lo tenés, pero está en deseados" y muestra el deseado con "Cargar"

#### Scenario: Cargar desde el buscador
- **WHEN** la usuaria toca "Cargar" en un deseado que encontró con el buscador y guarda el disco
- **THEN** el disco queda cargado y el deseado deja de estar en la lista

#### Scenario: Tiene unos y desea otro
- **WHEN** la usuaria busca "soda", tiene "Signos" y "Dynamo" está en deseados
- **THEN** ve "Signos" y, debajo, "Dynamo" en "En deseados"

#### Scenario: Lo tiene en dos pestañas más
- **WHEN** la usuaria, en "Vinilos", busca "divididos" y lo tiene en CD y en cassette
- **THEN** el sistema muestra "También lo tenés en CD (1)" y "También lo tenés en cassette (1)", cada uno con su acceso
