# consulta Specification

## Purpose
Recorrer y buscar la colección desde el celular: pestañas de vinilos y CDs, bandas en cuadrícula o lista, orden elegible, pantallas de banda y de disco, buscador, enlace a Spotify, consulta sin conexión e instalación en la pantalla de inicio.
## Requirements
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

### Requirement: Bandas en cuadrícula o lista
Dentro de cada pestaña, el sistema SHALL mostrar las bandas como tarjetas grandes en cuadrícula (estilo álbumes) o como lista compacta. La vista por defecto MUST ser cuadrícula y la elección SHALL recordarse en el dispositivo. Cada tarjeta MUST mostrar el nombre de la banda, la cantidad de discos en ese formato y una imagen: la de la banda si tiene; si no, y la banda tiene logo, el logo sobre el mosaico oscurecido de sus tapas de ese formato (o sobre un fondo de color si no hay tapas); si no tiene logo, el mosaico con las tapas, y si no hay tapas, una tarjeta tipográfica con su nombre. El logo MUST mostrarse sobre un fondo oscuro, con sus colores originales, salvo los logos marcados para invertirse. Al guardar un logo, el sistema MUST marcarlo para invertirse solo si tiene fondo transparente y no se leería sobre el fondo oscuro: lo visible tiene menos de 3:1 de contraste. Un logo invertido MUST invertir la luz y conservar el tono: lo negro se ve blanco y lo de color se ve en una versión clara del mismo color, nunca en el color opuesto.

#### Scenario: Vista por defecto
- **WHEN** la usuaria abre la app por primera vez
- **THEN** las bandas se muestran en cuadrícula de tarjetas grandes

#### Scenario: Cambiar a lista
- **WHEN** la usuaria elige la vista lista
- **THEN** las bandas se muestran como filas compactas con miniatura, y la próxima vez la app abre en lista

#### Scenario: Contador por formato
- **WHEN** "Soda Stereo" tiene 4 CDs y 1 vinilo y la usuaria está en "CDs"
- **THEN** la tarjeta de "Soda Stereo" indica 4 discos

#### Scenario: Banda sin imagen con tapas
- **WHEN** una banda no tiene imagen propia ni logo y 3 de sus CDs tienen tapa
- **THEN** en la pestaña "CDs" su tarjeta muestra un mosaico con esas tapas

#### Scenario: Banda sin imágenes
- **WHEN** ni la banda ni sus discos de ese formato tienen imagen, y la banda no tiene logo
- **THEN** la tarjeta muestra el nombre de la banda en grande

#### Scenario: Banda con logo
- **WHEN** "Iron Maiden" tiene logo y no tiene imagen propia
- **THEN** su tarjeta muestra el logo con sus colores sobre el mosaico oscurecido de sus tapas, y el nombre debajo

#### Scenario: Logo oscuro
- **WHEN** el logo de "Metallica" es un trazo negro sobre fondo transparente
- **THEN** la tarjeta lo muestra invertido (blanco) sobre el fondo oscuro

#### Scenario: Logo rojo
- **WHEN** la usuaria guarda el logo de "Slipknot", rojo puro sobre fondo transparente
- **THEN** la tarjeta lo muestra rojo, sin invertir

#### Scenario: Logo invertido de color
- **WHEN** un logo rojo oscuro con fondo transparente está marcado para invertirse
- **THEN** la tarjeta lo muestra en un rojo claro, no en celeste

#### Scenario: Logo azul marino
- **WHEN** la usuaria guarda un logo azul marino sobre fondo transparente
- **THEN** la tarjeta lo muestra en azul claro

#### Scenario: Tema claro
- **WHEN** la usuaria usa el tema claro
- **THEN** las tarjetas con logo mantienen el fondo oscuro y el logo se lee igual

### Requirement: Orden elegible
El sistema SHALL permitir ordenar las bandas y los resultados de búsqueda por nombre A→Z (por defecto), Z→A, última compra (lo más reciente primero) o género. El orden por género MUST ordenar por el primer género de cada banda y después por nombre, con las bandas sin géneros al final; los discos sueltos y los resultados de búsqueda MUST ordenarse por el primer género de su banda y, dentro de cada género, como en A→Z. Dentro de la pantalla de una banda, el sistema SHALL ofrecer además el orden "Por año", que MUST ser el orden por defecto en esa pantalla, y MUST NOT ofrecer el orden por género. Cada elección (grilla de bandas y pantalla de banda) SHALL recordarse en el dispositivo por separado. El orden alfabético MUST ignorar mayúsculas y tildes.

#### Scenario: Orden por defecto
- **WHEN** la usuaria nunca eligió un orden
- **THEN** las bandas se muestran de la A a la Z

#### Scenario: Última compra
- **WHEN** la usuaria elige "Última compra" en la pestaña "Vinilos"
- **THEN** primero aparece la banda cuyo vinilo se cargó más recientemente

#### Scenario: Z a A
- **WHEN** la usuaria elige Z→A
- **THEN** las bandas se muestran en orden alfabético inverso

#### Scenario: Por género
- **WHEN** la usuaria elige "Género" y tiene La Renga (hard rock), Megadeth (thrash metal), Anthrax (thrash metal) y Sumo (sin géneros)
- **THEN** las bandas aparecen en el orden La Renga, Anthrax, Megadeth, Sumo

