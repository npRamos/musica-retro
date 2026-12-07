## Context

**Lo que ya existe y se reusa:**
- `Inicio.jsx` calcula lo que se lista según `agrupar` (bandas, géneros, discos), `orden` y `generosFiltro`. Los helpers están en `catalogo.js`: `ordenarBandas`, `ordenarDiscos`, `agruparPorGenero`, `seccionesPorOrden`, `filtrarPorGenero` y `buscar`.
- `indice.js` decide las marcas: `criterioDe(orden, agrupar)` devuelve letra, mes o `null` (por género, las marcas son los títulos de sección); `marcaDe` y `primerasMarcas`.
- `Indice.jsx` es el índice vertical. Se guía por `data-marca` en el DOM.
- `PortadaBanda` usa `TONOS` y `tonoDe(nombre)` para las tarjetas sin imagen.
- `Batea.jsx` precarga las tapas con `crossOrigin = 'anonymous'` y respeta `prefers-reduced-motion`.
- `sincronizar` firma todas las imágenes y las precarga en segundo plano (`precargarImagenes`). El service worker las guarda con `CacheFirst`. Las tapas, en la práctica, ya están en el dispositivo.
- `ponerImagen(disco, 'tapa_path', blob)` en `catalogoContexto.jsx` es el único camino por el que se guarda una tapa: alta, edición, sumar copia y completar.
- `vista` es una preferencia compartida por la pantalla principal y la de banda.

## Goals / Non-Goals

**Goals:**
- Recorrer la colección como en un estante, reconociendo los discos por el color.
- Que el estante respete todo lo que ya se eligió: formato, mostrar, ordenar, filtro y búsqueda.
- Que funcione sin conexión y sin bajar imágenes para dibujar los lomos.
- Que sea fluido con cientos de discos en un celular de gama media.

**Non-Goals:**
- Separadores visibles entre tramos: los tramos se ven en la guía.
- Elegir a mano el color de un lomo.
- Un lomo por copia: es un lomo por disco, y la cantidad de copias se ve al sacarlo.
- El índice vertical en el estante: lo reemplaza la guía.

## Decisions

### Qué es un lomo y en qué orden van

Un lomo es una fila de `discos`. `src/lib/estante.js` arma una secuencia plana `[{ tipo: 'separador', marca } | { tipo: 'lomo', disco, banda, nuevaBanda }]` a partir de la misma lista que ve la pantalla:

| Mostrar | Secuencia de lomos | Separadores |
|---|---|---|
| Por banda | las bandas en el orden elegido; dentro de cada una, sus discos por año (como "Todos los discos" A→Z) | las marcas de `criterioDe`: letra, mes o género principal. Entre bandas, un espacio angosto (`nuevaBanda`) |
| Por género | cada sección de `agruparPorGenero`, y dentro, igual que "Por banda". Un disco aparece en cada género de su banda, como en la cuadrícula | el nombre del género |
| Todos los discos | `ordenarDiscos(…, orden)` | las marcas de `criterioDe` |

- **El filtro por género** se aplica igual que en la cuadrícula, y los chips se siguen viendo en vertical.
- **Al buscar,** el estante muestra los resultados sin separadores ni guía.
- **En la ficha de la banda,** los lomos son los discos del selector en el orden de la banda, sin separadores ni guía. En "Todos", un título que está en los dos formatos tiene dos lomos, uno al lado del otro.
- **La barra** cuenta lomos: "214 discos".

Los separadores son elementos de la secuencia, no decoración, para que la guía los encuentre por posición (`offsetLeft`), igual que el índice usa `data-marca`. **No se ven:** se dibujan como un ancla sin contenido, del ancho del espacio entre bandas. En la primera vuelta eran tarjetas como las de una batea, pero cortaban el estante; la guía de arriba alcanza para saber en qué tramo se está.

### Forma del lomo

