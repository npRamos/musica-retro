# estante Specification

## Purpose
Ver la colección como un estante: cada disco es un lomo del color de su tapa, en orden y por tramos, con una guía arriba para saltar. Al arrastrarlo se hojea (los discos se separan, giran y muestran la tapa, y el estante se curva), tocar un lomo saca el disco, y en el celular apaisado o a pedido se ve a pantalla completa.
## Requirements
### Requirement: Vista estante
Además de cuadrícula y lista, la pantalla principal y la ficha de la banda SHALL ofrecer la vista "Estante". El cambio de vista de la barra de la lista MUST ofrecer las tres vistas y marcar la actual. La elección SHALL recordarse en el dispositivo, como las demás vistas. En el estante, la barra MUST contar discos, aunque se muestre por banda o por género.

#### Scenario: Elegir el estante
- **WHEN** la usuaria elige "Estante" en la barra de la pestaña "Vinilos"
- **THEN** los vinilos se ven como lomos en una fila horizontal, y la barra muestra, por ejemplo, "214 discos · A → Z"

#### Scenario: Recordar la vista
- **WHEN** la usuaria eligió el estante y vuelve a abrir la app
- **THEN** la pestaña se muestra como estante

#### Scenario: Estante en la ficha
- **WHEN** la vista elegida es el estante y la usuaria entra a la ficha de Soda Stereo
- **THEN** los discos de la ficha se ven como lomos, en el orden de la banda

### Requirement: Lomos
En el estante, cada disco SHALL verse como un lomo vertical del color de su tapa, con la banda y el título escritos en vertical. El texto MUST tener al menos 4,5:1 de contraste con el color del lomo, y lo que no entra MUST cortarse con "…". Un disco sin tapa, o sin color calculado todavía, MUST tomar un tono sobrio que depende de la banda y el título. El lomo de un vinilo MUST ser más angosto que el de un CD o un cassette. Cuando hay formatos distintos en el mismo estante, el lomo del CD MUST ser más bajo que el del vinilo, y el del cassette más bajo que el del CD, todos apoyados abajo. El tamaño de la letra del lomo SHALL depender del formato: la del vinilo, la más chica; la del CD, la más grande; la del cassette, entre las dos. Un disco de un formato que el estante no conoce MUST verse igual como lomo, con medidas por defecto, en lugar de romper el estante. Cada lomo MUST poder leerse con un lector de pantalla como banda, título, año y formato.

#### Scenario: Color de la tapa
- **WHEN** la tapa de "Signos" es mayormente blanca
- **THEN** su lomo es blanco, con el texto oscuro

#### Scenario: Tapa oscura
- **WHEN** la tapa de "Master of Puppets" es mayormente oscura
- **THEN** su lomo es oscuro, con el texto claro

#### Scenario: Sin tapa
- **WHEN** un disco no tiene tapa
- **THEN** su lomo tiene un tono sobrio, el mismo cada vez que se abre la app

#### Scenario: Vinilos y CDs juntos
- **WHEN** la usuaria ve la ficha de Soda Stereo en "Todos" como estante y tiene "Signos" en vinilo y en CD
- **THEN** ve dos lomos de "Signos" juntos: el del vinilo alto y angosto, y el del CD más bajo y más ancho

#### Scenario: Título largo
- **WHEN** el título no entra en el lomo
- **THEN** se corta con "…"

#### Scenario: Con un cassette
- **WHEN** la usuaria ve la ficha de Sumo en "Todos" como estante, con vinilos y un cassette
- **THEN** el lomo del cassette es el más bajo, apoyado abajo junto a los vinilos, con una letra más grande que la de los vinilos y más chica que la de un CD

#### Scenario: Una banda con un solo CD
- **WHEN** la usuaria elige el estante en la ficha de una banda que solo tiene un CD
- **THEN** ve el lomo del CD, con la banda y el título

#### Scenario: Formato desconocido
- **WHEN** un disco tiene un formato que el estante no tiene en su tabla de medidas
- **THEN** se ve como un lomo con las medidas por defecto, y el resto del estante se ve normal

### Requirement: Orden y tramos del estante
El estante SHALL mostrar los discos en el orden que corresponde a "Mostrar" y "Ordenar":
- **Por banda:** las bandas en el orden elegido y, dentro de cada una, sus discos por año (los discos sin año al final) y título, con un espacio angosto entre bandas.
- **Por género:** las secciones de género en el orden de la cuadrícula, con cada disco en la sección de cada género de su banda.
- **Todos los discos:** los discos en el orden elegido.

