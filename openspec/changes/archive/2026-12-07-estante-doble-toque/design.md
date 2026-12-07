## Context

El motor del estante (`Estante.jsx`) maneja su propia posición y dibuja cada cuadro. Abierto, tocar sin arrastrar suprime el clic (solo frena). La tapa del medio se pone de frente cuando el dedo queda apretado y quieto 300 ms (`frente`), y al soltar volvía a inclinarse en 300 ms.

## Goals / Non-Goals

**Goals:** abrir la capa del disco con un doble toque sobre la tapa que se está mirando, sin cambiar qué hace un toque solo.

**Non-Goals:** doble toque con el estante cerrado (ahí un toque ya saca el disco); gestos con el mouse distintos del doble clic.

## Decisions

- **Doble toque:** dos toques sin arrastrar, separados por menos de 350 ms y a menos de 30 px, con el estante abierto. Se detecta en el motor, al soltar, porque el clic de esos toques está suprimido. Con el mouse funciona igual (doble clic).
- **Qué tapa:** la que está bajo el dedo (`elementFromPoint`), no la del medio: es la que se tocó. Tiene que estar casi de frente, a menos de 25° (el motor guarda el ángulo de cada disco en cada cuadro), con el estante abierto al menos un 30 %. Sobre una tapa inclinada no hace nada: pasando, un doble toque accidental no saca discos.
- **Sacar:** el mismo `sacar` que tocar un lomo: sube el lomo y aparece la capa; al soltar, el estante se cierra como siempre.
- **La tapa de frente sigue de frente al soltar:** `frente` vuelve a 0 solo si se está pasando (arrastrando sin detenerse, siguiendo de largo o con la rueda). Sin esto, al soltar se inclinaba en 300 ms y el segundo toque la encontraba de costado. Al cerrarse, pasa de frente a lomo.

## Risks / Trade-offs

- [El primer toque frena el estante y mantiene la apertura mientras está apretado] → es lo que ya pasaba; el doble toque cabe en ese tiempo, y al soltar el cierre dura 900 ms.
