## MODIFIED Requirements

### Requirement: Buscador
El sistema SHALL ofrecer un buscador siempre visible que filtra por título de disco y nombre de banda dentro de la pestaña activa, ignorando mayúsculas, tildes, signos y espacios sobrantes. Cada palabra escrita MUST coincidir con una parte del nombre de la banda o del título del disco, en cualquier orden. Si lo escrito son solo signos, MUST buscarse tal cual en el título o en la banda. Con texto en el buscador, MUST mostrar directamente los discos que coinciden. Si hay coincidencias en otras pestañas, MUST avisarlo con un acceso por cada una que lleve a esa pestaña con la misma búsqueda.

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
- **THEN** el sistema indica "No lo tenés" y ofrece agregarlo con el texto buscado y el formato de la pestaña precargados

#### Scenario: Lo tiene en dos pestañas más
- **WHEN** la usuaria, en "Vinilos", busca "divididos" y lo tiene en CD y en cassette
- **THEN** el sistema muestra "También lo tenés en CD (1)" y "También lo tenés en cassette (1)", cada uno con su acceso