El filtro por género MUST aplicarse igual que en la cuadrícula. Los discos SHALL agruparse en tramos con su marca: la letra, el mes o el género, según el orden y la agrupación, con las mismas reglas que el índice. Las marcas de los tramos se ven en la guía: el estante MUST NOT mostrar separadores entre los lomos. Al buscar, y en la ficha de la banda, no hay tramos.

#### Scenario: Por banda, A → Z
- **WHEN** la vista es "Por banda", A → Z, y la usuaria tiene en vinilo "Holy Diver" (1983) y "The Last in Line" (1984) de Dio, y "Rust in Peace" de Megadeth
- **THEN** el estante muestra los dos lomos de Dio en ese orden, en el tramo "D", y después el lomo de Megadeth, en el tramo "M", sin separadores entre ellos

#### Scenario: Por género
- **WHEN** la vista es "Por género" y Megadeth tiene "thrash metal" y "heavy metal"
- **THEN** los discos de Megadeth aparecen en el tramo "heavy metal" y también en el tramo "thrash metal"

#### Scenario: Última compra
- **WHEN** el orden es "Última compra"
- **THEN** los tramos son meses, como "dic 2026" y "nov 2026", y el disco cargado más recientemente es el primer lomo

#### Scenario: Con filtro de género
- **WHEN** la lista está filtrada por "thrash metal"
- **THEN** el estante solo muestra los discos de bandas con ese género

#### Scenario: Buscando
- **WHEN** la usuaria busca "signos" con la vista estante
- **THEN** el estante muestra los lomos de los resultados, sin tramos ni guía

### Requirement: Guía del estante
Arriba del estante de la pantalla principal, el sistema SHALL mostrar una guía con las marcas de los tramos, en el mismo orden. Las marcas MUST verse redondas, como en el índice. La marca del tramo que se está viendo (el del medio de la pantalla) MUST resaltarse y actualizarse al desplazar el estante, también mientras se hojea. Si las marcas no entran a lo ancho, la guía MUST mantener visible la resaltada. Tocar una marca MUST llevar el estante al primer disco de su tramo. Arrastrar sobre la guía SHALL recorrer el estante y mostrar la marca donde se está. Con menos de dos marcas, la guía MUST NOT mostrarse. En el estante, el índice al costado MUST NOT aparecer.

#### Scenario: Tramo actual
- **WHEN** la usuaria desplaza el estante hasta los discos de bandas con D
- **THEN** la "D" de la guía queda resaltada

#### Scenario: Ir a una letra
- **WHEN** la usuaria toca la "S" en la guía
- **THEN** el estante se desplaza hasta el primer disco de la "S"

#### Scenario: Recorrer arrastrando
- **WHEN** la usuaria arrastra el dedo sobre la guía de izquierda a derecha
- **THEN** el estante se desplaza a la par y una burbuja muestra la marca donde está

#### Scenario: Géneros
- **WHEN** la vista es "Por género"
- **THEN** la guía muestra los nombres de los géneros

#### Scenario: Una sola marca
- **WHEN** todos los discos del estante caen bajo la misma marca
- **THEN** no se muestra la guía

#### Scenario: Sin índice vertical
- **WHEN** la vista es el estante y la usuaria lo desplaza
- **THEN** no aparece el índice al costado derecho

### Requirement: Hojear al desplazar
Quieto, el estante SHALL mostrar los lomos rectos. Al arrastrarlo (con el dedo, el mouse o la rueda), SHALL abrirse: los discos se separan lo suficiente para que entre una tapa entre vecinos, se inclinan y muestran su tapa, y el estante se curva. Mientras se pasa, ninguna tapa MUST quedar de frente: todas van inclinadas hacia el mismo lado. Con el dedo apretado y quieto un momento, la tapa del medio SHALL ponerse de frente, con las de los costados mirando hacia ella. Al soltar, MUST seguir de frente mientras el estante se cierra; solo volver a moverlo la inclina otra vez. Abrirse y cerrarse MUST ser animaciones lentas, con aceleración y frenado (ease in-out). Abierto, las tapas MUST seguir al dedo, sin moverse más rápido que él. Al soltar, el estante SHALL seguir de largo y frenar, y después cerrarse sin que se mueva lo que está en el medio. Tocar un lomo sin arrastrar MUST sacar ese disco sin mover nada; arrastrar MUST NOT sacar un disco; tocar una vez mientras el estante se mueve o está abierto MUST solo frenarlo (el doble toque sobre una tapa casi de frente saca el disco: ver "Sacar un disco del estante"). La guía MUST resaltar siempre el tramo de lo que se ve en el medio, también mientras se hojea. Con movimiento reducido, MUST NOT hojearse.