#### Scenario: Órdenes independientes
- **WHEN** la usuaria elige A→Z dentro de la pantalla de una banda
- **THEN** la grilla de bandas conserva su propio orden, y las demás bandas se abren con A→Z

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

### Requirement: Detalle de disco
Al tocar un disco, el sistema SHALL mostrar su detalle con la tapa grande, banda, título, año (si lo tiene), formato, cantidad de copias, fecha de carga, origen (si lo tiene), la lista de temas (si la tiene) y las acciones "Escuchar en Spotify", "Editar" y "Borrar". La lista de temas MUST mostrar el número y la duración de cada tema, y separar los medios cuando hay más de uno. Un regalo MUST mostrarse con un ícono de regalo y el nombre de quien lo hizo, si se sabe.

#### Scenario: Abrir detalle
- **WHEN** la usuaria toca "Signos" en la pantalla de Soda Stereo
- **THEN** el sistema muestra el detalle de ese disco con sus datos y acciones

#### Scenario: Deslizar a la contratapa
- **WHEN** el disco tiene contratapa y la usuaria desliza la tapa hacia un costado
- **THEN** se muestra la contratapa, con un indicador de cuál de las dos se está viendo

#### Scenario: Volver desde el detalle
- **WHEN** la usuaria usa el botón atrás en el detalle
- **THEN** el sistema vuelve a la pantalla de la banda

#### Scenario: Lista de temas
- **WHEN** la usuaria abre el detalle de "Signos" completado desde MusicBrainz
- **THEN** ve los 8 temas con su número y duración, empezando por "1 Sin sobresaltos 4:24"

#### Scenario: Disco doble
- **WHEN** el disco tiene dos medios
- **THEN** los temas se muestran separados bajo "Disco 1" y "Disco 2"

#### Scenario: Sin temas
- **WHEN** el disco no tiene lista de temas
- **THEN** el detalle no muestra esa sección

#### Scenario: Disco regalado
- **WHEN** la usuaria abre un disco regalado por Juan
- **THEN** ve el ícono de regalo y "Regalo de Juan"

#### Scenario: Sin origen
- **WHEN** el disco no tiene origen
- **THEN** el detalle no muestra esa fila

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

### Requirement: Abrir en Spotify
El detalle de disco SHALL ofrecer la acción "Escuchar en Spotify". Si el disco tiene guardado un link de álbum o de playlist, MUST abrir ese álbum o esa playlist con un link limpio, sin parámetros, sin importar quién cargó el link. Si no tiene link, o el link guardado no es de un álbum ni de una playlist, MUST abrir la búsqueda web de Spotify con banda y título.

#### Scenario: Disco sin link guardado
- **WHEN** la usuaria elige "Escuchar en Spotify" en "Sumo – Llegando los Monos"
- **THEN** el sistema abre `https://open.spotify.com/search/` con "Sumo Llegando los Monos" codificado en la URL

#### Scenario: Disco con link guardado
- **WHEN** el disco tiene un link de álbum de Spotify guardado
- **THEN** el sistema abre ese álbum

#### Scenario: Disco con una playlist guardada
- **WHEN** el link guardado es `https://open.spotify.com/playlist/abc?si=123`
- **THEN** el sistema abre `https://open.spotify.com/playlist/abc`

#### Scenario: Link con parámetros
- **WHEN** el link guardado es `https://open.spotify.com/album/abc?si=123`
- **THEN** el sistema abre `https://open.spotify.com/album/abc`

#### Scenario: Link con idioma
- **WHEN** el link guardado es `https://open.spotify.com/intl-es/album/abc`
- **THEN** el sistema abre `https://open.spotify.com/album/abc`

#### Scenario: Link que no es de un álbum ni de una playlist
- **WHEN** el link guardado es de un perfil o de un tema de Spotify
- **THEN** el sistema abre la búsqueda con banda y título

### Requirement: Consulta sin conexión
El sistema SHALL guardar en el dispositivo el último catálogo obtenido (datos e imágenes de todos los discos y bandas, aunque no se hayan mirado) y mostrarlo sin conexión, indicando la fecha de esa copia. Al abrir la app MUST mostrar primero la copia local y después actualizarla desde la base. El sistema SHALL pedir al navegador almacenamiento persistente para que la copia no se borre.

#### Scenario: Abrir sin señal
- **WHEN** la usuaria abre la app sin conexión en un dispositivo donde ya la usó
- **THEN** el sistema muestra el catálogo guardado, con sus tapas, y el aviso "Sin conexión · datos del <fecha>"

#### Scenario: Tapas no vistas
- **WHEN** la usuaria sincronizó con conexión sin entrar a la banda "Sumo" y después abre esa banda sin conexión
- **THEN** las tapas de Sumo se ven igual

#### Scenario: Buscar sin señal
- **WHEN** la usuaria busca un disco sin conexión
- **THEN** la búsqueda funciona sobre la copia local, incluido el aviso de otro formato

#### Scenario: Recuperar conexión
- **WHEN** vuelve la conexión
- **THEN** el sistema actualiza el catálogo desde la base y quita el aviso

#### Scenario: Primera vez sin conexión
- **WHEN** no hay copia local y no hay conexión
- **THEN** el sistema indica que hace falta conexión para la primera carga

### Requirement: Instalable en el celular
La app SHALL poder agregarse a la pantalla de inicio del celular y abrir su interfaz sin conexión.

