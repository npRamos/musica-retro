## Context

Hoy un formato es `'vinilo' | 'cd'` (enum `formato_disco` en la base) y sus datos están repartidos:

```
catalogo.js      FORMATOS, NOMBRE_FORMATO, NOMBRE_FORMATO_SINGULAR, resumenDeBanda {vinilo, cd, enLosDos}, verDeFicha (tiene.length === 2)
router.js        SLUG_FORMATO, FORMATO_DE_SLUG, claveDe: /^(vinilos|cd)\/banda\//
estado.js        ESTADOS_POR_FORMATO, mensaje "para CD / vinilo"
importar.js      ALIAS_FORMATO (… c → cd)
exportar.js      ALCANCES, SLUG_ALCANCE, FORMATO_CSV
sorteo.js        FORMATOS_SORTEO; las bolas ponen el vinilo primero
discografia.js   ES_FORMATO (regex de MusicBrainz)
Estante.jsx      ANCHO {vinilo, cd}, ALTO_CD
Batea.jsx        disco que asoma: vinilo girando o CD
imagenCompartir  dibujarCd / vinilo
Iconos.jsx       IconoFormato: vinilo ? IconoVinilo : IconoCd
Inicio.jsx       otroFormato(formato), pestañas = FORMATOS
Banda.jsx        textoResumen, dosFormatos, opciones del Segmentado
FormDeseado.jsx  OPCIONES_FORMATO
```

La pestaña de la pantalla principal, el formato de la ruta (`#/vinilos/banda/:id`) y la preferencia `formato` hoy son la misma cosa que el formato del disco. Con "Otros", eso se separa.

## Goals / Non-Goals

**Goals:**
- Cargar y usar cassettes en todo lo que ya funciona con vinilos y CDs.
- Que sumar otro formato más adelante sea agregar una entrada al registro y sus dibujos.
- No cambiar nada visible para quien no tiene cassettes, salvo los textos que hoy dicen "en los dos".

**Non-Goals:**
- Pestañas configurables o con scroll horizontal.
- Tapa con la proporción real de la carátula del cassette: sigue cuadrada.
- Otros formatos además del cassette (DVD, 8-track…), por ahora.

## Decisions

### Registro de formatos y pestañas

`src/lib/formatos.js`:

```js
export const FORMATOS = {
  vinilo:   { nombre: 'Vinilos',   singular: 'vinilo',   pestana: 'vinilo', estados: [...], alias: ['vinilo','vinil','lp','v'], csv: 'Vinilo',   mb: /vinyl/i },
  cd:       { nombre: 'CDs',       singular: 'CD',       pestana: 'cd',     estados: [...], alias: ['cd','c'],                  csv: 'CD',       mb: /\bCD\b/i },
  cassette: { nombre: 'Cassettes', singular: 'cassette', pestana: 'otros',  estados: [...], alias: ['cassette','casete','k7','cas'], csv: 'Cassette', mb: /cassette/i },
}
export const ORDEN = ['vinilo', 'cd', 'cassette']   // orden de presentación y de "cuál primero"

export const PESTANAS = {
  vinilo: { nombre: 'Vinilos', slug: 'vinilos', formatos: ['vinilo'] },
  cd:     { nombre: 'CDs',     slug: 'cd',      formatos: ['cd'] },
  otros:  { nombre: 'Otros',   slug: 'otros',   formatos: ['cassette'], soloSiHay: true },
}
```

- Lo visual (ícono, lomo, cómo asoma) queda en los componentes, en un mapa por formato junto a cada dibujo. No va al registro, para no mezclar JSX en `lib`.
- `ORDEN` reemplaza "el vinilo primero": el representante de un título es el primero de sus discos según `ORDEN`.

### Pestaña ≠ formato

- La ruta usa el **slug de la pestaña**: `#/otros`, `#/otros/banda/:id`. `claveDe` se arma con los slugs del registro, no con un regex fijo.
- La preferencia `formato` pasa a guardar la **pestaña** (`'vinilo' | 'cd' | 'otros'`). Los valores viejos ya son pestañas válidas, así que no hay que migrar nada.
- `Inicio` filtra con `discos.filter(d => pestana.formatos.includes(d.formato))`. En vez de `formato`, las funciones de lista (`bandasDeFormato`, `buscar`, `ordenarDiscos` sueltos) reciben la lista de formatos de la pestaña.
- **"Otros" solo aparece si hay discos de sus formatos.** Si la pestaña recordada es "otros" y ya no hay, se abre en Vinilos.
- En "Otros", las tarjetas de disco y de banda muestran el `BadgeFormato`. Con un solo formato en Otros es redundante, pero deja claro qué es cada cosa y sirve cuando haya más.
- "Agregar" (el `+`) desde Otros precarga el primer formato de la pestaña (cassette).
- La ruta de la ficha de un disco sube a `${slug de la pestaña de su formato}/banda/:id`. Hay que reemplazar `SLUG_FORMATO[disco.formato]` por `slugDePestana(disco.formato)`.

### Ficha de la banda con N formatos