```
 vinilo (solo vinilos)       CD (solo CDs)          mezclados (ficha, Todos)
 ┌──┐┌──┐┌──┐               ┌───┐┌───┐┌───┐         ┌──┐     ┌──┐
 │SO││SO││SU│               │ D ││ M ││ M │         │  │┌───┐│  │
 │DA││DA││MO│               │ I ││ E ││ E │         │  ││CD ││  │
 │· ││· ││· │               │ O ││ G ││ G │         │  ││   ││  │
 │Si││Do││Fi│               └───┘└───┘└───┘         └──┘└───┘└──┘
 └──┘└──┘└──┘                ancho ≈ 1,4× vinilo    el CD mide ≈ 75 % del alto
 alto = alto del estante                              apoyado abajo
```

- **Ancho:** 24 px el vinilo y 34 px el CD. Es el mínimo para leer el texto vertical, no la proporción real.
- **Alto:** el disponible, entre 220 y 520 px. Con los dos formatos juntos, el CD mide el 75 % del alto: se nota el formato sin que parezca cortado (al 45 %, la proporción real de un estuche junto a un LP, se veía como un error).
- **Texto:** vertical (`writing-mode: vertical-rl`), de arriba hacia abajo. Primero la banda, en la fuente `etiqueta`, y después el título, en peso normal. Lo que no entra se corta con "…".
- **Color del texto:** blanco o casi negro, el de mayor contraste con el fondo, con un mínimo de 4,5:1. Va calculado en `color.js` y no se guarda.
- **Sin tapa o sin color:** `TONOS[tonoDe(banda.nombre + titulo)]`.
- **Detalles:** un borde de 1 px en `metal` y un leve degradé vertical para que se lea como cartón. Nada de sombras pesadas.
- **Accesibilidad:** cada lomo es un `<button>` con `aria-label="Soda Stereo, Signos, 1986, vinilo"`.

### Color del lomo: se guarda en la base

**Migración:** `alter table discos add column color text check (color ~ '^#[0-9a-f]{6}$')`. Se lee en `sincronizar` y se guarda en la caché del catálogo. La caché vieja sin `color` se tolera.

**Cálculo** (`color.js`, función pura sobre RGBA para poder testearla):
1. Dibujar la tapa en un canvas de 32×32.
2. Hacer un histograma con 4 bits por canal, ignorando los píxeles transparentes.
3. Tomar el bin con más píxeles y devolver el promedio de sus píxeles como `#rrggbb`.

Se toma el color dominante y no el promedio porque el promedio de una tapa con mucho contraste da un gris barroso. Los lomos de verdad suelen tener el color de fondo de la tapa, que es el dominante.

**Cuándo se calcula:**
- **Tapa nueva:** en `ponerImagen` con campo `tapa_path`, a partir del blob ya procesado. Se guarda junto con `tapa_path` en el mismo `update`. Al quitar la tapa, `color = null`.
- **Discos que ya tienen tapa:** después de `sincronizar`, si hay conexión y alguno tiene `tapa_path` y no tiene `color`, se completan en segundo plano (`requestIdleCallback`), de a 2 en paralelo. La tapa sale de la caché de imágenes. Se guarda con un `update` por disco y se actualiza el estado local sin volver a sincronizar. Lo puede hacer cualquier miembro: si dos lo hacen a la vez, escriben lo mismo.
- **Si una tapa no se puede leer** (falla la red o el canvas), el disco queda sin color y se reintenta en la próxima sincronización. Mientras tanto, el lomo usa su tono.

**Alternativas descartadas:**
- Calcularlo en cada dispositivo y guardarlo en la caché local: cada dispositivo repite el trabajo, y un dispositivo nuevo ve los lomos grises hasta terminar.
- Calcularlo en la base: Postgres no decodifica imágenes, y una Edge Function es otra pieza que mantener.

### La guía

`Guia.jsx` es una fila horizontal arriba del estante:

```
 ┌──────────────────────────────────────────────────────────┐
 │ #  A  B  C (D) E  F  G  H  I  J  K  L  M  N  O  P  Q  R  S │  ← marcas en píldora/círculo (como el índice)
 └──────────────────────────────────────────────────────────┘
       la (D) resaltada = el tramo que está en el medio de la pantalla
```