#### Scenario: Abrir desde el ícono sin red
- **WHEN** la usuaria abre la app desde el ícono de inicio sin conexión
- **THEN** la interfaz carga y muestra el catálogo guardado

### Requirement: Agrupar por banda o ver todos los discos
En cada pestaña de formato, el sistema SHALL permitir elegir entre mostrar las bandas (agrupado, por defecto), las bandas en secciones por género o todos los discos de ese formato sin agrupar, cada uno con el nombre de su banda. La elección SHALL recordarse en el dispositivo y aplicarse a las dos pestañas. Por género, las secciones MUST ir en orden alfabético, cada una con su nombre y la cantidad de bandas, con una sección "Sin género" al final para las bandas sin géneros; una banda con varios géneros MUST aparecer en la sección de cada uno, y dentro de cada sección las bandas MUST seguir el orden elegido. Sin agrupar, el orden A→Z MUST ordenar por banda y, dentro de cada banda, por año (los discos sin año al final) y título.

#### Scenario: Por defecto agrupado
- **WHEN** la usuaria nunca eligió cómo mostrar
- **THEN** cada pestaña muestra las bandas

#### Scenario: Todos los discos
- **WHEN** la usuaria elige "Todos los discos" en la pestaña "CDs"
- **THEN** ve un disco por tarjeta (por ejemplo, "Holy Diver" de Dio y "The Last in Line" de Dio por separado), con el nombre de la banda en cada uno

#### Scenario: Discografía dentro del A→Z
- **WHEN** la vista es "Todos los discos" con orden A→Z y tiene en CD "The Last in Line" (1984) y "Holy Diver" (1983) de Dio
- **THEN** aparece primero "Holy Diver" y después "The Last in Line"

#### Scenario: Por género
- **WHEN** la usuaria elige "Por género" en "Vinilos" y Megadeth tiene "thrash metal" y "heavy metal"
- **THEN** ve las secciones de género en orden alfabético, con Megadeth en "heavy metal" y en "thrash metal", y al final "Sin género"

#### Scenario: Recordar la elección
- **WHEN** la usuaria eligió "Todos los discos" y vuelve a abrir la app
- **THEN** las pestañas muestran todos los discos

### Requirement: Capas sobre la pantalla
El visor de imágenes, los diálogos de confirmación y las hojas de opciones SHALL abrirse como capas sobre la pantalla actual, con el fondo oscurecido, y MUST NOT agregar entradas al historial de navegación. Cada capa MUST cerrarse con su botón de cerrar o cancelar, tocando fuera de su contenido y con la tecla Escape. En Android con Chrome (en el navegador o con la app instalada), el botón atrás del celular MUST cerrar la capa abierta y dejar a la usuaria en la misma pantalla. En ningún navegador, el botón atrás con una capa abierta MUST sacar a la usuaria de la app. Una capa que no se puede cerrar todavía (por ejemplo, mientras se borra un disco) SHALL ignorar Escape, tocar fuera y el primer atrás.

#### Scenario: Atrás cierra el visor
- **WHEN** la usuaria abre la tapa de un disco en Chrome para Android y usa el botón atrás
- **THEN** se cierra la imagen y sigue en el detalle del disco

#### Scenario: Atrás otra vez después de cerrar
- **WHEN** la usuaria cerró el visor con atrás y vuelve a usar atrás
- **THEN** el sistema vuelve a la pantalla de la banda, sin pasos intermedios

#### Scenario: Atrás cierra la confirmación de borrado
- **WHEN** la usuaria tiene abierto "¿Borrar este disco?" en Chrome para Android y usa el botón atrás
- **THEN** se cierra el diálogo sin borrar nada y sigue en el detalle del disco

#### Scenario: Atrás cierra una hoja de opciones
- **WHEN** la usuaria tiene abierta la hoja de orden en la pantalla principal y usa el botón atrás
- **THEN** se cierra la hoja y la pantalla principal queda igual

#### Scenario: Tocar fuera
- **WHEN** la usuaria toca el fondo oscurecido fuera del contenido de una capa
- **THEN** la capa se cierra

#### Scenario: Escape en escritorio
- **WHEN** la usuaria aprieta Escape con una capa abierta en la computadora
- **THEN** la capa se cierra y la pantalla de atrás no cambia

#### Scenario: Navegador sin soporte
- **WHEN** la usuaria usa atrás con una capa abierta en un navegador que no cierra capas con atrás (por ejemplo, Firefox para Android)
- **THEN** el sistema vuelve a la pantalla anterior de la app, sin salir de ella

### Requirement: Navegación jerárquica
Las pantallas SHALL seguir una jerarquía: inicio → banda → detalle de disco → edición del disco → Completar; inicio → banda → edición de la banda; inicio → sorteo; inicio → lista de deseados → agregar un deseado; inicio → Ajustes → sus pantallas. Las acciones que llevan a una pantalla de más arriba (guardar, completar, borrar, unir bandas, tocar el nombre de la banda en el detalle) MUST volver a la entrada de esa pantalla si ya está en el historial, y MUST NOT agregar una entrada nueva. Al volver a la ficha de una banda, la ficha MUST mostrar lo mismo que se había elegido en su selector. Ninguna acción SHALL dejar en el historial una pantalla repetida ni una pantalla de algo que ya no existe. Los saltos laterales (abrir un disco desde el buscador, "Ir al existente", abrir un disco desde la edición de una banda, abrir el disco sorteado, abrir la banda del disco sorteado, ir a "Completar géneros" desde el sorteo) SHALL agregar una entrada, y atrás MUST volver a la pantalla desde donde se saltó. La flecha ← del encabezado MUST llevar al mismo lugar que el botón atrás del celular. En un formulario con cambios sin guardar, las dos MUST preguntar antes de salir.

