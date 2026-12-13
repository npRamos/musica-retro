## MODIFIED Requirements

### Requirement: Pestañas por formato
La pantalla principal SHALL tener las pestañas "Vinilos" y "CDs" y, si hay al menos un disco en cassette, "Otros", cada una con la cantidad de discos de sus formatos. "Otros" agrupa los formatos que no tienen pestaña propia (por ahora, el cassette). Cada pestaña MUST mostrar solo las bandas que tienen al menos un disco en sus formatos. En "Otros", cada disco y cada banda MUST indicar su formato. El sistema SHALL recordar en el dispositivo la última pestaña elegida; si era "Otros" y ya no hay discos de esos formatos, MUST abrir en "Vinilos".

#### Scenario: Cambiar de pestaña
- **WHEN** la usuaria toca la pestaña "CDs"
- **THEN** el sistema muestra solo las bandas con al menos un CD

#### Scenario: Banda con un solo formato
- **WHEN** una banda tiene discos solo en vinilo
- **THEN** aparece en la pestaña "Vinilos" y no en "CDs"

#### Scenario: Recordar pestaña
- **WHEN** la usuaria cierra la app estando en "CDs" y la vuelve a abrir
- **THEN** el sistema abre en la pestaña "CDs"

#### Scenario: Otros con un cassette
- **WHEN** la usuaria tiene un cassette de Sumo
- **THEN** ve la pestaña "Otros 1" y, en ella, a Sumo con la etiqueta de cassette

#### Scenario: Sin cassettes
- **WHEN** la usuaria no tiene ningún cassette
- **THEN** la pantalla principal muestra solo "Vinilos" y "CDs"

#### Scenario: Agregar desde Otros
- **WHEN** la usuaria toca "+" en la pestaña "Otros"
- **THEN** el formulario de alta se abre con el formato cassette precargado

### Requirement: Pantalla de banda
Al tocar una banda, el sistema SHALL mostrar su ficha. La ficha empieza con una cabecera que tiene:
- la imagen de la banda (la misma que su tarjeta de la grilla, con las tapas de sus formatos);
- sus géneros, si tiene;
- cuántos discos tiene en cada formato (solo los que tiene) y, si hay, cuántos títulos están en más de un formato;
- si está enlazada a MusicBrainz, "Ver en MusicBrainz", que abre la página del artista en otra pestaña.

Si la banda tiene discos en más de un formato, la ficha SHALL ofrecer un selector con "Todos" y una opción por cada formato que tiene (por ejemplo, "Todos · Vinilos · Cassettes"), con la cantidad de cada opción. El selector MUST arrancar en el formato de la pestaña desde donde se entró (desde "Otros", el primero de esos formatos que tenga la banda), y MUST NOT agregar entradas al historial al cambiarlo. Si la banda tiene un solo formato, MUST NOT mostrarse el selector y la ficha muestra ese formato.

Con un formato elegido, la ficha SHALL mostrar los discos de ese formato. En "Todos", SHALL mostrar cada título una sola vez: un título que está en varios formatos es una sola tarjeta. Cada tarjeta MUST mostrar los formatos en que se tiene. Tocar la tarjeta MUST abrir el primero de sus formatos en el orden vinilo, CD, cassette.

Los discos se muestran en la vista (cuadrícula o lista) elegida y ordenados por año (del más antiguo al más nuevo), salvo que la usuaria elija otro orden, con la tapa, el título, el año y la cantidad de copias de cada disco. Los discos sin año MUST ir al final, ordenados por título. El botón atrás del dispositivo MUST volver a la grilla de bandas.

#### Scenario: Entrar a una banda
- **WHEN** la usuaria toca "Soda Stereo" en la pestaña "CDs"
- **THEN** el sistema muestra la ficha de Soda Stereo con el selector en "CDs" y solo sus CDs en la lista

#### Scenario: Datos de la banda
- **WHEN** Soda Stereo tiene logo, está enlazada a MusicBrainz y tiene 8 vinilos y 5 CDs, 2 de ellos en los dos formatos
- **THEN** la cabecera muestra el logo, sus géneros, "8 vinilos · 5 CDs · 2 en más de un formato" y "Ver en MusicBrainz"

#### Scenario: Banda sin enlazar
- **WHEN** la banda no está enlazada a MusicBrainz
- **THEN** la cabecera no muestra "Ver en MusicBrainz"

#### Scenario: Ver todo
- **WHEN** la usuaria elige "Todos" en la ficha de Soda Stereo, que tiene "Signos" en vinilo y en CD y "Comfort y música para volar" solo en CD
- **THEN** ve "Signos" una sola vez, con las etiquetas de vinilo y CD, y "Comfort y música para volar" con la etiqueta de CD

#### Scenario: Abrir un título de los dos formatos
- **WHEN** en "Todos" la usuaria toca "Signos", que tiene en vinilo y en CD
- **THEN** se abre el detalle del vinilo de "Signos"