- **Marcas:** las mismas del índice, una por separador y en el mismo orden. Las letras van en círculo y los géneros y meses en píldora, como el índice y los chips.
- **Resaltado:** la marca del último tramo que pasó el medio de la pantalla (`m`, que el estante le pasa a la guía por un control), que es donde se mira y desde donde se abre el estante al hojear. Antes se usaba el borde izquierdo: al hojear, la separación saca de la pantalla a los discos del borde, así que la letra resaltada no coincidía con los discos que se veían. Al principio del estante el punto se corre hacia el borde izquierdo, y al final hacia el derecho, sin saltos (`lib/guia.js`): si no, el primer y el último tramo no se podrían resaltar. Abierto, el punto es siempre el medio. Tocar una marca lleva el primer disco de su tramo a ese punto. El estante avisa a la guía en cada cuadro; solo hay re-render cuando cambia la marca.
- **Tocar** una marca desplaza el estante con una animación ease in-out, o instantáneo con movimiento reducido.
- **Arrastrar** sobre la guía recorre el estante de forma proporcional y muestra una burbuja con la marca, como la manija del índice.
- **Si las marcas no entran:** la guía se desplaza sola para mantener visible la resaltada.
- **Con menos de dos marcas,** no se muestra la guía.
- **En el estante no se muestra el índice vertical.** La preferencia de Ajustes sigue valiendo para la cuadrícula y la lista.

### Sacar un disco

- **Tocar un lomo** lo sube un 30 % de su alto con una transición corta, y abre sobre el estante una **capa** con la tapa grande, la banda, el título, el año, el formato, las copias y "Ver disco". Es una capa como las demás: atrás, Escape, tocar fuera y la ✕ la cierran, y no suma historial.
- **Tocar la tapa o "Ver disco"** abre el detalle (salto hacia abajo, como tocar una tarjeta). Al volver, el estante está en la misma posición.
- **Con la capa abierta**, deslizar hacia los costados pasa al lomo anterior o siguiente. Así se "hojea" sin cerrar.
- **Movimiento reducido:** sin la subida del lomo ni transiciones. Aparece la capa.

### Hojear al desplazar

Quieto, el estante son lomos rectos y planos, sin 3D. Al arrastrarlo, se abre: los discos se separan, giran y muestran la tapa, y el estante se curva como un cilindro. Al soltarlo, sigue de largo, frena y se cierra.

**El estante maneja su propia posición** (no usa el scroll del navegador). Las primeras versiones hojeaban sobre el scroll nativo y tenían cuatro problemas con la misma causa: la separación se sumaba al scroll, así que abiertas las tapas pasaban hasta 10 veces más rápido que el dedo; el scroll nativo y las transformaciones se dibujaban en momentos distintos, y cada cuadro de diferencia se veía como un salto; la guía miraba el scroll y la separación se centraba en el dedo, así que la letra no coincidía con lo que se veía; y el 3D dentro de un contenedor con scroll da parpadeos negros en Chrome de Android. Ahora:

- `m` es el punto del estante que está en el medio de la pantalla. Un disco que quieto está en `p` se ve en `medio + (p − m)·k`, con `k = 1 + estiramiento`. Lo del medio es siempre `m`: la guía resalta ese tramo y nunca se desincroniza.
- Arrastrar mueve `m` en `dx / k`: las tapas siguen al dedo, abiertas o no. Al soltar, la inercia frena con una constante de 325 ms.
- Al abrirse, el punto bajo el dedo no se mueve (`anclar`); al soltar, el ancla pasa al medio, así lo que se estaba mirando no se mueve al cerrarse. Cambiar el ancla no produce saltos: la posición en pantalla no depende de ella.
- Límites de `m`: quieto, como un scroll (de borde a borde; con pocos discos, centrado); abierto, hasta que el primer o el último disco quede en el medio; mezclados según la apertura.
- La pista se corre con `translate3d` y todo se escribe en el mismo `requestAnimationFrame`, sin re-render. El contenedor es `overflow: clip` (ni el navegador ni el foco lo desplazan) y `touch-action: pan-y` (el gesto vertical sigue desplazando la página).
- **Tocar y arrastrar no compiten:** tocar y levantar sin mover más de 8 px saca el disco y no mueve nada; arrastrar mueve y nunca saca un disco; tocar mientras sigue de largo o está abierto solo lo frena.
- La rueda del mouse (vertical u horizontal) mueve el estante y lo abre; el foco del teclado trae al medio el disco enfocado.

