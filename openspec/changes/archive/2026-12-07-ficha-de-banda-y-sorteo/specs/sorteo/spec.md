## MODIFIED Requirements

### Requirement: Filtros del sorteo
La pantalla de sorteo SHALL permitir elegir el formato (Todos, Vinilos o CDs; Todos por defecto) y ninguno, uno o varios géneros. Los géneros ofrecidos MUST ser los de las bandas con discos en el formato elegido, cada uno con la cantidad de discos, ordenados de mayor a menor cantidad. Con varios géneros elegidos, MUST entrar todo disco cuya banda tenga alguno de ellos; sin géneros elegidos, MUST entrar todo disco del formato. El sistema MUST mostrar cuántos discos entran y SHALL recordar los filtros en el dispositivo. Si hay géneros elegidos y quedan discos afuera porque su banda no tiene géneros, el sistema SHALL avisarlo con un acceso a "Completar géneros".

Con un resultado en pantalla, los filtros se muestran plegados, como un resumen que los abre al tocarlo. Abiertos, el sistema SHALL permitir volver a plegarlos tocando su título, sin sortear. Sin resultado, los filtros MUST verse abiertos.

#### Scenario: Solo vinilos
- **WHEN** la usuaria elige "Vinilos"
- **THEN** solo entran al sorteo los vinilos, y los géneros ofrecidos son los de las bandas con vinilos

#### Scenario: Varios géneros
- **WHEN** la usuaria elige "thrash metal" y "speed metal"
- **THEN** entran los discos de las bandas que tienen cualquiera de los dos

#### Scenario: Recordar filtros
- **WHEN** la usuaria eligió "CDs" y "thrash metal" y vuelve a abrir el sorteo otro día
- **THEN** el sorteo abre con "CDs" y "thrash metal"

#### Scenario: Discos sin género
- **WHEN** hay un género elegido y 12 discos son de bandas sin géneros
- **THEN** el sistema avisa que 12 discos sin género no entran y ofrece ir a "Completar géneros"

#### Scenario: Ningún disco
- **WHEN** ningún disco cumple los filtros
- **THEN** el sistema indica "No hay discos con esos filtros" y no permite sortear

#### Scenario: Mirar los filtros y plegarlos
- **WHEN** salió "Rust in Peace", la usuaria abre los filtros para ver cuáles están aplicados y toca su título
- **THEN** los filtros se pliegan, vuelve el resumen y "Rust in Peace" sigue como resultado

### Requirement: Sortear un disco
Al tocar "Sortear", el sistema SHALL elegir al azar, con la misma probabilidad para cada uno, un disco entre los que cumplen los filtros. Un mismo título de la misma banda que se tiene en vinilo y en CD MUST contar como un solo disco, y la cantidad de copias MUST NOT influir. El resultado SHALL mostrar la tapa con el disco asomado de su funda (el vinilo, si lo tiene en ese formato; si no, el CD), la banda, el título, el año (si lo tiene), los formatos en que se tiene y los géneros de la banda, con las acciones "Escuchar en Spotify", "Compartir", "Ver disco" y "Ver banda". Mientras hay un resultado y quedan discos por salir, "Otro" SHALL estar en un botón flotante con el dado, visible sin desplazarse. El botón MUST deshabilitarse mientras corre la animación. El resultado SHALL aparecer con la animación de la batea.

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
- **THEN** el sistema abre el detalle de ese disco (el vinilo, si lo tiene en los dos formatos), y atrás vuelve al sorteo con el mismo resultado, sin repetir la animación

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
