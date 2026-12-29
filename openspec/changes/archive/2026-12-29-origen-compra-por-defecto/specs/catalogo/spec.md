## MODIFIED Requirements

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