#### Scenario: Guardar la edición de un disco
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos", toca "Editar" y guarda
- **THEN** el sistema vuelve al detalle de "Signos", y un solo atrás la lleva a la pantalla de Soda Stereo

#### Scenario: Atrás desde la edición de un disco
- **WHEN** la usuaria usa atrás en la edición de "Signos" sin haber cambiado nada
- **THEN** el sistema vuelve al detalle de "Signos"

#### Scenario: Atrás desde una edición con cambios
- **WHEN** la usuaria cambió el año de "Signos" y usa atrás
- **THEN** el sistema pregunta antes de salir y, si elige "Salir sin guardar", vuelve al detalle de "Signos", sin pasos intermedios en el historial

#### Scenario: Completar desde la edición
- **WHEN** la usuaria, desde la edición de "Signos", abre "Completar" y confirma el candidato
- **THEN** el sistema vuelve al detalle de "Signos" y atrás la lleva a la pantalla de Soda Stereo, sin pasar por el formulario de edición

#### Scenario: Guardar la edición de una banda
- **WHEN** la usuaria abre Soda Stereo, toca "Editar banda" y guarda
- **THEN** el sistema vuelve a la pantalla de Soda Stereo, y un solo atrás la lleva a la grilla de bandas

#### Scenario: Unir bandas
- **WHEN** la usuaria renombra "Soda Estereo" a "Soda Stereo" desde su edición y confirma la unión
- **THEN** el sistema muestra la pantalla de Soda Stereo, y atrás la lleva a la grilla de bandas sin pasar por "Soda Estereo"

#### Scenario: Nombre de la banda en el detalle
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos" y toca el nombre de la banda
- **THEN** el sistema vuelve a la pantalla de Soda Stereo, y atrás la lleva a la grilla de bandas, no al detalle

#### Scenario: Volver a Todos desde un CD
- **WHEN** la usuaria entra a Soda Stereo desde "Vinilos", elige "Todos", abre un título que solo tiene en CD y usa atrás
- **THEN** el sistema vuelve a la ficha de Soda Stereo con "Todos" elegido, y otro atrás la lleva a la grilla de "Vinilos"

#### Scenario: Borrar un disco
- **WHEN** la usuaria borra "Signos" y Soda Stereo tiene otros CDs
- **THEN** el sistema vuelve a la pantalla de Soda Stereo, y atrás la lleva a la grilla de bandas

#### Scenario: Borrar el último disco de la banda
- **WHEN** la usuaria borra el único CD de Soda Stereo
- **THEN** el sistema vuelve a la grilla de CDs, y la pantalla vacía de Soda Stereo no queda en el historial

#### Scenario: Disco desde el buscador
- **WHEN** la usuaria busca "signos" en el inicio, abre el disco y usa atrás
- **THEN** el sistema vuelve al inicio con la búsqueda y los resultados como estaban

#### Scenario: Disco sorteado
- **WHEN** la usuaria sortea "Rust in Peace", toca "Ver disco" y usa atrás
- **THEN** el sistema vuelve al sorteo con "Rust in Peace" como resultado, y otro atrás la lleva al inicio

#### Scenario: Banda del disco sorteado
- **WHEN** la usuaria sortea "Rust in Peace", toca "Ver banda" y usa atrás
- **THEN** el sistema vuelve al sorteo con "Rust in Peace" como resultado, sin repetir la animación

#### Scenario: Flecha y atrás coinciden
- **WHEN** la usuaria toca la flecha ← del encabezado en cualquier pantalla de la app que tenga otra pantalla de la app detrás
- **THEN** el sistema lleva al mismo lugar que el botón atrás del celular

#### Scenario: Entrada directa a una pantalla
- **WHEN** la app se abre directamente en el detalle de "Signos" y la usuaria toca la flecha ←
- **THEN** el sistema muestra la pantalla de Soda Stereo

### Requirement: Barra de la lista
El encabezado de la pantalla principal SHALL tener solo las acciones de la app: sortear un disco, la lista de deseados y Ajustes. El encabezado de la ficha de una banda SHALL tener el nombre de la banda y solo las acciones de la banda (editar). En las dos pantallas, los controles de la lista MUST estar en una barra al principio de la lista, que se desplaza con ella. La barra muestra la cantidad que se ve (bandas, discos o resultados de búsqueda) junto con el orden actual, que al tocarlo abre las opciones de orden (y, en la principal, de agrupación), y el cambio entre cuadrícula y lista.

#### Scenario: Leer el orden sin abrir nada
- **WHEN** la usuaria está en "CDs" con 18 bandas ordenadas A→Z
- **THEN** la barra muestra "18 bandas · A → Z"

#### Scenario: Cambiar el orden desde la barra
- **WHEN** la usuaria toca el orden en la barra
- **THEN** se abre la hoja con las opciones de mostrar y ordenar, como antes