```
 quieto:      ||||||||||||||||||||||
 deslizando:  ||| / / /  [ ]  \ \ \ |||     los del centro muestran la tapa de frente,
                                         los de los costados siguen de lomo
```

- **Apertura** `a ∈ [0, 1]`: animación ease in-out que se abre en 700 ms mientras se arrastra (o sigue de largo, o gira la rueda) y se cierra en 900 ms al quedar quieto. Un progreso lineal en el tiempo avanza hacia 1 o 0 y la apertura es `easeInOut(progreso)`: si se suelta a mitad de camino, vuelve desde donde estaba. Antes salía de la velocidad del scroll y se abría y cerraba de golpe. Con `a = 0` no se aplica ninguna transformación a los discos y no se dibujan las tapas.
- **Cada disco es una bisagra:** el lomo de frente y la tapa pegada a su canto derecho, perpendicular, hacia adentro de la pantalla. Girar la pieza sobre ese canto trae la tapa al frente, como al hojear una batea. Siempre el mismo canto: antes la tapa salía del canto que miraba al centro y, al cruzarlo, saltaba de un canto al otro (unos 190 px en un cuadro), así que por un instante se veía dos veces. La tapa se corre para quedar centrada donde va el disco.
- **Ángulo:** depende de si se está pasando o detenido. **Pasando** (arrastrando, siguiendo de largo o con la rueda), todas inclinadas 50° hacia el mismo lado, mirando hacia donde llegan los discos: ninguna de frente. **Detenido** (el dedo apretado y quieto 300 ms; hasta 4 px de temblor cuentan como quieto), en 500 ms y con ease in-out, pasan a `90° + 45°·u`, con `u ∈ [−1, 1]` la distancia al centro de la pantalla en medias pantallas: la tapa del medio de frente, y las de los costados mirando hacia ella, como en un cilindro. Al moverse otra vez, vuelven a inclinarse en 300 ms; al cambiar de dirección, giran hacia el otro lado en 350 ms. Todo multiplicado por la apertura. Cambia de a poco con la posición: al cruzar el medio, la tapa gira, no salta. El lomo, girado más de 90°, queda de espaldas y no se dibuja.
- **Tamaño de las tapas:** al abrirse, los discos se achican (`scale3d`, en los tres ejes, porque el ancho de la tapa va en Z) desde la bisagra y hacia el medio del alto (sin bajar), hasta que la tapa mida el alto del estante pero nunca más de media pantalla de ancho. En un celular vertical el estante es más alto que ancha la pantalla, y con tapas del alto del estante se veía una sola, enorme. La cámara está al menos a 900 px: con una pantalla angosta quedaba muy cerca y deformaba las tapas.
- **Separación:** cada disco se aleja del centro en proporción a su distancia y a `a`, con un factor que depende del tamaño de las tapas (el alto del estante): con todo abierto, de cada tapa se ven tres cuartos, en abanico. Con un factor fijo, en un estante alto las tapas quedaban encimadas y no se veía nada, y con media tapa, o el 80 %, seguían muy pegadas. **Se separan primero y giran después:** la separación crece con la raíz de `a` y el ángulo, lineal; si crecieran juntos, al empezar a deslizar (o deslizando despacio) las tapas giraban antes de tener lugar. El ángulo y la curva dependen de dónde se ve cada disco ya separado.
- **Lo que la separación saca de la pantalla** queda escondido mientras dure: en una pantalla grande son muchas tapas.
- **Curva:** los discos se alejan en profundidad según `u²`, hasta 1,2 medias pantallas en los bordes, así se ven más chicos y el estante parece un cilindro, como la primera imagen de referencia. Crece con la raíz de `a`, como la separación: aparece enseguida al deslizar.
- **Solo transformaciones:** la posición de los lomos en la pista, la guía y "sacar un disco" siguen sobre la secuencia de siempre. Se calcula solo para los discos visibles. La cuenta está en `src/lib/hojear.js`, con tests.
- **Pocos discos** (una banda con 3): quieto, el estante va centrado; arrastrar lo abre igual y al soltar vuelve a centrarse.
- **Las tapas** se dibujan solo mientras el estante está abierto, con la URL ya firmada y la caché de imágenes. Sin tapa, la cara muestra el tono del lomo.
- **Movimiento reducido:** no se hojea ni sigue de largo; el estante se desplaza recto y los saltos de la guía son instantáneos.

