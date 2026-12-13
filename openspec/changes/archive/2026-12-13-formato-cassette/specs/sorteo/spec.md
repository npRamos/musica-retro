## MODIFIED Requirements

### Requirement: Filtros del sorteo
La pantalla de sorteo SHALL permitir elegir el formato (Todos, Vinilos, CDs y, si hay alguno, Cassettes; Todos por defecto) y ninguno, uno o varios géneros. Los géneros ofrecidos MUST ser los de las bandas con discos en el formato elegido, cada uno con la cantidad de discos, ordenados de mayor a menor cantidad. Con varios géneros elegidos, MUST entrar todo disco cuya banda tenga alguno de ellos; sin géneros elegidos, MUST entrar todo disco del formato. El sistema MUST mostrar cuántos discos entran. Los filtros SHALL mantenerse mientras dura la visita al sorteo: al sortear otro, al empezar de nuevo y al ir al disco, a la banda o a "Completar géneros" y volver. Los filtros MUST NOT recordarse de una visita a otra. Si hay géneros elegidos y quedan discos afuera porque su banda no tiene géneros, el sistema SHALL avisarlo con un acceso a "Completar géneros".

Los géneros elegidos MUST verse siempre entre los chips: cuando los géneros ofrecidos se muestran recortados (antes de "Ver todos"), los elegidos SHALL ir primero, y ninguno MUST quedar escondido.

Con un resultado en pantalla, los filtros se muestran plegados, como un resumen que los abre al tocarlo. Abiertos, el sistema SHALL permitir volver a plegarlos tocando su título, sin sortear. Sin resultado, los filtros MUST verse abiertos.

#### Scenario: Solo vinilos
- **WHEN** la usuaria elige "Vinilos"
- **THEN** solo entran al sorteo los vinilos, y los géneros ofrecidos son los de las bandas con vinilos

#### Scenario: Varios géneros
- **WHEN** la usuaria elige "thrash metal" y "speed metal"
- **THEN** entran los discos de las bandas que tienen cualquiera de los dos

#### Scenario: Filtros durante la visita
- **WHEN** la usuaria eligió "CDs" y "thrash metal", sorteó, abrió "Ver disco" y volvió
- **THEN** el sorteo sigue con "CDs" y "thrash metal", y el disco que salió sigue como resultado

#### Scenario: Volver de Completar géneros
- **WHEN** la usuaria eligió "thrash metal", tocó "Completar géneros" y volvió con atrás
- **THEN** el sorteo sigue con "thrash metal" elegido

#### Scenario: Género elegido fuera de los primeros
- **WHEN** hay 20 géneros ofrecidos, la usuaria eligió "speed metal" desde "Ver todos" (el número 15 por cantidad) y después cerró la lista completa
- **THEN** "speed metal" se ve marcado al principio de los chips

#### Scenario: Discos sin género
- **WHEN** hay un género elegido y 12 discos son de bandas sin géneros
- **THEN** el sistema avisa que 12 discos sin género no entran y ofrece ir a "Completar géneros"

#### Scenario: Ningún disco
- **WHEN** ningún disco cumple los filtros
- **THEN** el sistema indica "No hay discos con esos filtros" y no permite sortear

#### Scenario: Mirar los filtros y plegarlos
- **WHEN** salió "Rust in Peace", la usuaria abre los filtros para ver cuáles están aplicados y toca su título
- **THEN** los filtros se pliegan, vuelve el resumen y "Rust in Peace" sigue como resultado

#### Scenario: Solo cassettes
- **WHEN** la usuaria tiene cassettes y elige "Cassettes"
- **THEN** solo entran al sorteo los cassettes

### Requirement: Sortear un disco
Al tocar "Sortear", el sistema SHALL elegir al azar, con la misma probabilidad para cada uno, un disco entre los que cumplen los filtros. Un mismo título de la misma banda que se tiene en varios formatos MUST contar como un solo disco, y la cantidad de copias MUST NOT influir. El resultado SHALL mostrar la tapa con el disco asomado de su funda (el primero de los formatos que tiene, en el orden vinilo, CD, cassette), la banda, el título, el año (si lo tiene), los formatos en que se tiene y los géneros de la banda, con las acciones "Escuchar en Spotify", "Compartir", "Ver disco" y "Ver banda". Mientras hay un resultado y quedan discos por salir, "Otro" SHALL estar en un botón flotante con el dado, visible sin desplazarse. El botón MUST deshabilitarse mientras corre la animación. El resultado SHALL aparecer con la animación de la batea.

