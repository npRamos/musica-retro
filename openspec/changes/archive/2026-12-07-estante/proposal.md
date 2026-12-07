## Why

La cuadrícula y la lista sirven para buscar, pero no se parecen a mirar la colección. En el estante de verdad se ven los lomos uno al lado del otro, se reconoce un disco por su color y se saca para ver la tapa. Otra aplicación de catálogo de discos muestra la colección así, como lomos con el color de cada disco, y a la usuaria le gustaría tener esa forma de recorrerla.

## What Changes

- **Una tercera vista, "Estante"**, además de cuadrícula y lista. Se elige en la barra de la lista y se recuerda en el dispositivo. Está en la pantalla principal y en la ficha de la banda.
- **Cada disco es un lomo** de su color, con la banda y el título escritos en vertical:
  - el color sale de la tapa;
  - sin tapa, toma un tono sobrio como las tarjetas;
  - el vinilo es alto y angosto, y el CD, más ancho y, junto a vinilos, más bajo.
- **El orden es el de siempre.** El estante sigue "Mostrar" y "Ordenar" (por banda, por género o todos los discos; A→Z, Z→A, última compra o género), el filtro por género y la búsqueda. Los tramos (la letra, el género o el mes) se ven en la guía de arriba: en el estante no hay separadores, para que se vea como un estante de verdad.
- **Guía arriba del estante:**
  - la fila de marcas del orden actual (A B C…, los géneros o los meses), con el tramo que se está viendo resaltado;
  - tocar una marca lleva a ese tramo, y arrastrar sobre la guía recorre el estante;
  - con el celular apaisado, muestra también el orden ("A → Z · por banda").
- **Hojear al desplazar:** quieto, el estante son lomos rectos. Al deslizarlo, los discos se separan, se inclinan y muestran la tapa, más cuanto más rápido, y el estante se curva. Al frenar, vuelven a ser lomos.
- **Sacar un disco:** tocar un lomo saca el disco del estante y muestra su tapa con la banda, el título y el año. Tocar la tapa o "Ver disco" abre el detalle.
- **Pantalla completa:** con el celular apaisado, el estante ocupa toda la pantalla y se esconden el encabezado y las pestañas. En cualquier pantalla, también la computadora, un botón del estante la activa a pedido.
- **Color del lomo guardado:** se calcula una vez, al guardar la tapa. Los discos que ya tienen tapa se completan solos en segundo plano.

## Capabilities

### New Capabilities

- `estante`: la vista de estante, que cubre los lomos, el orden y los tramos, la guía, hojear al desplazar, sacar un disco, la pantalla completa apaisada y el color de cada lomo.

### Modified Capabilities

_Ninguna._ El estante se suma como una vista más: cuadrícula, lista, orden, agrupación, filtro, búsqueda e índice siguen igual en sus vistas. Lo que cambia con el estante, como la barra con tres vistas y el índice escondido, está en la spec `estante`.

## Impact

- **Migración:** `discos.color text`, con un `check` de formato `#rrggbb`. Es nullable: los discos sin tapa no tienen color.
- **`src/lib/imagen.js` / `catalogoContexto.jsx`:** calcular el color al poner la tapa (`ponerImagen`), y el completado en segundo plano de los que no lo tienen. Leer `color` en `sincronizar`.
- **`src/lib/color.js` (nuevo):** color dominante y color del texto según el contraste. Con tests.
- **`src/lib/estante.js` (nuevo):** arma la secuencia de lomos y marcas de tramo a partir de lo que ya calculan `catalogo.js` e `indice.js`. Con tests.
- **`src/componentes/Estante.jsx` y `Guia.jsx` (nuevos).**
- **`ui.jsx` (`BarraLista`):** tres vistas.
- **`Inicio.jsx` y `Banda.jsx`:** usan el estante cuando es la vista elegida.
- **`preferencias.js`:** `vista` admite `'estante'`.
- **Depende de `ficha-de-banda-y-sorteo`,** por la ficha con el selector. Conviene implementarlo después de los otros dos changes.