#### Scenario: Buscando
- **WHEN** la usuaria busca "signos" y hay 2 coincidencias en la pestaña
- **THEN** la barra muestra "2 resultados" con el orden actual

#### Scenario: Pantalla de banda
- **WHEN** la usuaria entra a Soda Stereo en "CDs"
- **THEN** el encabezado muestra el nombre y "Editar banda", y la barra muestra "4 discos · Por año" y el cambio de vista

#### Scenario: Todos en la ficha
- **WHEN** la usuaria elige "Todos" en una banda con 11 títulos, 2 de ellos en los dos formatos
- **THEN** la barra muestra "11 discos · Por año"

#### Scenario: Pantalla angosta
- **WHEN** la app se abre en una pantalla de 360px
- **THEN** el título "Música Retro" se lee completo junto a las acciones de sortear, lista de deseados y Ajustes

### Requirement: Índice al desplazarse
Cuando la lista de la pantalla principal es larga (más de tres pantallas de alto), el sistema SHALL mostrar al desplazarse un índice pegado al costado derecho, con una manija que se arrastra y las marcas de la lista. Las marcas MUST verse redondas: las letras en círculo y los textos largos en píldora. El índice MUST empezar debajo de la barra de la lista, para no tapar el orden ni el cambio de vista. Con menos de dos marcas distintas, MUST mostrarse solo la manija. El índice MUST esconderse solo después de un momento sin desplazarse ni tocarlo. Mientras está escondido, MUST NOT capturar toques.

Las marcas dependen de cómo se ve la lista:
- **A → Z o Z → A** (por banda o todos los discos): la primera letra de la banda, sin tildes. Los nombres que empiezan con número o signo van en `#`.
- **Agrupada u ordenada por género:** una marca por cada título de género que se ve.
- **Última compra:** el mes y el año.

Cada marca MUST ubicarse a la altura proporcional a su posición en la lista. Si dos marcas quedan demasiado cerca, el sistema SHALL mostrar solo una.

Interacción:
- Arrastrar la manija MUST desplazar la lista y mostrar una burbuja con la marca donde se está.
- Tocar una marca MUST llevar la lista a su primer elemento, sin que lo tape el encabezado.

El índice MUST NOT aparecer al buscar, en la pantalla de una banda ni con listas cortas.

En Ajustes, la usuaria SHALL poder elegir si se muestra el índice (por defecto) o no. La elección MUST guardarse en el dispositivo, como el resto de las preferencias de vista.

#### Scenario: Aparece al desplazarse
- **WHEN** la usuaria tiene 120 bandas en vinilo, A → Z, y desplaza la lista
- **THEN** aparece el índice a la derecha con las letras de sus bandas, y desaparece al rato de dejar de desplazarse

#### Scenario: Arrastrar la manija
- **WHEN** la usuaria arrastra la manija hacia abajo hasta la altura de la "R"
- **THEN** la lista se desplaza a la par y la burbuja muestra "R"

#### Scenario: Tocar una letra
- **WHEN** con el índice visible la usuaria toca la "S"
- **THEN** la lista queda con la primera banda que empieza con S justo debajo del encabezado

#### Scenario: Números y tildes
- **WHEN** el catálogo tiene "2 Minutos" y "Él Mató a un Policía Motorizado"
- **THEN** "2 Minutos" está bajo "#" y "Él Mató…" bajo "E"

#### Scenario: Por género
- **WHEN** la lista está agrupada u ordenada por género
- **THEN** las marcas del índice son los títulos de género que se ven

#### Scenario: Géneros filtrados
- **WHEN** la lista por género está filtrada por "thrash metal" y "speed metal"
- **THEN** el índice solo tiene las marcas de esos títulos

#### Scenario: Última compra
- **WHEN** la lista está ordenada por última compra
- **THEN** las marcas son meses como "nov 2026", "oct 2026"

#### Scenario: Todo del mismo mes
- **WHEN** la lista larga está ordenada por última compra y todos los discos se cargaron el mismo mes
- **THEN** al desplazarse aparece la manija sola, sin marcas

#### Scenario: No tapa la barra de la lista
- **WHEN** la usuaria vuelve al principio de la lista y el índice todavía está visible
- **THEN** el cambio entre cuadrícula y lista se puede tocar sin esperar a que el índice se esconda

#### Scenario: Sin índice
- **WHEN** la usuaria eligió "No mostrar" en Ajustes y desplaza una lista larga
- **THEN** el índice no aparece

#### Scenario: Lista corta
- **WHEN** la lista entra en menos de tres pantallas
- **THEN** el índice no aparece al desplazarse

#### Scenario: Buscando
- **WHEN** la usuaria está buscando
- **THEN** el índice no aparece

### Requirement: Cambiar de disco deslizando
En el detalle de un disco, deslizar horizontalmente fuera de la imagen SHALL pasar al disco anterior o siguiente de la misma banda y el mismo formato, en el orden elegido para la pantalla de la banda. Deslizar sobre la imagen MUST cambiar solo entre tapa y contratapa, y MUST NOT cambiar de disco, aunque el disco no tenga contratapa. Mientras se arrastra, el disco SHALL seguir al dedo y el de al lado MUST entrar desde el borde; al soltar, MUST terminar de pasar o volver a su lugar. El gesto MUST NOT tener botones ni indicadores visibles en reposo. En el primer y el último disco, arrastrar hacia el extremo MUST NOT cambiar de disco: el disco cede apenas y vuelve. Las flechas ← y → del teclado MUST pasar al anterior y al siguiente, salvo con el foco en la imagen. Con movimiento reducido, el cambio MUST ser sin animación. Cambiar de disco MUST NOT agregar entradas al historial. Con una capa abierta, el gesto MUST NOT cambiar de disco. El desplazamiento vertical MUST seguir funcionando igual.

