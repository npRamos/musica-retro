## MODIFIED Requirements

### Requirement: Lista de deseados
La pantalla principal SHALL ofrecer en su encabezado la acción "Lista de deseados", que abre con un toque una pantalla con los discos que se quieren comprar, ordenados por banda y título salvo que se elija otro orden. Cada deseado MUST mostrar el disco, la banda y el formato, si tiene uno. Ajustes MUST NOT repetir la entrada. La lista MUST ser compartida entre todos los miembros del catálogo. Sin conexión, la lista MUST poder consultarse, y agregar, quitar o cargar deseados MUST estar deshabilitado, indicando el motivo.

#### Scenario: Ver la lista
- **WHEN** la usuaria toca "Lista de deseados" en la pantalla principal
- **THEN** ve los deseados ordenados por banda y título

#### Scenario: Lista compartida
- **WHEN** un miembro agrega un deseado
- **THEN** los demás miembros lo ven al sincronizar

#### Scenario: Lista vacía
- **WHEN** no hay deseados
- **THEN** la pantalla indica que la lista está vacía y ofrece agregar uno

#### Scenario: Sin conexión
- **WHEN** la usuaria abre la lista sin conexión
- **THEN** ve los deseados guardados en el dispositivo, sin poder agregar, quitar ni cargar

#### Scenario: Volver de la lista
- **WHEN** la usuaria abre la lista desde la pestaña "CDs" y usa atrás o la flecha ←
- **THEN** vuelve a la pantalla principal en "CDs"

#### Scenario: Entrada directa a la lista
- **WHEN** la app se abre directamente en la lista y la usuaria toca la flecha ←
- **THEN** ve la pantalla principal
