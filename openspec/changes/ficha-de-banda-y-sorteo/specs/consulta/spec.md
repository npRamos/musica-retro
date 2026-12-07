## MODIFIED Requirements

### Requirement: Pantalla de banda
Al tocar una banda, el sistema SHALL mostrar su ficha. La ficha empieza con una cabecera que tiene:
- la imagen de la banda (la misma que su tarjeta de la grilla, con las tapas de los dos formatos);
- sus géneros, si tiene;
- cuántos discos tiene en vinilo, cuántos en CD y, si hay, cuántos títulos están en los dos formatos;
- si está enlazada a MusicBrainz, "Ver en MusicBrainz", que abre la página del artista en otra pestaña.

Si la banda tiene discos en los dos formatos, la ficha SHALL ofrecer un selector "Todos · Vinilos · CDs" con la cantidad de cada opción. El selector MUST arrancar en el formato de la pestaña desde donde se entró, y MUST NOT agregar entradas al historial al cambiarlo. Si la banda tiene un solo formato, MUST NOT mostrarse el selector y la ficha muestra ese formato.

Con un formato elegido, la ficha SHALL mostrar los discos de ese formato. En "Todos", SHALL mostrar cada título una sola vez: un título que está en vinilo y en CD es una sola tarjeta. Cada tarjeta MUST mostrar los formatos en que se tiene. Tocar la tarjeta MUST abrir el vinilo si lo tiene.

Los discos se muestran en la vista (cuadrícula o lista) elegida y ordenados por año (del más antiguo al más nuevo), salvo que la usuaria elija otro orden, con la tapa, el título, el año y la cantidad de copias de cada disco. Los discos sin año MUST ir al final, ordenados por título. El botón atrás del dispositivo MUST volver a la grilla de bandas.

#### Scenario: Entrar a una banda
- **WHEN** la usuaria toca "Soda Stereo" en la pestaña "CDs"
- **THEN** el sistema muestra la ficha de Soda Stereo con el selector en "CDs" y solo sus CDs en la lista

#### Scenario: Datos de la banda
- **WHEN** Soda Stereo tiene logo, está enlazada a MusicBrainz y tiene 8 vinilos y 5 CDs, 2 de ellos en los dos formatos
- **THEN** la cabecera muestra el logo, sus géneros, "8 vinilos · 5 CDs · 2 en los dos" y "Ver en MusicBrainz"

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

### Requirement: Barra de la lista
El encabezado de la pantalla principal SHALL tener solo las acciones de la app: sortear un disco y Ajustes. El encabezado de la ficha de una banda SHALL tener el nombre de la banda y solo las acciones de la banda (editar). En las dos pantallas, los controles de la lista MUST estar en una barra al principio de la lista, que se desplaza con ella. La barra muestra la cantidad que se ve (bandas, discos o resultados de búsqueda) junto con el orden actual, que al tocarlo abre las opciones de orden (y, en la principal, de agrupación), y el cambio entre cuadrícula y lista.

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
- **THEN** el título "Música Retro" se lee completo junto a las acciones de sortear y Ajustes

### Requirement: Navegación jerárquica
Las pantallas SHALL seguir una jerarquía: inicio → banda → detalle de disco → edición del disco → Completar; inicio → banda → edición de la banda; inicio → sorteo; inicio → Ajustes → sus pantallas. Las acciones que llevan a una pantalla de más arriba (guardar, completar, borrar, unir bandas, tocar el nombre de la banda en el detalle) MUST volver a la entrada de esa pantalla si ya está en el historial, y MUST NOT agregar una entrada nueva. Al volver a la ficha de una banda, la ficha MUST mostrar lo mismo que se había elegido en su selector. Ninguna acción SHALL dejar en el historial una pantalla repetida ni una pantalla de algo que ya no existe. Los saltos laterales (abrir un disco desde el buscador, "Ir al existente", abrir un disco desde la edición de una banda, abrir el disco sorteado, abrir la banda del disco sorteado, ir a "Completar géneros" desde el sorteo) SHALL agregar una entrada, y atrás MUST volver a la pantalla desde donde se saltó. La flecha ← del encabezado MUST llevar al mismo lugar que el botón atrás del celular.

#### Scenario: Guardar la edición de un disco
- **WHEN** la usuaria entra a Soda Stereo, abre "Signos", toca "Editar" y guarda
- **THEN** el sistema vuelve al detalle de "Signos", y un solo atrás la lleva a la pantalla de Soda Stereo

#### Scenario: Atrás desde la edición de un disco
- **WHEN** la usuaria usa atrás en la edición de "Signos" sin guardar
- **THEN** el sistema vuelve al detalle de "Signos"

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

## ADDED Requirements

### Requirement: Ir a la banda desde el detalle
En el detalle de un disco, el nombre de la banda SHALL verse como un enlace, con una flecha, y tocarlo MUST llevar a la ficha de la banda, siguiendo la navegación jerárquica.

#### Scenario: Se reconoce como enlace
- **WHEN** la usuaria abre el detalle de "Signos"
- **THEN** ve "Soda Stereo" con una flecha que indica que lleva a la banda

#### Scenario: Ir a la ficha
- **WHEN** la usuaria abrió "Signos" desde el buscador y toca "Soda Stereo"
- **THEN** el sistema muestra la ficha de Soda Stereo

### Requirement: Mismo disco en el otro formato
Si la banda tiene el mismo título también en el otro formato, el detalle del disco SHALL ofrecer "También en CD" o "También en vinilo", que abre el detalle de ese otro disco. El cambio MUST NOT agregar entradas al historial, igual que deslizar entre discos. La comparación del título MUST ignorar mayúsculas y tildes.

#### Scenario: Del vinilo al CD
- **WHEN** la usuaria está en el detalle del vinilo de "Signos" y también lo tiene en CD
- **THEN** ve "También en CD" y, al tocarlo, el detalle del CD de "Signos"

#### Scenario: Atrás después de cambiar de formato
- **WHEN** la usuaria entró a Soda Stereo, abrió el vinilo de "Signos", tocó "También en CD" y usa atrás
- **THEN** el sistema vuelve a la ficha de Soda Stereo

#### Scenario: Solo en un formato
- **WHEN** el disco no está en el otro formato
- **THEN** el detalle no muestra esa opción
