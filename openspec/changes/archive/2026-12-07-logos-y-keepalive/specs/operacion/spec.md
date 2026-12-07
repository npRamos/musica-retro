## MODIFIED Requirements

### Requirement: Keep-alive de Supabase
Un workflow programado SHALL hacer, al menos 4 veces por día, una solicitud a la base que escriba un registro de actividad, para evitar que el free tier pause el proyecto. La escritura MUST hacerse con una función que `anon` puede ejecutar pero que no recibe parámetros ni devuelve datos del catálogo. `anon` MUST NOT poder leer ni escribir directamente la tabla de actividad. El workflow MUST fallar si la solicitud no responde con éxito, y SHALL poder ejecutarse a mano.

#### Scenario: Registro exitoso
- **WHEN** corre el workflow programado
- **THEN** llama a la función `registrar_actividad` de la base, que actualiza la fecha de la última actividad y suma uno al contador, y el workflow termina bien

#### Scenario: Varias veces por día
- **WHEN** pasa un día completo
- **THEN** el workflow quedó programado para correr cuatro veces

#### Scenario: Comprobar que llega
- **WHEN** la usuaria consulta `public.actividad` en el SQL Editor
- **THEN** ve la fecha de la última corrida y cuántas veces corrió

#### Scenario: La tabla no es accesible
- **WHEN** alguien usa la clave `anon` para leer o modificar `public.actividad` por la API
- **THEN** la base no devuelve ni cambia nada

#### Scenario: Base pausada o caída
- **WHEN** la solicitud falla
- **THEN** el workflow termina con error, y GitHub notifica la falla
