## ADDED Requirements

### Requirement: Fallas al ingresar
Cuando no se puede completar un paso del ingreso (con contraseña, pedir un mail, escribir el código o recuperar la contraseña), el sistema MUST distinguir la falta de conexión, el rechazo de los datos y las demás fallas. MUST NOT decir que los datos son incorrectos si no se pudieron comprobar. Lo escrito MUST conservarse para volver a intentar.

#### Scenario: Entrar sin conexión
- **WHEN** la usuaria escribe su mail y su contraseña sin conexión y toca "Entrar"
- **THEN** el sistema indica que no hay conexión, sin decir que los datos son incorrectos, y conserva lo escrito

#### Scenario: Falla del servicio
- **WHEN** el servicio de ingreso responde con un error que no es por los datos
- **THEN** el sistema indica que no se pudo entrar y que pruebe de nuevo

#### Scenario: Código sin conexión
- **WHEN** la usuaria escribe el código del mail y no hay conexión
- **THEN** el sistema indica que no hay conexión, sin decir que el código no es válido
