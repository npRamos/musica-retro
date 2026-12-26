## Context

Todos los pedidos a MusicBrainz pasan por una cola, a uno cada 1,1 s. Un 503 se reintentaba una vez, a los 2 s, sin soltar la cola. Con un 70 % de rechazos, un pedido falla cerca de la mitad de las veces. Los rechazos vienen en rachas, así que varios intentos seguidos no alcanzan.

## Goals / Non-Goals

**Goals:**
- Que la app se pueda usar con MusicBrainz saturado, respetando su límite de un pedido por segundo.

**Non-Goals:**
- Guardar respuestas entre sesiones o usar otra fuente de datos.
- Reintentar Cover Art Archive, Wikidata y Commons, que responden bien.

## Decisions

- **Pausas de 1, 2 y después 4 s.** MusicBrainz manda `Retry-After: 1` (que el navegador no puede leer, porque no lo expone por CORS), pero insistir a ese ritmo casi no sirve: con pedidos cada 1,2 s pasaron 3 de 24; cada 4 s, 13 de 24; cada 8 s, 3 de 12. Son pocas muestras y el servicio varía, pero 1 s fue lo peor.
- **Cada reintento vuelve al final de la cola.** Si la retuviera, un logo en segundo plano podría frenar más de 10 s una búsqueda. El límite de un pedido por segundo se mantiene.
- **502, 503, 504 y 429 cuentan como ocupado.** Un corte de red o una demora de 8 s se reintenta una sola vez: insistir sin señal solo demora el aviso.
- **El aviso es del cliente, no de cada pedido.** Una consulta en curso lo muestra si hay algo reintentándose. Puede ser otro pedido, pero igual explica la demora.
- **Si quien inició un pedido compartido lo cancela, el otro lo vuelve a pedir.** Con más reintentos, los pedidos duran más y es más fácil que se crucen: sin esto, el segundo quedaría "Buscando…" para siempre.

## Risks / Trade-offs

- [Con todo rechazado, el aviso final tarda unos 25 s] → el aviso intermedio explica la espera, y se puede seguir completando el formulario.