#### Scenario: Disco siguiente
- **WHEN** la usuaria está en "Signos", con "Doble Vida" después en el orden de la banda, y desliza hacia la izquierda sobre los datos del disco
- **THEN** el sistema muestra el detalle de "Doble Vida", desde la tapa y desde arriba

#### Scenario: Disco anterior
- **WHEN** la usuaria está en "Doble Vida" y desliza hacia la derecha sobre los datos del disco
- **THEN** el sistema muestra el detalle de "Signos"

#### Scenario: Sobre la imagen
- **WHEN** la usuaria desliza sobre la tapa de un disco con contratapa
- **THEN** se muestra la contratapa y sigue en el mismo disco

#### Scenario: Sobre la imagen en el extremo
- **WHEN** la usuaria está viendo la contratapa y sigue deslizando hacia el mismo lado sobre la imagen
- **THEN** sigue en el mismo disco

#### Scenario: Disco sin contratapa
- **WHEN** el disco solo tiene tapa y la usuaria desliza sobre ella
- **THEN** sigue en el mismo disco

#### Scenario: Último disco
- **WHEN** la usuaria está en el último disco de la banda en ese formato y desliza hacia la izquierda
- **THEN** sigue en el mismo disco

#### Scenario: Solo discos del mismo formato
- **WHEN** la usuaria está en un CD de una banda que también tiene vinilos
- **THEN** al deslizar solo pasa por los CDs de esa banda

#### Scenario: Atrás después de deslizar
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos", desliza dos discos y usa atrás
- **THEN** el sistema vuelve a la pantalla de Soda Stereo

#### Scenario: Con el visor abierto
- **WHEN** la usuaria tiene la tapa abierta en el visor y la desliza
- **THEN** el visor pasa a la contratapa (si la tiene) y sigue en el mismo disco

#### Scenario: Scroll vertical
- **WHEN** la usuaria desplaza el detalle hacia abajo con un movimiento apenas inclinado
- **THEN** la pantalla se desplaza y sigue en el mismo disco

#### Scenario: Se ve el disco de al lado
- **WHEN** la usuaria arrastra "Signos" hacia la izquierda sin soltar
- **THEN** "Signos" se corre con el dedo y "Doble Vida" entra desde la derecha, con su tapa y su título

#### Scenario: Se arrepiente
- **WHEN** la usuaria arrastra apenas hacia un costado y suelta
- **THEN** el disco vuelve a su lugar y sigue siendo el mismo

#### Scenario: Con el teclado
- **WHEN** la usuaria está en "Signos" y aprieta →
- **THEN** el sistema muestra "Doble Vida", sin agregar entradas al historial

#### Scenario: Soltar sobre un botón
- **WHEN** la usuaria arrastra de costado empezando sobre "Editar" y suelta
- **THEN** no se abre la edición

### Requirement: Títulos de género en la lista
Cuando la lista de la pantalla principal se ve agrupada u ordenada por género, cada título de género MUST verse más grande que el nombre de la banda, y MUST NOT usar el color de acento. Ordenada por género sin agrupar, la lista MUST mostrar un título por cada tramo y cada banda o disco MUST aparecer una sola vez, bajo su género principal o, con un filtro activo, bajo el primero de sus géneros que esté elegido. Los elementos sin géneros MUST ir bajo "Sin género", al final. Al buscar, MUST NOT mostrarse títulos de género.

#### Scenario: Agrupada por género
- **WHEN** la usuaria elige "Por género"
- **THEN** cada título de género se ve más grande que los nombres de las bandas

#### Scenario: Ordenada por género
- **WHEN** la usuaria elige el orden "Género" con la vista "Por banda" y Megadeth tiene "thrash metal" y "heavy metal"
- **THEN** ve títulos de género, con Megadeth una sola vez, bajo "thrash metal"

#### Scenario: Ordenada por género con filtro
- **WHEN** la lista ordenada por género está filtrada por "heavy metal" y Megadeth tiene "thrash metal" y "heavy metal"
- **THEN** Megadeth aparece bajo "heavy metal"

### Requirement: Filtrar la lista por género
Cuando la lista de la pantalla principal se ve agrupada u ordenada por género, el sistema SHALL mostrar al principio de la lista una fila de chips en píldora, que se desplaza horizontalmente, con los géneros del formato activo y, si corresponde, "Sin género" al final. Cada chip MUST mostrar cuántas bandas tiene o, en "Todos los discos", cuántos discos. Tocar un chip MUST activarlo o desactivarlo. Sin chips activos, MUST verse toda la lista; con chips activos, MUST verse solo lo que tenga alguno de esos géneros. La barra de la lista MUST contar lo que queda visible. La selección SHALL recordarse en el dispositivo y aplicarse a las dos pestañas; un género que no existe en la pestaña activa MUST ignorarse sin perder la selección. Al buscar, la fila MUST NOT aparecer y el filtro MUST NOT aplicarse.