#### Scenario: Arrastrar
- **WHEN** la usuaria arrastra el estante con el dedo
- **THEN** el estante se abre de a poco, los discos se separan y muestran las tapas inclinadas hacia el centro, el estante se curva, y las tapas siguen al dedo

#### Scenario: Detenerse con el dedo apretado
- **WHEN** la usuaria, arrastrando, deja el dedo apretado y quieto un momento
- **THEN** la tapa del medio gira de a poco hasta quedar de frente, sigue de frente al soltar mientras el estante se cierra, y al volver a mover se inclina otra vez

#### Scenario: Soltar
- **WHEN** la usuaria suelta el estante
- **THEN** sigue de largo, frena y se cierra despacio, y el disco que estaba en el medio queda en el medio

#### Scenario: Tocar sin arrastrar
- **WHEN** la usuaria toca un lomo y levanta el dedo sin moverlo
- **THEN** se saca ese disco y el estante no se mueve

#### Scenario: Tocar mientras se mueve
- **WHEN** el estante sigue de largo o está abierto y la usuaria lo toca
- **THEN** el estante frena y no se saca ningún disco

#### Scenario: La guía mientras se hojea
- **WHEN** la usuaria hojea el estante
- **THEN** la marca resaltada de la guía es la del disco que se ve en el medio de la pantalla

#### Scenario: Pocos discos
- **WHEN** la ficha de una banda con 3 discos se ve como estante y la usuaria arrastra el dedo sobre los lomos
- **THEN** los discos se abren igual y al soltar vuelven a quedar centrados, sin sacar ningún disco

#### Scenario: Disco sin tapa
- **WHEN** un disco sin tapa se abre al hojear
- **THEN** su cara muestra el tono de su lomo

#### Scenario: Movimiento reducido al hojear
- **WHEN** el sistema operativo pide reducir el movimiento y la usuaria arrastra el estante
- **THEN** los lomos se desplazan rectos, sin seguir de largo

### Requirement: Sacar un disco del estante
Tocar un lomo, o tocar dos veces seguidas una tapa casi de frente con el estante abierto, SHALL sacar ese disco del estante y mostrar, en una capa sobre el estante, su tapa grande, la banda, el título, el año, el formato, las copias y "Ver disco". Tocar la tapa o "Ver disco" MUST abrir el detalle del disco. Al volver del detalle, el estante MUST estar en la misma posición. Con la capa abierta, deslizar hacia un costado SHALL pasar al disco anterior o siguiente del estante. La capa MUST comportarse como las demás capas (atrás, Escape, tocar fuera y la ✕ la cierran, y no suma historial). Con movimiento reducido, MUST NOT haber animación del lomo.

#### Scenario: Sacar un disco
- **WHEN** la usuaria toca el lomo de "Rust in Peace"
- **THEN** el lomo sale del estante y aparece la tapa de "Rust in Peace" con "Megadeth", "1990", el formato y "Ver disco"

#### Scenario: Doble toque sobre una tapa de frente
- **WHEN** la usuaria hojea, se detiene con "Rust in Peace" de frente y toca dos veces seguidas su tapa
- **THEN** aparece la capa de "Rust in Peace" con "Ver disco"

#### Scenario: Doble toque sobre una tapa inclinada
- **WHEN** con el estante abierto, la usuaria toca dos veces seguidas una tapa que no está casi de frente
- **THEN** no se saca ningún disco

#### Scenario: Ir al detalle y volver
- **WHEN** la usuaria saca "Rust in Peace", toca "Ver disco" y usa atrás
- **THEN** vuelve al estante, en la misma posición

#### Scenario: Hojear con la capa abierta
- **WHEN** con "Rust in Peace" afuera, la usuaria desliza hacia la izquierda
- **THEN** la capa muestra el disco del lomo siguiente

#### Scenario: Guardar el disco
- **WHEN** la usuaria usa atrás con un disco afuera
- **THEN** el disco vuelve al estante y la pantalla queda igual

#### Scenario: Movimiento reducido
- **WHEN** el sistema operativo pide reducir el movimiento y la usuaria toca un lomo
- **THEN** la capa aparece sin animar el lomo

