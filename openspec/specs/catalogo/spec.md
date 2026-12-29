# catalogo Specification

## Purpose
Cargar y mantener los discos y las bandas: altas con autocompletado, normalización de nombres para comparar, formato tipo título, detección de duplicados, edición, corrección y unión de bandas y borrado, con las escrituras habilitadas solo con conexión.
## Requirements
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

### Requirement: Autocompletado y creación de bandas
El sistema SHALL sugerir bandas existentes mientras la usuaria escribe. Si no elige ninguna, la banda MUST crearse al guardar el disco y desde ese momento quedar disponible para elegirla.

#### Scenario: Elegir banda existente
- **WHEN** la usuaria escribe "soda" y ya existe "Soda Stereo"
- **THEN** el sistema sugiere "Soda Stereo" y, al elegirla, el disco se asocia a esa banda

#### Scenario: Banda nueva
- **WHEN** la usuaria escribe una banda que no existe y guarda
- **THEN** el sistema crea la banda y la ofrece como sugerencia en las altas siguientes

#### Scenario: Banda escrita con otra forma
- **WHEN** existe "Soda Stereo" y la usuaria escribe "soda  stéreo " sin elegir la sugerencia
- **THEN** el sistema asocia el disco a "Soda Stereo" y no crea una banda nueva