#### Scenario: Ver un solo género
- **WHEN** la usuaria toca "thrash metal" en la fila de chips
- **THEN** ve solo las bandas con ese género, y la barra cuenta esas bandas

#### Scenario: Varios géneros
- **WHEN** la usuaria activa "thrash metal" y "speed metal"
- **THEN** ve las bandas que tienen alguno de los dos

#### Scenario: Banda con varios géneros
- **WHEN** la lista agrupada está filtrada por "thrash metal" y Megadeth también tiene "heavy metal"
- **THEN** Megadeth aparece solo en la sección "thrash metal"

#### Scenario: Solo sin género
- **WHEN** la usuaria activa "Sin género"
- **THEN** ve solo las bandas sin géneros

#### Scenario: Quitar el filtro
- **WHEN** la usuaria desactiva el último chip activo
- **THEN** vuelve a ver toda la lista

#### Scenario: Recordar la selección
- **WHEN** la usuaria eligió "thrash metal" y vuelve a abrir la app
- **THEN** la lista por género sigue filtrada por "thrash metal"

#### Scenario: Género de la otra pestaña
- **WHEN** "new wave" está elegido y la usuaria pasa a una pestaña donde ninguna banda lo tiene
- **THEN** ese género no aparece ni filtra, y sigue elegido al volver a la pestaña anterior

#### Scenario: Otra vista
- **WHEN** la lista se ve por banda con orden A → Z
- **THEN** no aparece la fila de chips y se ve toda la lista

#### Scenario: Buscando con filtro
- **WHEN** la lista está filtrada por "thrash metal" y la usuaria busca "signos"
- **THEN** ve todos los resultados de la búsqueda, sin la fila de chips

### Requirement: Estado en el detalle
Si un disco tiene etiquetas de estado u observación, su detalle SHALL ofrecer una sección "Más datos", plegada por defecto, que las muestra al abrirla. Sin etiquetas ni observación, el detalle MUST NOT mostrar esa sección. Las tarjetas y filas de las listas de la colección MUST NOT mostrar el estado.

#### Scenario: Disco con estado
- **WHEN** la usuaria abre un CD con "Rayado" y la observación "Salta en el tema 3"
- **THEN** el detalle muestra "Más datos" plegado, sin la etiqueta ni la observación a la vista

#### Scenario: Abrir el estado
- **WHEN** la usuaria abre "Más datos" en ese CD
- **THEN** ve "Rayado" y "Salta en el tema 3"

#### Scenario: Disco sin estado
- **WHEN** la usuaria abre un disco sin etiquetas ni observación
- **THEN** el detalle no muestra la sección "Más datos"

#### Scenario: Tarjetas
- **WHEN** la usuaria ve la lista de discos de una banda
- **THEN** las tarjetas no muestran el estado

### Requirement: Discos con estado
Ajustes SHALL ofrecer la entrada "Discos con estado", con la cantidad, deshabilitada si no hay ninguno, que abre una pantalla con los discos de los dos formatos que tienen etiquetas u observación, ordenados por banda, año y título. Cada fila MUST mostrar el disco, la banda, el formato y sus etiquetas, y tocarla MUST abrir el detalle. La pantalla SHALL permitir filtrar con chips en píldora, con selección múltiple, por las etiquetas que estén en uso y por "Con observación"; sin chips activos, MUST mostrar todos. La pantalla MUST funcionar sin conexión.

#### Scenario: Ver los que tienen problemas
- **WHEN** la usuaria abre "Discos con estado" y tres discos tienen algún estado
- **THEN** ve esos tres discos con sus etiquetas

#### Scenario: Filtrar por etiqueta
- **WHEN** la usuaria activa "Necesita funda" y "Tapa rota"
- **THEN** ve solo los discos con alguna de esas dos etiquetas

#### Scenario: Solo con observación
- **WHEN** un disco no tiene etiquetas y tiene una observación
- **THEN** aparece en la lista, y también al activar "Con observación"

#### Scenario: Abrir un disco
- **WHEN** la usuaria toca un disco de la lista y usa atrás
- **THEN** ve el detalle del disco y, después, vuelve a la lista con el mismo filtro

#### Scenario: Ninguno con estado
- **WHEN** ningún disco tiene estado
- **THEN** la entrada de Ajustes aparece deshabilitada

#### Scenario: Sin conexión
- **WHEN** la usuaria abre la pantalla sin conexión
- **THEN** ve los discos con estado de la copia guardada

### Requirement: Ir a la banda desde el detalle
En el detalle de un disco, el nombre de la banda SHALL verse como un enlace, con una flecha, y tocarlo MUST llevar a la ficha de la banda, siguiendo la navegación jerárquica.

#### Scenario: Se reconoce como enlace
- **WHEN** la usuaria abre el detalle de "Signos"
- **THEN** ve "Soda Stereo" con una flecha que indica que lleva a la banda

#### Scenario: Ir a la ficha
- **WHEN** la usuaria abrió "Signos" desde el buscador y toca "Soda Stereo"
- **THEN** el sistema muestra la ficha de Soda Stereo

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