### Requirement: Estante apaisado
En un celular apaisado, con la vista estante, la pantalla principal SHALL ocupar toda la pantalla con el estante. En cualquier pantalla, un botón de la barra del estante SHALL activar el mismo modo a pedido, con el estante ocupando todo el alto, y MUST poder salirse con un botón o con Escape. Se esconden el encabezado, la búsqueda, las pestañas, la barra, los chips de género y el botón de agregar. Arriba MUST quedar una línea con el formato, el orden y la agrupación (por ejemplo "Vinilos · A → Z · por banda") y la guía. El estante MUST respetar los bordes seguros de la pantalla. Al volver a vertical, la pantalla MUST verse como antes, en el mismo tramo del estante. En una computadora, el estante MUST NOT pasar a pantalla completa.

#### Scenario: Girar el celular
- **WHEN** la usuaria está en el estante de "Vinilos" y gira el celular
- **THEN** el estante ocupa toda la pantalla, con "Vinilos · A → Z · por banda" y la guía arriba

#### Scenario: Volver a vertical
- **WHEN** la usuaria está en la "M" con el celular apaisado y lo vuelve a vertical
- **THEN** ve el encabezado, las pestañas y la barra, con el estante en la "M"

#### Scenario: Computadora
- **WHEN** la usuaria usa la app en una ventana ancha de computadora
- **THEN** el estante se ve con el encabezado y las pestañas, como en vertical

#### Scenario: Pantalla completa a pedido
- **WHEN** la usuaria toca el botón de pantalla completa en la barra del estante
- **THEN** el estante ocupa toda la pantalla, con la línea del formato y el orden, la guía y un botón para salir

#### Scenario: Salir de la pantalla completa
- **WHEN** con la pantalla completa pedida, la usuaria toca salir o usa Escape
- **THEN** vuelven el encabezado, las pestañas y la barra, en el mismo tramo del estante

### Requirement: Color de cada lomo
El sistema SHALL calcular el color de un disco a partir de su tapa, como el color dominante, y guardarlo con el disco en la base, para que todos los dispositivos lo vean sin calcularlo. El color MUST calcularse al guardar una tapa nueva, por cualquier camino (alta, edición, sumar copia o completar), y MUST borrarse al quitar la tapa. Los discos que tienen tapa y no tienen color SHALL completarse en segundo plano cuando hay conexión, sin bloquear el uso de la app. Si el color de un disco no se puede calcular, MUST reintentarse en la próxima sincronización. Sin conexión, el estante MUST mostrarse con los colores ya guardados.

#### Scenario: Tapa nueva
- **WHEN** la usuaria agrega un disco con tapa
- **THEN** el disco queda guardado con el color de su tapa, y su lomo tiene ese color en todos los dispositivos

#### Scenario: Reemplazar la tapa
- **WHEN** la usuaria reemplaza la tapa de "Signos" por otra de otro color
- **THEN** el lomo de "Signos" pasa al color de la tapa nueva

#### Scenario: Discos cargados antes
- **WHEN** la usuaria abre la app con conexión por primera vez después del cambio y tiene 200 discos con tapa
- **THEN** la app se usa normalmente mientras los lomos pasan de su tono al color de su tapa

#### Scenario: Sin conexión
- **WHEN** la usuaria abre el estante sin conexión
- **THEN** los lomos se ven con los colores guardados, y los que no tienen color, con su tono

#### Scenario: Falla al leer una tapa
- **WHEN** no se puede leer la tapa de un disco para calcular su color
- **THEN** el lomo usa su tono, y el color se vuelve a intentar en la próxima sincronización

### Requirement: Falla del estante
Si el estante falla al dibujarse, el sistema MUST mostrar en su lugar un aviso de que el estante no se pudo mostrar, con un botón para ver la lista como cuadrícula. El resto de la pantalla (encabezado, pestañas y barra de la lista, con el cambio de vista) MUST seguir funcionando. Elegir la cuadrícula desde el aviso MUST quedar recordado como la vista elegida, así la app abre bien la próxima vez. La falla MUST NOT dejar la app en blanco ni obligar a borrar los datos del sitio.

#### Scenario: El estante falla
- **WHEN** la vista elegida es el estante y el estante falla al dibujarse
- **THEN** en lugar de los lomos aparece el aviso con el botón "Ver como cuadrícula", y la barra de la lista sigue visible

#### Scenario: Volver a la cuadrícula
- **WHEN** la usuaria toca "Ver como cuadrícula" en el aviso
- **THEN** la lista se ve como cuadrícula, y al volver a abrir la app sigue en cuadrícula

#### Scenario: Reabrir con el estante recordado
- **WHEN** el estante falla, la vista recordada es el estante y la usuaria recarga la app
- **THEN** la app abre, con el aviso en lugar del estante, sin tener que borrar los datos del sitio

