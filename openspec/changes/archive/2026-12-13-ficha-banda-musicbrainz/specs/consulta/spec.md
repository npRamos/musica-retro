## ADDED Requirements

### Requirement: Datos de la banda en la ficha
La cabecera de la ficha de una banda SHALL mostrar, si los tiene, el tipo, el origen (zona y país, el país en castellano) y los años de actividad, en una línea con solo los datos que haya. Una banda que sigue activa MUST mostrarse con "hoy" como fin. Si tiene integrantes, la ficha SHALL ofrecer una sección "Integrantes" plegable, cerrada al entrar, con la cantidad. Adentro, cada integrante con sus roles y sus años, los actuales primero. Los datos MUST verse también sin conexión. Lo que se ve SHALL ser el dato corregido en la app si lo hay, o si no el de MusicBrainz.

#### Scenario: Banda con datos
- **WHEN** la usuaria abre la ficha de Soda Stereo, un grupo de Buenos Aires, Argentina, activo de 1982 a 1997
- **THEN** la cabecera muestra "Grupo · Buenos Aires, Argentina · 1982–1997"

#### Scenario: Banda activa
- **WHEN** la banda empezó en 1981 y sigue activa
- **THEN** los años se ven como "1981–hoy"

#### Scenario: Integrantes
- **WHEN** la usuaria toca "Integrantes (3)" en la ficha de Soda Stereo
- **THEN** ve a Gustavo Cerati, Zeta Bosio y Charly Alberti, cada uno con sus roles y años

#### Scenario: Banda sin datos
- **WHEN** la banda no tiene ninguno de estos datos
- **THEN** la cabecera no muestra la línea nueva ni la sección de integrantes

#### Scenario: Dato corregido
- **WHEN** MusicBrainz dice que la banda es de "Estados Unidos" y la usuaria lo corrigió a "Argentina"
- **THEN** la ficha muestra "Argentina"
