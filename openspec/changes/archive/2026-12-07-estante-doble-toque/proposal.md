## Why

Al hojear el estante, quedarse quieto con el dedo apretado pone de frente la tapa del medio para verla. Pero con el estante abierto, tocar solo lo frena: para ver los datos del disco o ir a su detalle hay que soltar, esperar a que se cierre, buscar el lomo y tocarlo. Lo natural es tocar dos veces la tapa que se está mirando.

## What Changes

- Con el estante abierto, un doble toque sobre una tapa casi de frente saca ese disco y muestra la capa con su tapa, sus datos y "Ver disco", como tocar un lomo.
- Un doble toque sobre una tapa inclinada no hace nada; un toque solo sigue frenando el estante.
- La tapa que se puso de frente sigue de frente al soltar, mientras el estante se cierra, así hay tiempo de tocarla dos veces. Solo volver a moverlo la inclina otra vez.

## Capabilities

### New Capabilities

### Modified Capabilities
- `estante`: el doble toque sobre una tapa de frente saca el disco, y la tapa de frente sigue de frente al soltar.

## Impact

- `src/componentes/Estante.jsx`: detección del doble toque en el motor del estante y la regla de cuándo vuelve a inclinarse.
- `src/lib/hojear.js`: `casiDeFrente` y `esDobleToque`, con tests.
