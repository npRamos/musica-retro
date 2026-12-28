## ADDED Requirements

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
