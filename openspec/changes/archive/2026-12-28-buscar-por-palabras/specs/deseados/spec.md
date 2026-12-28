## MODIFIED Requirements

### Requirement: Buscar en la lista de deseados
Con algún deseado, la lista SHALL ofrecer un buscador que filtra por título de disco y nombre de banda con la misma regla que el buscador de la colección: cada palabra escrita MUST coincidir con una parte de la banda o del título, en cualquier orden, ignorando mayúsculas, tildes, signos y espacios sobrantes. MUST funcionar sin conexión. Sin coincidencias, MUST indicarlo.

#### Scenario: Buscar por banda
- **WHEN** la usuaria escribe "soda"
- **THEN** ve solo los deseados de Soda Stereo

#### Scenario: Buscar sin tildes
- **WHEN** la usuaria escribe "cancion animal"
- **THEN** ve "Canción Animal"

#### Scenario: Banda y disco juntos
- **WHEN** la usuaria escribe "soda signos" o "signos soda"
- **THEN** ve "Signos" de Soda Stereo

#### Scenario: Sin los signos del nombre
- **WHEN** la usuaria escribe "acdc", "ac dc" o "ac/dc"
- **THEN** ve los deseados de AC/DC

#### Scenario: Sin coincidencias
- **WHEN** la búsqueda no coincide con ningún deseado
- **THEN** la pantalla indica que ese disco no está en la lista

#### Scenario: Limpiar
- **WHEN** la usuaria limpia el buscador
- **THEN** vuelve a ver la lista completa