#### Scenario: Banda de un solo formato
- **WHEN** la usuaria entra a una banda que solo tiene vinilos
- **THEN** la ficha no muestra el selector y lista sus vinilos

#### Scenario: Cambiar el selector no suma historial
- **WHEN** la usuaria entra a Soda Stereo desde "Vinilos", elige "Todos", después "CDs", y usa atrás
- **THEN** el sistema vuelve a la grilla de "Vinilos"

#### Scenario: Géneros de la banda
- **WHEN** la usuaria entra a "Megadeth", que tiene "thrash metal", "heavy metal" y "speed metal"
- **THEN** ve esos tres géneros en la cabecera

#### Scenario: Banda sin géneros
- **WHEN** la banda no tiene géneros
- **THEN** la cabecera no muestra la fila de géneros

#### Scenario: Discografía por año
- **WHEN** la usuaria tiene en CD "Doble Vida" (1988), "Signos" (1986) y "Dynamo" (1992) y entra a Soda Stereo
- **THEN** los discos aparecen en el orden Signos, Doble Vida, Dynamo

#### Scenario: Discos sin año
- **WHEN** la banda tiene un disco sin año
- **THEN** ese disco aparece después de los que tienen año

#### Scenario: Volver
- **WHEN** la usuaria usa el botón atrás del celular en la ficha de la banda
- **THEN** el sistema vuelve a la grilla de bandas de la misma pestaña

#### Scenario: Agregar desde la banda
- **WHEN** la usuaria toca "+" en la ficha de una banda con el selector en "CDs"
- **THEN** el formulario de alta se abre con la banda y el formato CD precargados

#### Scenario: Agregar desde Todos
- **WHEN** la usuaria entró desde "Vinilos", eligió "Todos" y toca "+"
- **THEN** el formulario de alta se abre con la banda y el formato vinilo precargados

#### Scenario: Banda con cassette
- **WHEN** Sumo tiene 3 vinilos y 1 cassette y la usuaria entra desde "Otros"
- **THEN** la ficha muestra "3 vinilos · 1 cassette", el selector "Todos · Vinilos · Cassettes" en "Cassettes" y el cassette en la lista

#### Scenario: Tres formatos
- **WHEN** la banda tiene discos en vinilo, CD y cassette
- **THEN** el selector ofrece "Todos · Vinilos · CDs · Cassettes" y entra en el ancho de la pantalla

### Requirement: Buscador
El sistema SHALL ofrecer un buscador siempre visible que filtra por título de disco o nombre de banda dentro de la pestaña activa, ignorando mayúsculas, tildes y espacios sobrantes. Con texto en el buscador, MUST mostrar directamente los discos que coinciden. Si hay coincidencias en otras pestañas, MUST avisarlo con un acceso por cada una que lleve a esa pestaña con la misma búsqueda.

#### Scenario: Buscar por título
- **WHEN** la usuaria, en "CDs", escribe "senales"
- **THEN** el sistema muestra "Señales" de Callejeros, si lo tiene en CD

#### Scenario: Lo tiene en otro formato
- **WHEN** la usuaria, en "Vinilos", busca "signos" y solo lo tiene en CD
- **THEN** el sistema indica que no lo tiene en vinilo y muestra "También lo tenés en CD (1)", que lleva a esa pestaña con la búsqueda

#### Scenario: Sin resultados en ningún formato
- **WHEN** la búsqueda no coincide con ningún disco de ninguna pestaña
- **THEN** el sistema indica "No lo tenés" y ofrece agregarlo con el texto buscado y el formato de la pestaña precargados

#### Scenario: Lo tiene en dos pestañas más
- **WHEN** la usuaria, en "Vinilos", busca "divididos" y lo tiene en CD y en cassette
- **THEN** el sistema muestra "También lo tenés en CD (1)" y "También lo tenés en cassette (1)", cada uno con su acceso

### Requirement: Mismo disco en el otro formato
Si la banda tiene el mismo título también en otros formatos, el detalle del disco SHALL ofrecer un acceso por cada uno ("También en CD", "También en vinilo", "También en cassette"), que abre el detalle de ese otro disco. El cambio MUST NOT agregar entradas al historial, igual que deslizar entre discos. La comparación del título MUST ignorar mayúsculas y tildes.

#### Scenario: Del vinilo al CD
- **WHEN** la usuaria está en el detalle del vinilo de "Signos" y también lo tiene en CD
- **THEN** ve "También en CD" y, al tocarlo, el detalle del CD de "Signos"

#### Scenario: Atrás después de cambiar de formato
- **WHEN** la usuaria entró a Soda Stereo, abrió el vinilo de "Signos", tocó "También en CD" y usa atrás
- **THEN** el sistema vuelve a la ficha de Soda Stereo

#### Scenario: Solo en un formato
- **WHEN** el disco no está en ningún otro formato
- **THEN** el detalle no muestra esa opción

#### Scenario: En tres formatos
- **WHEN** la usuaria está en el vinilo de "Signos" y también lo tiene en CD y en cassette
- **THEN** ve "También en CD" y "También en cassette"