#### Scenario: Resultado
- **WHEN** la usuaria toca "Sortear" y sale "Rust in Peace" de Megadeth en CD
- **THEN** ve la tapa con el CD asomado, "Megadeth", "Rust in Peace · 1990", el formato CD, los géneros de Megadeth, las cuatro acciones y el botón flotante para sortear otro

#### Scenario: Mismo disco en dos formatos
- **WHEN** la usuaria tiene "Signos" en vinilo y en CD y sortea con "Todos"
- **THEN** "Signos" tiene las mismas chances que cualquier otro disco, y si sale muestra los dos formatos, con el vinilo asomado

#### Scenario: Escuchar
- **WHEN** la usuaria toca "Escuchar en Spotify" en el resultado
- **THEN** el sistema abre el disco en Spotify como desde su detalle

#### Scenario: Ver el disco
- **WHEN** la usuaria toca "Ver disco"
- **THEN** el sistema abre el detalle de ese disco (el primero de sus formatos, en el orden vinilo, CD, cassette), y atrás vuelve al sorteo con el mismo resultado, sin repetir la animación

#### Scenario: Ver la banda
- **WHEN** la usuaria toca "Ver banda" en el resultado de "Rust in Peace"
- **THEN** el sistema abre la ficha de Megadeth con "Todos" elegido

#### Scenario: Sortear otro sin desplazarse
- **WHEN** la usuaria está leyendo el final del resultado y toca el botón flotante del dado
- **THEN** sale otro disco, con la animación de la batea

#### Scenario: Durante la animación
- **WHEN** la batea se está hojeando
- **THEN** el botón flotante está deshabilitado

#### Scenario: Sin resultado todavía
- **WHEN** la usuaria abre el sorteo y todavía no sorteó
- **THEN** ve el botón "Sortear" debajo de los filtros y no ve el botón flotante

#### Scenario: Se agotaron
- **WHEN** ya salieron todos los discos de la ronda
- **THEN** no se ve el botón flotante, y el sistema ofrece "Empezar de nuevo"

#### Scenario: Sale un cassette
- **WHEN** sale "Llegando los monos" de Sumo, que solo tiene en cassette
- **THEN** ve la tapa con el cassette asomando de su caja y el formato cassette

### Requirement: Animación de la batea
Al sortear, el sistema SHALL mostrar una batea de discos cuyas tapas caen hacia adelante una tras otra, cada vez más despacio, hasta dejar al frente el disco sorteado. Después, el disco sorteado MUST salir de la batea, el disco MUST asomar de la funda (el vinilo girando, el CD o el cassette saliendo de su caja) y recién entonces SHALL aparecer los datos y las acciones, que MUST estar deshabilitadas mientras dura la animación. La animación MUST durar entre 3 y 4 segundos y terminar siempre en el disco sorteado. Cada funda MUST distinguirse del fondo en los dos temas, aunque su tapa sea negra o no tenga tapa. Si el dispositivo pide reducir el movimiento, el sistema MUST mostrar el resultado sin animación y con el disco quieto.

#### Scenario: Hojear la batea
- **WHEN** la usuaria toca "Sortear" con 34 discos en el sorteo
- **THEN** pasan varias tapas cada vez más despacio, la última es la del disco sorteado, el vinilo asoma girando y aparecen los datos

#### Scenario: Tapas negras en tema oscuro
- **WHEN** pasan tapas casi negras en el tema oscuro
- **THEN** cada funda se distingue por su borde y por los bordes de los discos de atrás

#### Scenario: Un solo disco
- **WHEN** en el sorteo entra un solo disco
- **THEN** el sistema muestra directamente el final, con el disco saliendo de la funda

#### Scenario: Disco sin tapa
- **WHEN** el disco sorteado no tiene tapa
- **THEN** la funda muestra el ícono de su formato y el disco asoma igual

#### Scenario: Movimiento reducido
- **WHEN** el dispositivo tiene activado reducir el movimiento
- **THEN** el resultado aparece enseguida, con el disco asomado y quieto
