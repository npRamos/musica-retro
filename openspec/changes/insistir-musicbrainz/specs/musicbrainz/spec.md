## MODIFIED Requirements

### Requirement: Límite de pedidos
El sistema MUST hacer como máximo un pedido por segundo a MusicBrainz, cancelar los pedidos que ya no sirven (por ejemplo, al seguir escribiendo) y reintentar hasta 6 veces, con pausas crecientes entre intentos, ante una respuesta de servidor ocupado. Ante un corte de red o una demora excesiva MUST reintentar una vez. Un pedido que se reintenta MUST NOT frenar a los demás. Mientras reintenta una búsqueda en curso, el sistema MUST avisarlo. Al agotar los intentos, MUST avisar que MusicBrainz no responde y ofrecer "Reintentar", sin perder lo cargado. Las sugerencias SHALL pedirse recién después de 2 caracteres y una pausa al escribir.

#### Scenario: Escritura rápida
- **WHEN** la usuaria escribe "los piojos" de corrido
- **THEN** el sistema hace un solo pedido de búsqueda, después de la pausa

#### Scenario: Servidor ocupado
- **WHEN** MusicBrainz responde que está ocupado
- **THEN** el sistema avisa "MusicBrainz está ocupado, reintentando…" y vuelve a probar hasta 6 veces

#### Scenario: Se recupera
- **WHEN** MusicBrainz está ocupado en los primeros intentos y después responde
- **THEN** el sistema muestra los resultados, sin que la usuaria haga nada

#### Scenario: Intentos agotados
- **WHEN** MusicBrainz sigue ocupado después del último intento
- **THEN** el sistema avisa que no responde y ofrece "Reintentar"

#### Scenario: Reintentar a mano
- **WHEN** la usuaria toca "Reintentar" en el formulario de un disco
- **THEN** el sistema repite solo lo que falló y conserva lo que ya estaba cargado

#### Scenario: Pedido en segundo plano
- **WHEN** se está reintentando buscar el logo de una banda y la usuaria busca un disco
- **THEN** la búsqueda del disco sale sin esperar a que terminen los reintentos del logo
