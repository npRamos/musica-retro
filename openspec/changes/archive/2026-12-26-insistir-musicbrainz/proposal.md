## Why

MusicBrainz está saturado y rechaza muchos pedidos: el 26/12/2026, 14 de 20 recibieron un 503 "currently busy", casi todos por el límite global del servicio. La app reintenta una sola vez, así que cada búsqueda falla cerca de la mitad de las veces, y en el formulario no hay forma de volver a probar.

## What Changes

- Ante un servidor ocupado, **hasta 6 reintentos** en lugar de uno. Ante un corte de red, uno.
- **Aviso mientras insiste:** "MusicBrainz está ocupado, reintentando…".
- **"Reintentar"** donde faltaba: sugerencias de bandas y discos, edición y temas del formulario, y las búsquedas a mano.
- Un pedido que se reintenta **no frena a los demás**.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `musicbrainz`: reintentos y avisos en "Límite de pedidos".

## Impact

- **`src/lib/musicbrainz.js`:** reintentos, con tests.
- **`src/lib/useConsultaMb.js`:** `insistiendo` y `reintentar`.
- **`Formulario.jsx`, `FormDisco.jsx`, `Completar.jsx`, `CompletarGeneros.jsx`:** avisos y botones.
- **Sin migración.**