### Requirement: Normalización para comparar
El sistema MUST considerar iguales dos nombres de banda, o dos títulos, que solo difieren en mayúsculas, tildes, espacios sobrantes, comillas tipográficas (’ ‘ “ ” frente a ' "), guiones tipográficos (‐ – — frente a -) o puntos suspensivos (… frente a ...). La app y la base MUST normalizar igual. Si al guardar la base encuentra una banda que la app no reconoció, el sistema MUST usar esa banda en vez de fallar.

#### Scenario: Comparación normalizada
- **WHEN** se compara "Él Mató a un Policía Motorizado" con "el mato a un policia motorizado"
- **THEN** el sistema los considera el mismo nombre

#### Scenario: Comillas tipográficas
- **WHEN** se compara "Don’t Stop" (de MusicBrainz) con "Don't Stop" (escrito a mano)
- **THEN** el sistema los considera el mismo título

#### Scenario: Guion tipográfico
- **WHEN** se edita un disco de "blink‐182" (con el guion de MusicBrainz) y se guarda sin cambiar la banda
- **THEN** el disco se guarda en la misma banda, sin error

### Requirement: Formato tipo título al crear
Al crear una banda o un disco (alta o importación), el sistema SHALL guardar el nombre y el título en formato tipo título: mayúscula inicial en cada palabra y conectores (de, la, los, y, the, of…) en minúscula salvo al inicio. El sistema MUST respetar las palabras escritas enteras en mayúsculas, salvo que todo el texto tenga varias palabras y esté en mayúsculas. Los nombres de banda elegidos de MusicBrainz MUST guardarse tal como vienen; los títulos de disco elegidos de MusicBrainz SHALL pasar por el mismo formato tipo título.

#### Scenario: Texto en minúsculas
- **WHEN** la usuaria crea la banda "los piojos"
- **THEN** el sistema la guarda y muestra como "Los Piojos"

#### Scenario: Conectores
- **WHEN** la usuaria crea el disco "divididos por la felicidad"
- **THEN** el sistema lo guarda como "Divididos por la Felicidad"

#### Scenario: Siglas
- **WHEN** la usuaria crea la banda "AC/DC"
- **THEN** el sistema la guarda como "AC/DC"

#### Scenario: Todo en mayúsculas
- **WHEN** la usuaria crea la banda "SODA STEREO"
- **THEN** el sistema la guarda como "Soda Stereo"

#### Scenario: Banda de MusicBrainz
- **WHEN** la usuaria elige de MusicBrainz la banda "Patricio Rey y sus Redonditos de Ricota"
- **THEN** el sistema la guarda exactamente así

#### Scenario: Título de MusicBrainz
- **WHEN** la usuaria elige de MusicBrainz el disco "Canción animal"
- **THEN** el sistema lo guarda como "Canción Animal"

### Requirement: Detección de duplicados
El sistema MUST detectar un alta de un disco que ya existe con la misma banda, el mismo título (normalizado) y el mismo formato. En ese caso MUST NOT crearlo y SHALL ofrecer sumar copias al existente.

#### Scenario: Disco regalado que ya tenía
- **WHEN** la usuaria carga "Soda Stereo – Signos – CD" y ya tiene ese disco con 1 copia
- **THEN** el sistema avisa "Ya lo tenés (1 copia)" y ofrece "Sumar copia" o "Cancelar"

#### Scenario: Sumar copia
- **WHEN** la usuaria acepta "Sumar copia" en el aviso de duplicado
- **THEN** el disco existente pasa a tener 2 copias y no se crea un ítem nuevo

#### Scenario: Mismo disco en otro formato
- **WHEN** la usuaria tiene "Signos" en CD y carga "Signos" en vinilo
- **THEN** el sistema lo guarda como un disco nuevo, sin aviso de duplicado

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

### Requirement: Corrección de bandas
El sistema SHALL permitir renombrar una banda y cambiar o quitar su imagen. El nombre editado MUST guardarse exactamente como se escribió. Si el nombre nuevo coincide (normalizado) con otra banda existente, el sistema SHALL ofrecer unir ambas. Al unir, la banda que queda MUST conservar sus géneros si ya estaban revisados; si no, MUST tomar los de la banda que desaparece.

Con conexión, la edición SHALL permitir enlazar la banda a un artista de MusicBrainz eligiéndolo entre las sugerencias del nombre, o volver a enlazarla a otro artista. Elegir un artista MUST poner su nombre tal como lo escribe MusicBrainz. La banda MUST enlazarse al guardar, y solo si el guardado termina sin conflicto. Si se unen dos bandas, la que queda MUST enlazarse al artista elegido cuando no estaba enlazada. Al enlazar, el sistema MUST buscar el logo si a la banda le falta, y MUST NOT reemplazar un logo existente. La edición MUST mostrar si la banda está enlazada y a qué artista.

#### Scenario: Renombrar
- **WHEN** la usuaria cambia "Soda Estereo" por "Soda Stereo" y no existe otra banda con ese nombre
- **THEN** el sistema renombra la banda, y todos sus discos la muestran con el nombre nuevo

#### Scenario: Unir bandas
- **WHEN** la usuaria renombra "Soda Estereo" a "Soda Stereo", ya existe "Soda Stereo", y confirma la unión
- **THEN** todos los discos pasan a "Soda Stereo" y la banda "Soda Estereo" deja de existir

#### Scenario: Unir con discos repetidos
- **WHEN** las dos bandas que se unen tienen el mismo disco en el mismo formato
- **THEN** queda un solo disco con la suma de las copias

#### Scenario: Unir conserva los géneros
- **WHEN** "Soda Stereo" no tiene géneros revisados, "Soda Estereo" tiene "new wave" y "pop rock", y se unen en "Soda Stereo"
- **THEN** "Soda Stereo" queda con "new wave" y "pop rock"

#### Scenario: Cancelar unión
- **WHEN** la usuaria cancela el diálogo de unión
- **THEN** ninguna banda se modifica

#### Scenario: Enlazar desde la edición
- **WHEN** la usuaria edita "Sabbath", sin enlazar, elige "Black Sabbath · GB" de las sugerencias de MusicBrainz y guarda
- **THEN** la banda se llama "Black Sabbath", queda enlazada a ese artista y, si no tenía logo, el sistema lo busca

#### Scenario: Escribir otra cosa después de elegir
- **WHEN** la usuaria elige "Black Sabbath" de MusicBrainz y después cambia el texto a "Black Sabbath (tributo)"
- **THEN** al guardar, la banda se renombra y no se enlaza a ese artista

#### Scenario: Enlazar y unir
- **WHEN** la usuaria elige de MusicBrainz un artista cuyo nombre coincide con otra banda sin enlazar del catálogo y confirma la unión
- **THEN** la banda que queda está enlazada al artista elegido

#### Scenario: Cancelar unión después de elegir un artista
- **WHEN** la usuaria elige de MusicBrainz un artista cuyo nombre coincide con otra banda del catálogo y cancela la unión
- **THEN** la banda no se renombra ni se enlaza

### Requirement: Borrado de disco
El sistema SHALL permitir borrar un disco previa confirmación explícita. Al borrarlo, MUST borrarse también su tapa.

#### Scenario: Borrar con confirmación
- **WHEN** la usuaria elige borrar un disco y confirma
- **THEN** el sistema elimina el disco y su tapa, y deja de mostrarlo

#### Scenario: Cancelar borrado
- **WHEN** la usuaria elige borrar un disco y cancela la confirmación
- **THEN** el disco no se modifica

### Requirement: Escritura solo con conexión
El sistema MUST deshabilitar el alta, la edición, el borrado, la importación y la subida de imágenes cuando no hay conexión con la base de datos, e indicar el motivo.

#### Scenario: Intento de alta sin conexión
- **WHEN** el dispositivo no tiene conexión
- **THEN** el botón de agregar disco aparece deshabilitado con el aviso "Sin conexión"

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

### Requirement: Corregir los datos de una banda
La edición de una banda SHALL permitir cambiar su tipo, origen (zona y país), años de actividad e integrantes (agregar, quitar y cambiar nombre, roles y años). Lo corregido MUST guardarse aparte de lo traído de MusicBrainz, campo por campo, y MUST tener prioridad sobre lo traído. Cada campo corregido SHALL indicarlo y ofrecer volver al valor de MusicBrainz. Una banda sin enlazar SHALL poder cargar estos datos a mano. Al unir dos bandas, la que queda MUST conservar sus datos y completar los que le falten con los de la otra.

#### Scenario: Corregir el país
- **WHEN** la usuaria cambia el país de la banda a "Argentina" en "Editar banda" y guarda
- **THEN** la ficha muestra "Argentina", y en la edición el país aparece como corregido

#### Scenario: Volver al de MusicBrainz
- **WHEN** la usuaria toca "Volver al de MusicBrainz" en el país corregido y guarda
- **THEN** la ficha vuelve a mostrar el país que trajo MusicBrainz

#### Scenario: Corregir integrantes
- **WHEN** la usuaria agrega un integrante que falta en MusicBrainz y guarda
- **THEN** la ficha muestra la lista con ese integrante, y "Actualizar" no lo saca

#### Scenario: Banda sin enlazar
- **WHEN** la banda no está enlazada y la usuaria carga "Rosario, Argentina" y "1995"
- **THEN** la ficha muestra esos datos, sin el pie de MusicBrainz

#### Scenario: Unir bandas
- **WHEN** la usuaria une "Los Redondos", sin datos, con "Patricio Rey y sus Redonditos de Ricota", que tiene datos
- **THEN** la banda que queda tiene los datos de la otra

### Requirement: Origen del disco
El sistema SHALL permitir indicar, en el alta y en la edición, dentro de "Más datos", si un disco fue una compra o un regalo y, si fue un regalo, quién lo hizo (opcional, hasta 100 caracteres). En el alta, el origen MUST arrancar en compra, y el formulario MUST decirlo sin abrir "Más datos". El origen MUST ser opcional: los discos sin origen MUST NOT mostrarse como comprados, y editarlos o importarlos MUST NOT asignarles uno. Cambiar el origen a compra o quitarlo MUST descartar quién lo regaló. Sumar copias a un disco existente MUST NOT cambiar su origen ni su fecha de carga. Al unir dos bandas con el mismo disco, el que queda MUST conservar su origen y, si no tenía, MUST tomar el del otro.

#### Scenario: Regalo con nombre
- **WHEN** la usuaria marca "Regalo", escribe "Juan" y guarda
- **THEN** el disco queda como regalo de Juan

#### Scenario: Regalo sin nombre
- **WHEN** la usuaria marca "Regalo" y guarda sin escribir quién lo hizo
- **THEN** el disco queda como regalo

#### Scenario: Alta sin tocar el origen
- **WHEN** la usuaria carga un disco y guarda sin abrir "Más datos"
- **THEN** el disco queda como compra

#### Scenario: Editar un disco sin origen
- **WHEN** la usuaria edita un disco que no tiene origen, sin tocarlo, y guarda
- **THEN** el disco sigue sin origen

#### Scenario: Quitar el origen
- **WHEN** la usuaria toca la opción que ya estaba elegida y guarda
- **THEN** el disco queda sin origen

#### Scenario: Pasa a compra
- **WHEN** un disco es regalo de Juan y la usuaria lo cambia a "Compra" y guarda
- **THEN** el disco queda como compra, sin nombre

#### Scenario: Unir bandas
- **WHEN** se unen dos bandas que tienen el mismo disco y solo el que desaparece es un regalo de Juan
- **THEN** el disco que queda es un regalo de Juan

### Requirement: Errores de un formulario a la vista
Al intentar guardar un disco o un deseado con campos inválidos, el sistema MUST mostrar en pantalla el primer campo con error, con su mensaje, y darle el foco. Si el campo está dentro de una sección plegada, MUST abrirla. Cada campo con error MUST indicarlo también a los lectores de pantalla.

#### Scenario: Guardar sin completar nada
- **WHEN** la usuaria abre el alta en un celular, baja hasta el final y toca "Guardar" sin completar nada
- **THEN** la pantalla sube hasta "Banda", con "Falta la banda" a la vista y el foco en ese campo

#### Scenario: Falta el formato
- **WHEN** la usuaria completa banda y título, no elige formato y toca "Guardar"
- **THEN** la pantalla muestra el selector de formato con su error y el foco en su primera opción

#### Scenario: Error en una sección plegada
- **WHEN** la fecha de carga es inválida, "Más datos" está plegado y la usuaria toca "Guardar"
- **THEN** "Más datos" se abre, con la fecha y su error a la vista

#### Scenario: Mismo error dos veces
- **WHEN** la usuaria vuelve a bajar y toca "Guardar" sin haber corregido el error
- **THEN** la pantalla vuelve a llevarla al campo

### Requirement: Salir con cambios sin guardar
En el alta y la edición de un disco, en el alta de un deseado y en la edición de una banda, el sistema MUST preguntar antes de salir si hay cambios sin guardar, con las opciones "Seguir editando" y "Salir sin guardar". La pregunta MUST aparecer con la flecha ←, con el atrás del celular y con cualquier acción del formulario que lleve a otra pantalla. Sin cambios, MUST NOT preguntar. Los datos precargados al abrir y los que MusicBrainz completa solo MUST NOT contar como cambios. Al recargar o cerrar la pestaña con cambios, el sistema SHALL pedir la confirmación del navegador, donde esté disponible.

#### Scenario: Volver con cambios
- **WHEN** la usuaria escribió una banda en el alta y toca la flecha ←
- **THEN** el sistema pregunta si quiere salir sin guardar

#### Scenario: Seguir editando
- **WHEN** ante la pregunta, la usuaria elige "Seguir editando"
- **THEN** sigue en el formulario con todo lo que había cargado, incluidas las fotos

#### Scenario: Salir sin guardar
- **WHEN** ante la pregunta, la usuaria elige "Salir sin guardar"
- **THEN** el sistema va adonde iba y descarta los cambios

#### Scenario: Sin cambios
- **WHEN** la usuaria abre la edición de un disco, no toca nada y vuelve atrás
- **THEN** el sistema vuelve sin preguntar

#### Scenario: Alta desde un deseado
- **WHEN** la usuaria toca "Cargar" en un deseado, MusicBrainz trae la tapa y ella vuelve sin tocar nada
- **THEN** el sistema vuelve sin preguntar y el deseado sigue en la lista

#### Scenario: Guardar
- **WHEN** la usuaria cambia el título de un disco y toca "Guardar"
- **THEN** el sistema guarda y vuelve al detalle sin preguntar

#### Scenario: Ir a otra pantalla desde el formulario
- **WHEN** la usuaria cambió el nombre de una banda y toca uno de sus discos en la misma pantalla
- **THEN** el sistema pregunta antes de abrir el disco

### Requirement: Elegir sugerencias con el teclado
En los campos de banda y de disco, las sugerencias SHALL poder elegirse con el teclado. Las flechas arriba y abajo MUST recorrer todas las opciones de la lista, incluidas "Usar tal cual" y "Reintentar", y abrir la lista si está cerrada y hay opciones. Enter MUST elegir la opción marcada, sin guardar el formulario, y Escape MUST cerrar la lista sin cambiar lo escrito. Tab MUST pasar al control siguiente sin elegir. La opción marcada MUST verse, quedar a la vista al recorrer la lista y anunciarse a los lectores de pantalla. Al abrir la lista, o al seguir escribiendo, MUST NOT haber ninguna opción marcada. Si llegan resultados nuevos, la marca MUST quedar en la misma opción. Elegir con el dedo o el mouse MUST funcionar igual que sin teclado.

#### Scenario: Elegir una banda con las flechas
- **WHEN** la usuaria escribe "soda", baja con la flecha hasta "Soda Stereo" y aprieta Enter
- **THEN** el campo queda con "Soda Stereo", la lista se cierra y el formulario no se guarda

#### Scenario: Elegir un disco agrupado
- **WHEN** la usuaria baja con la flecha desde el último disco del grupo Estudio
- **THEN** se marca el primer disco del grupo siguiente, sin pasar por el título del grupo

#### Scenario: Cerrar con Escape
- **WHEN** la usuaria aprieta Escape con la lista abierta
- **THEN** la lista se cierra, lo escrito no cambia y el foco sigue en el campo

#### Scenario: Seguir con Tab
- **WHEN** la usuaria aprieta Tab con una sugerencia marcada
- **THEN** el foco pasa al control siguiente del formulario y no se elige la sugerencia

#### Scenario: Llegan resultados de MusicBrainz
- **WHEN** hay una banda del catálogo marcada y llegan los artistas de MusicBrainz
- **THEN** la marca sigue en esa banda

#### Scenario: Enter sin marcar
- **WHEN** la usuaria escribe una banda y aprieta Enter sin marcar ninguna sugerencia
- **THEN** no se elige ninguna y el formulario se intenta guardar

