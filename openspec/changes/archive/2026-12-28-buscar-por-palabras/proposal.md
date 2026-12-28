## Why

**#35 · Buscador por palabras.** Hoy el buscador responde «No lo tenés» de discos que están en la colección si se escriben la banda y el disco juntos («judas priest painkiller») o la banda sin sus signos («acdc»). Eso puede llevar a comprar un disco repetido.

## What Changes

- Cada **palabra** escrita puede coincidir con la banda o con el disco, en cualquier orden.
- Los **signos** no cuentan: «acdc», «ac dc» y «ac/dc» encuentran los discos de AC/DC.
- Vale igual para la **colección**, incluido el aviso de las otras pestañas, y para los **deseados**.
- Todo lo que hoy se encuentra se sigue encontrando.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`: el buscador compara por palabras contra banda y disco, sin signos.
- `deseados`: el buscador de la lista usa la misma regla.

## Impact

- **`src/lib/texto.js`:** la regla de coincidencia, compartida, con tests.
- **`src/lib/catalogo.js` y `src/lib/deseados.js`:** `buscar` y `buscarDeseados` la usan.
- **Sin cambios de pantalla, de base ni de dependencias.**
