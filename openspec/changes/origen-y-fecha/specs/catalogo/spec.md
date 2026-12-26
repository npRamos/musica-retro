## ADDED Requirements

### Requirement: Origen del disco
El sistema SHALL permitir indicar, en el alta y en la edición, dentro de "Más datos", si un disco fue una compra o un regalo y, si fue un regalo, quién lo hizo (opcional, hasta 100 caracteres). El origen MUST ser opcional: los discos sin origen MUST NOT mostrarse como comprados. Cambiar el origen a compra o quitarlo MUST descartar quién lo regaló. Sumar copias a un disco existente MUST NOT cambiar su origen ni su fecha de carga. Al unir dos bandas con el mismo disco, el que queda MUST conservar su origen y, si no tenía, MUST tomar el del otro.

#### Scenario: Regalo con nombre
- **WHEN** la usuaria marca "Regalo", escribe "Juan" y guarda
- **THEN** el disco queda como regalo de Juan

#### Scenario: Regalo sin nombre
- **WHEN** la usuaria marca "Regalo" y guarda sin escribir quién lo hizo
- **THEN** el disco queda como regalo

#### Scenario: Sin indicar
- **WHEN** la usuaria guarda un disco sin elegir origen
- **THEN** el disco queda sin origen

#### Scenario: Quitar el origen
- **WHEN** la usuaria toca la opción que ya estaba elegida y guarda
- **THEN** el disco queda sin origen

#### Scenario: Pasa a compra
- **WHEN** un disco es regalo de Juan y la usuaria lo cambia a "Compra" y guarda
- **THEN** el disco queda como compra, sin nombre

#### Scenario: Unir bandas
- **WHEN** se unen dos bandas que tienen el mismo disco y solo el que desaparece es un regalo de Juan
- **THEN** el disco que queda es un regalo de Juan

## MODIFIED Requirements

### Requirement: Alta de disco
El sistema SHALL permitir agregar un disco indicando banda, título y formato (`vinilo`, `cd` o `cassette`), con tapa, contratapa, año y lista de temas opcionales. La fecha de carga MUST ser por defecto la del momento del alta y MUST poder cambiarse antes de guardar, dentro de "Más datos", por otra que no sea futura; la cantidad de copias MUST valer 1 por defecto, editable antes de guardar.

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

#### Scenario: Alta con otra fecha
- **WHEN** la usuaria abre "Más datos", elige el 20/12/2026 como fecha de carga y guarda el 26/12/2026
- **THEN** el disco queda con fecha 20 de diciembre de 2026 y se ordena con ella en "Última compra"

#### Scenario: Alta con fecha futura
- **WHEN** la usuaria elige una fecha posterior a hoy en el alta
- **THEN** el sistema no guarda e indica que la fecha no puede ser futura

### Requirement: Edición de disco
El sistema SHALL permitir modificar el título, la banda, el formato, las copias (entero ≥ 1), el año (entre 1900 y 2100, opcional), la tapa, la contratapa, un link de Spotify opcional (que MUST ser de un álbum o de una playlist de `open.spotify.com` y MUST guardarse sin parámetros) y, dentro de una sección plegada "Más datos", la fecha de carga (que MUST NOT ser futura) y el origen. El título editado MUST guardarse exactamente como se escribió. Si la edición lo convierte en un disco que ya existe, el sistema MUST NOT guardarla y SHALL ofrecer ir al disco existente.

#### Scenario: Corregir título
- **WHEN** la usuaria cambia el título "Sigons" por "Signos" y guarda
- **THEN** el sistema guarda "Signos" tal cual

#### Scenario: Copias inválidas
- **WHEN** la usuaria intenta guardar 0 copias
- **THEN** el sistema no guarda e indica que el mínimo es 1

#### Scenario: Link de Spotify inválido
- **WHEN** la usuaria pega un link que no es de `open.spotify.com`
- **THEN** el sistema no lo guarda e indica el error

#### Scenario: Link de Spotify que no es de un álbum ni de una playlist
- **WHEN** la usuaria pega el link de un perfil o de un tema de Spotify
- **THEN** el sistema no lo guarda e indica que tiene que ser el link de un álbum o una playlist

#### Scenario: Link de Spotify con parámetros
- **WHEN** la usuaria pega `https://open.spotify.com/album/abc?si=123` y guarda
- **THEN** el sistema guarda `https://open.spotify.com/album/abc`

#### Scenario: Link de una playlist
- **WHEN** la usuaria pega `https://open.spotify.com/playlist/abc?si=123` y guarda
- **THEN** el sistema guarda `https://open.spotify.com/playlist/abc`

#### Scenario: Editar un disco con una playlist guardada
- **WHEN** el disco tiene guardada una playlist de Spotify y la usuaria solo cambia su estado a "Rayado" y guarda
- **THEN** el sistema guarda el estado y conserva el link de la playlist

#### Scenario: Edición que genera duplicado
- **WHEN** la usuaria cambia el formato de "Signos" de CD a vinilo y ya tiene "Signos" en vinilo
- **THEN** el sistema no guarda, avisa "Ya tenés ese disco" y ofrece ir al existente

#### Scenario: Año a mano
- **WHEN** la usuaria escribe el año 1994 en un disco que no está en MusicBrainz y guarda
- **THEN** el disco queda con año 1994 y se ordena con ese año dentro de su banda

#### Scenario: Año inválido
- **WHEN** la usuaria escribe el año 94
- **THEN** el sistema no guarda e indica que el año tiene que tener 4 cifras

#### Scenario: Fecha de carga oculta
- **WHEN** la usuaria abre la edición de un disco
- **THEN** la fecha de carga no se ve hasta que abre "Más datos"

#### Scenario: Corregir la fecha de carga
- **WHEN** la usuaria cambia la fecha de carga de un disco importado al 15/03/2019 y guarda
- **THEN** el detalle muestra "15 de marzo de 2019" y el disco se ordena con esa fecha en "Última compra"

#### Scenario: Fecha futura
- **WHEN** la usuaria elige una fecha posterior a hoy
- **THEN** el sistema no guarda e indica que la fecha no puede ser futura
