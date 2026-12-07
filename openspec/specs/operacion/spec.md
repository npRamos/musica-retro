# operacion Specification

## Purpose
Mantener la app publicada y la base activa: deploy automático a GitHub Pages, keep-alive de Supabase, estructura de la base en migrations versionadas y un README para ponerla en marcha desde cero.
## Requirements
### Requirement: Deploy automático a GitHub Pages
Cada push a la rama `main` SHALL construir la app y publicarla en GitHub Pages. La configuración de Supabase MUST tomarse de variables del repositorio, nunca del código.

#### Scenario: Push a main
- **WHEN** se hace push a `main`
- **THEN** un workflow construye la app y la publica en la URL de Pages del repositorio

#### Scenario: Sin claves en el código
- **WHEN** se revisa el repositorio
- **THEN** no contiene la URL ni las claves de Supabase en archivos versionados, salvo un `.env.example` con valores vacíos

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

### Requirement: Estructura de la base versionada
La estructura de la base (tablas, tipos, triggers, funciones y políticas RLS) SHALL estar definida en migrations SQL dentro del repositorio, que se puedan aplicar sobre un proyecto vacío y dejarlo funcional.

#### Scenario: Proyecto nuevo
- **WHEN** se aplican las migrations en orden sobre un proyecto Supabase vacío
- **THEN** la base queda lista para que la app funcione, sin pasos SQL manuales adicionales

### Requirement: Documentación de puesta en marcha
El repositorio SHALL incluir un README con los pasos para crear el proyecto de Supabase, configurar Auth (signups deshabilitados, template con código, URLs de redirección), crear la usuaria, configurar Pages y las variables, y reactivar el keep-alive si GitHub lo desactiva.

#### Scenario: Reinstalar desde cero
- **WHEN** alguien sigue el README en un proyecto Supabase y un repo nuevos
- **THEN** obtiene la app funcionando sin información adicional

