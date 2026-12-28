## Context

`buscar` (`catalogo.js`) y `buscarDeseados` (`deseados.js`) repiten la misma condición: el texto completo, normalizado, tiene que estar dentro del título o dentro del nombre de la banda. `normalizar()` conserva los signos y es espejo de `public.normalizar()` en la base, donde define qué bandas y discos son el mismo.

## Goals / Non-Goals

**Goals:**

- Una sola regla de coincidencia para los dos buscadores.
- No perder ningún resultado de los actuales.

**Non-Goals:**

- Tolerar errores de tipeo u ordenar por relevancia.
- Cambiar las sugerencias de los formularios, las búsquedas en MusicBrainz o la detección de repetidos.

## Decisions

**1. Una función en `texto.js`, sin tocar `normalizar()`.** `coincidencia(texto)` devuelve una función que recibe los campos (banda y título) y dice si coinciden, o `null` si no hay texto. Cambiar `normalizar()` afectaría la detección de repetidos y la desalinearía de la base.

**2. Quitar los signos de los dos lados, sin dejar espacio.** «AC/DC» queda «acdc». Lo escrito se separa por espacios y a cada palabra también se le quitan los signos. Así «acdc», «ac/dc» y «ac dc» («ac» y «dc», las dos dentro de «acdc») coinciden. Reemplazar los signos por espacios, la alternativa, no resuelve «acdc».

**3. Cada palabra puede estar en cualquier parte de una palabra, no solo al principio.** Es como funciona hoy («killer» encuentra «Painkiller»), y exigir el comienzo perdería resultados.

**4. Si lo escrito son solo signos, se compara como hoy.** Sin letras ni números no queda ninguna palabra, y sin este caso «!!!» coincidiría con todo. Un signo suelto junto a palabras («guns & roses») se ignora.

## Risks / Trade-offs

- [Las palabras cortas («de la») traen más resultados que antes, porque ya no tienen que estar juntas] → Se acepta: un resultado de más molesta menos que un «No lo tenés» falso, y cada palabra que se agrega achica la lista.
- [«acdc» no encuentra una banda cargada como «AC DC», con espacio] → Queda afuera: ignorar también los espacios del nombre uniría palabras vecinas y daría coincidencias falsas.
