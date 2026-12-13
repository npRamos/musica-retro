## MODIFIED Requirements

### Requirement: Acceso al sorteo
El encabezado de la pantalla principal SHALL ofrecer la acción "Sortear un disco", que abre la pantalla de sorteo sin filtros: Todos los formatos y ningún género. El sorteo MUST funcionar sin conexión con el catálogo guardado en el dispositivo.

#### Scenario: Abrir el sorteo
- **WHEN** la usuaria toca "Sortear un disco" en la pantalla principal
- **THEN** el sistema muestra la pantalla de sorteo con "Todos" y sin géneros elegidos

#### Scenario: Abrir el sorteo después de haber filtrado
- **WHEN** la usuaria sorteó con "CDs" y "thrash metal", volvió a la pantalla principal y toca "Sortear un disco"
- **THEN** el sorteo abre con "Todos" y sin géneros elegidos

#### Scenario: Sin conexión
- **WHEN** la usuaria sortea un disco sin conexión
- **THEN** el sorteo funciona y muestra la tapa guardada del disco

### Requirement: Filtros del sorteo
La pantalla de sorteo SHALL permitir elegir el formato (Todos, Vinilos o CDs; Todos por defecto) y ninguno, uno o varios géneros. Los géneros ofrecidos MUST ser los de las bandas con discos en el formato elegido, cada uno con la cantidad de discos, ordenados de mayor a menor cantidad. Con varios géneros elegidos, MUST entrar todo disco cuya banda tenga alguno de ellos; sin géneros elegidos, MUST entrar todo disco del formato. El sistema MUST mostrar cuántos discos entran. Los filtros SHALL mantenerse mientras dura la visita al sorteo: al sortear otro, al empezar de nuevo y al ir al disco, a la banda o a "Completar géneros" y volver. Los filtros MUST NOT recordarse de una visita a otra. Si hay géneros elegidos y quedan discos afuera porque su banda no tiene géneros, el sistema SHALL avisarlo con un acceso a "Completar géneros".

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