### Pantalla completa apaisada

Con `matchMedia('(orientation: landscape) and (max-height: 500px)')`, solo en celulares, y la vista estante en la pantalla principal, `Inicio` pasa a un modo inmersivo:
- Se esconden el encabezado (título, búsqueda, pestañas), la barra, los chips y el `Fab`.
- Arriba queda una línea compacta con el formato ("Vinilos"), el orden ("A → Z · por banda") y la guía.
- El estante ocupa el resto, respetando `safe-area-inset-*`, sobre todo el notch a los costados.

No se usa la Fullscreen API para el modo apaisado: pide un gesto, se comporta distinto en cada navegador y la app instalada ya está en `standalone`. Para cambiar de formato u orden, se vuelve a vertical.

**Pantalla completa a pedido:** la barra del estante tiene un botón que activa el mismo modo en cualquier pantalla, también en la computadora. Como lo pide un toque, ahí sí se pide la Fullscreen API cuando existe (en el iPhone no: solo se esconde lo de la app). El estante ocupa todo el alto, sin el tope de 520 px. Se sale con el botón de la línea compacta, con Escape o saliendo de la pantalla completa del navegador. La elección se mantiene al ir al detalle de un disco y volver.

### Desplazamiento y rendimiento

- **Posición propia, no scroll nativo:** ver "Hojear al desplazar". La rueda del mouse (vertical u horizontal) mueve el estante en escritorio.
- **Sin virtualización:** un lomo es un botón con un `div` y dos `span`, sin imágenes. 1.000 lomos están bien. Si hiciera falta, la secuencia plana permite virtualizar después sin cambiar la API.
- **Al volver de un detalle,** la posición horizontal se recupera como hoy la vertical (`posiciones`), con una clave que incluye la vista.
- **En vertical,** el estante usa la altura que queda debajo de la barra y la guía (`100dvh` menos el encabezado). La página no se desplaza verticalmente en esta vista, salvo los chips de género cuando hay muchos.

## Risks / Trade-offs

- **[El color dominante no representa la tapa]** (por ejemplo, una tapa blanca con un detalle chico) → es lo esperable: el lomo de verdad también sería blanco. El texto oscuro mantiene la lectura. Si molesta, el siguiente paso es elegir el color a mano.
- **[Completar colores en segundo plano consume datos]** → las tapas ya están en la caché por la precarga actual, y cada `update` es de unos bytes. Se hace en `requestIdleCallback` y de a 2.
- **[Muchos lomos iguales]** (discos sin tapa del mismo tono) → el tono depende de banda y título, así que varía. La guía también ayuda.
- **[El texto vertical no entra en lomos de CD bajos]** → se corta con "…", y al sacar el disco se ve completo.
- **[Conflicto de preferencias]** → `vista = 'estante'` vale en la principal y en la ficha. En la ficha no hay guía, pero el estante funciona igual.
- **[Gestos que compiten]** → en el estante, tocar sin mover saca un disco y arrastrar (más de 8 px) mueve; el arrastre nunca saca un disco y tocar algo en movimiento solo lo frena. El deslizar entre discos solo existe en el detalle y en la capa, así que no choca con el estante. En la capa, deslizar entre lomos usa el mismo `deslizar.js` del detalle.

## Migration Plan

1. La usuaria corre la migración (`discos.color`).
2. Deploy. La primera sincronización con conexión completa los colores en segundo plano. Mientras tanto, los lomos usan su tono y se van coloreando.
3. **Rollback:** la columna puede quedar. La vista se deja de ofrecer quitando la opción de la barra, y `vista = 'estante'` guardada cae en cuadrícula.

## Open Questions

- **Sentido del texto en el lomo:** de arriba hacia abajo (la convención anglosajona) o de abajo hacia arriba (la europea, que también usan muchas ediciones nacionales). La propuesta arranca con **de arriba hacia abajo**. Es un cambio de una línea de CSS.