- `resumenDeBanda` devuelve `{ porFormato: { vinilo: 8, cd: 5, cassette: 1 }, titulos, enVarios }`. `enVarios` cuenta los títulos que están en más de un formato.
- Texto: "8 vinilos · 5 CDs · 1 cassette · 2 en más de un formato". Solo lleva los formatos que tiene la banda.
- **Selector:** se muestra si la banda tiene 2 o más formatos, con Todos y uno por cada formato que tiene, en `ORDEN`. Con vinilo, CD y cassette son 4 opciones: hay que probar que `Segmentado` entre en 360 px. Si no entra, las cantidades pasan abajo o se achica el texto.
- **Inicial:** si se entró desde una pestaña de un solo formato, ese formato. Desde Otros, el primer formato de Otros que tiene la banda. `?ver=` acepta cualquier formato del registro.
- `verDeFicha`: con un solo formato, ese. Con varios, lo pedido si es válido (`todos` o uno que tiene). Si no, el de la pestaña de entrada si lo tiene, o el primero que tiene.

### "También en …"

`enOtrosFormatos(discos, disco)` devuelve la lista (en `ORDEN`) en lugar de uno solo. El detalle muestra una fila por cada uno: "También en CD →", "También en cassette →".

### Buscador

`buscar` devuelve las coincidencias de la pestaña activa y, por cada otra pestaña, cuántas hay. Se muestra un aviso por cada pestaña con coincidencias: "También lo tenés en CD (1)", "También lo tenés en Otros (1)". Para Otros se usa el nombre del formato si hay uno solo.

### Estados

`cassette: ['cinta_enredada', 'caja_rota', 'sin_caja', 'sin_caratula']`. Las etiquetas: "Cinta enredada", "Caja rota", "Sin caja" y "Sin carátula". El check de la base suma los dos valores nuevos. Rayado y Muy rayado no aplican, y la regla de exclusión sigue igual.

Al cambiar el formato de un disco, `estadoDelFormato` ya quita lo que no corresponde. Por ejemplo, un CD con "Caja rota" que pasa a cassette la conserva.

### Importar

Se suman los alias `cassette`, `casete`, `k7` y `cas`. Los alias se comparan normalizados (sin tildes ni mayúsculas), así que `Casete` y `K7` también entran. `c` sigue siendo CD, por compatibilidad con las listas que ya se usaron. La ayuda de la pantalla suma "cassette, casete, k7".

### MusicBrainz

`ES_FORMATO.cassette = /cassette/i` matchea "Cassette" y "Microcassette". El selector de ediciones agrupa igual que hoy: las del formato elegido primero, y "Ver otros formatos".

### Dibujos

- **Ícono:** cassette de frente (rectángulo redondeado, dos carretes y la ventanita), con el mismo trazo que `IconoVinilo` e `IconoCd`.
- **Lomo en el estante:** la caja de un cassette tiene un lomo de unos 7 cm contra 12,5 cm del CD y 31 cm del LP. Se usa `ALTO.cassette ≈ 0.55` (solo con formatos mezclados, igual que el CD hoy) y un ancho similar al del CD, el mínimo para leer el texto vertical. `ALTO_CD` pasa a ser `ALTO = { vinilo: 1, cd: 0.75, cassette: 0.55 }`.
- **Batea:** el cassette sale hacia arriba de su caja, sin girar. Si hay que reducir el movimiento, queda asomado y quieto.
- **Imagen para compartir:** `dibujarCassette(ctx, …)`, con el mismo dibujo que la batea.
- **Funda en la batea:** sigue cuadrada, porque la tapa es cuadrada.

### Sorteo y exportación

- `FORMATOS_SORTEO` y `ALCANCES` se arman desde el registro: Todos/Todo y un formato por cada uno **con discos**. Sin cassettes, las opciones quedan como hoy.
- En el sorteo, la bola de un título muestra asomado el primero de sus formatos según `ORDEN`.
- El nombre del archivo exportado usa el slug del formato: `…-cassettes.csv`.

### Deseados

`FormDeseado` arma las opciones desde el registro: Cualquiera · Vinilo · CD · Cassette. El texto de ayuda pasa a "Sirve en cualquier formato". Los pendientes en la ficha siguen al selector, que ahora puede estar en Cassettes.

## Risks / Trade-offs

- **`alter type … add value` no se puede usar en la misma transacción en que se agrega.** La migración solo agrega el valor y cambia el check. No inserta nada.
- **Cuatro opciones en el `Segmentado` de la ficha** pueden no entrar en pantallas chicas. Solo pasa con bandas que tienen los tres formatos, y se prueba en 360 px.
- **Copias del catálogo guardadas en el dispositivo:** un dispositivo con la app vieja que recibe un disco `cassette` no lo va a mostrar en ninguna pestaña. Se actualiza con el service worker, como siempre. Sin riesgo de datos.
- **El refactor toca muchos archivos.** Para que el cambio de comportamiento sea fácil de revisar, va en commits separados: primero el registro y la generalización a N (sin cassette y sin cambios visibles), después el cassette.

## Migration Plan

1. Migración: `add value 'cassette'` y el check de estados. Es compatible con la app actual, que nunca manda `cassette`.
2. Deploy de la app con el registro y el cassette.
3. Cargar el cassette real y probar: pestaña Otros, ficha, sorteo, estante, exportar.