### Requirement: Falla de una pantalla
Si una pantalla falla al dibujarse y nada más cerca atrapa la falla, el sistema MUST mostrar, en lugar de la app, un aviso de que algo falló, con dos salidas:
- **Volver al inicio:** restablece cómo se ve la lista (vista, agrupación, orden de la lista y de la banda, pestaña y filtro de géneros), va a la pantalla principal y recarga la app. El tema y el acento MUST conservarse.
- **Borrar los datos guardados en este dispositivo:** borra las preferencias, la copia del catálogo y las imágenes guardadas, va a la pantalla principal y recarga la app. La sesión MUST seguir iniciada. Antes de borrar, MUST pedir confirmación, y si no hay conexión MUST avisar que el catálogo no se va a ver hasta que vuelva la señal.

La falla MUST NOT dejar la app en blanco ni obligar a borrar los datos del sitio desde el navegador.

#### Scenario: Una pantalla falla
- **WHEN** una pantalla falla al dibujarse
- **THEN** la usuaria ve el aviso con "Volver al inicio" y "Borrar los datos guardados en este dispositivo", no una pantalla en blanco

#### Scenario: Volver al inicio
- **WHEN** la usuaria toca "Volver al inicio" en el aviso
- **THEN** la app se recarga en la pantalla principal, con la vista de cuadrícula y el orden por defecto, con su tema y su acento

#### Scenario: Borrar los datos guardados
- **WHEN** la usuaria toca "Borrar los datos guardados en este dispositivo" y confirma
- **THEN** la app se recarga en la pantalla principal con las preferencias por defecto, vuelve a bajar el catálogo y la sesión sigue iniciada

#### Scenario: Borrar sin conexión
- **WHEN** la usuaria toca "Borrar los datos guardados en este dispositivo" sin conexión
- **THEN** la confirmación avisa que el catálogo no se va a ver hasta que vuelva la señal

#### Scenario: Cancelar el borrado
- **WHEN** la usuaria toca "Borrar los datos guardados en este dispositivo" y después cancela
- **THEN** no se borra nada y el aviso sigue con sus dos salidas

### Requirement: Posición al buscar
Al escribir o cambiar la búsqueda del inicio, o al pasar a otra pestaña con una búsqueda escrita, el sistema SHALL mostrar los resultados desde el primero, en cualquier vista. Al limpiar la búsqueda, la lista MUST volver a la posición que tenía antes de buscar; si mientras tanto cambió la pestaña, la vista o el orden, MUST mostrarse desde el principio, salvo el estante, que recuerda la posición de cada pestaña. Al volver de una pantalla abierta desde los resultados, MUST conservarse la posición que tenían. Agregar o quitar espacios al principio o al final MUST NOT mover la pantalla.

#### Scenario: Buscar con la lista desplazada
- **WHEN** la usuaria desplaza la lista de vinilos hasta la "S" y escribe "a" en el buscador
- **THEN** ve los resultados desde el primero, sin que lo tape el encabezado

#### Scenario: Cambiar la búsqueda
- **WHEN** la usuaria desplaza los resultados de "a" y agrega una letra
- **THEN** ve los nuevos resultados desde el primero

#### Scenario: Buscar en el estante
- **WHEN** la usuaria, en la vista estante, corre los resultados de "a" hacia la derecha y agrega una letra
- **THEN** el estante muestra los nuevos resultados desde el primer disco

#### Scenario: Volver de un disco
- **WHEN** la usuaria desplaza los resultados, abre un disco y vuelve
- **THEN** los resultados están en la misma posición

#### Scenario: Limpiar la búsqueda
- **WHEN** la usuaria, con la lista desplazada hasta la "S", busca "a", abre un disco, vuelve y limpia la búsqueda
- **THEN** la lista vuelve a la "S"

#### Scenario: Limpiar en otra pestaña
- **WHEN** la usuaria busca desde "Vinilos", pasa a "CDs" con la misma búsqueda y la limpia
- **THEN** la lista de CDs se ve desde el principio

### Requirement: Primera carga del catálogo
Mientras el dispositivo no tenga una copia del catálogo, el sistema MUST NOT indicar que la colección o una lista está vacía, ni que un disco o una banda no existe. Durante la carga, la pantalla principal SHALL mostrar un solo esqueleto con la forma de la vista elegida, y las pestañas SHALL reservar el lugar de sus cantidades para que nada se corra al llegar los datos. Si la carga no se puede completar, el sistema MUST indicar el motivo y ofrecer "Reintentar". Con una copia guardada, MUST mostrarla directamente, sin esqueleto.

#### Scenario: Dispositivo nuevo
- **WHEN** la usuaria entra por primera vez en un celular y el catálogo tarda en llegar
- **THEN** ve el esqueleto y después sus discos, sin ver antes "Todavía no hay vinilos"

#### Scenario: Colección vacía
- **WHEN** termina la primera carga y el catálogo no tiene discos
- **THEN** ve "Todavía no hay vinilos", con la opción de importar una lista

#### Scenario: Sin conexión en la primera carga
- **WHEN** no hay copia en el dispositivo ni conexión
- **THEN** el sistema indica que hace falta conexión para la primera carga y ofrece "Reintentar"

#### Scenario: Entrada directa a un disco
- **WHEN** la usuaria abre el link de un disco en un dispositivo sin copia
- **THEN** ve que se está cargando y después el disco, sin ver antes "No encontramos ese disco"

#### Scenario: Con copia guardada
- **WHEN** la usuaria abre la app en un dispositivo donde ya la usó
- **THEN** ve la copia guardada de inmediato, sin esqueleto

