## ADDED Requirements

### Requirement: Buscar en la lista de deseados
Con algún deseado, la lista SHALL ofrecer un buscador que filtra por título de disco o nombre de banda, ignorando mayúsculas, tildes y espacios sobrantes. MUST funcionar sin conexión. Sin coincidencias, MUST indicarlo.

#### Scenario: Buscar por banda
- **WHEN** la usuaria escribe "soda"
- **THEN** ve solo los deseados de Soda Stereo

#### Scenario: Buscar sin tildes
- **WHEN** la usuaria escribe "cancion animal"
- **THEN** ve "Canción Animal"

#### Scenario: Sin coincidencias
- **WHEN** la búsqueda no coincide con ningún deseado
- **THEN** la pantalla indica que ese disco no está en la lista

#### Scenario: Limpiar
- **WHEN** la usuaria limpia el buscador
- **THEN** vuelve a ver la lista completa

### Requirement: Orden de la lista de deseados
La lista SHALL mostrar cuántos deseados se ven y el orden actual, y SHALL permitir elegir entre "Banda" (por banda y título, el de por defecto), "Disco (A-Z)" (por título) y "Agregados recientemente" (el último agregado, primero). El orden elegido MUST recordarse en el dispositivo y MUST aplicarse también a los resultados de la búsqueda.

#### Scenario: Por disco
- **WHEN** la usuaria elige "Disco (A-Z)"
- **THEN** los deseados quedan ordenados por título, sin importar la banda

#### Scenario: Recientes
- **WHEN** la usuaria elige "Agregados recientemente"
- **THEN** el último deseado agregado queda primero

#### Scenario: Se recuerda
- **WHEN** la usuaria elige un orden, sale y vuelve a la lista
- **THEN** la lista sigue con ese orden

## MODIFIED Requirements

### Requirement: Lista de deseados
Ajustes SHALL ofrecer la entrada "Lista de deseados", con la cantidad de deseados, que abre una pantalla con los discos que se quieren comprar, ordenados por banda y título salvo que se elija otro orden. Cada deseado MUST mostrar el disco, la banda y el formato, si tiene uno. La lista MUST ser compartida entre todos los miembros del catálogo. Sin conexión, la lista MUST poder consultarse, y agregar, quitar o cargar deseados MUST estar deshabilitado, indicando el motivo.

#### Scenario: Ver la lista
- **WHEN** la usuaria abre "Lista de deseados" desde Ajustes
- **THEN** ve los deseados ordenados por banda y título

#### Scenario: Lista compartida
- **WHEN** un miembro agrega un deseado
- **THEN** los demás miembros lo ven al sincronizar

#### Scenario: Lista vacía
- **WHEN** no hay deseados
- **THEN** la pantalla indica que la lista está vacía y ofrece agregar uno

#### Scenario: Sin conexión
- **WHEN** la usuaria abre la lista sin conexión
- **THEN** ve los deseados guardados en el dispositivo, sin poder agregar, quitar ni cargar
