## 1. Color en la base

- [x] 1.1 Migración `supabase/migrations/2026120X000000_color_de_lomo.sql`: `discos.color text` con `check (color ~ '^#[0-9a-f]{6}$')`. Usar la fecha que corresponda después de la migración de `logos-y-keepalive`.
- [x] 1.2 La usuaria corre la migración en Supabase.
- [x] 1.3 `catalogoContexto.jsx`: leer `color` en `sincronizar` y tolerar la caché vieja sin `color`.

## 2. Cálculo del color

- [x] 2.1 `src/lib/color.js`: `colorDominante(rgba)` (histograma de 4 bits por canal, ignorando lo transparente, y el promedio del bin mayor) y `colorDeTexto(hex)`, el de mayor contraste, con un mínimo de 4,5:1. Con tests: tapa blanca, tapa oscura, dos colores, imagen transparente.
- [x] 2.2 `imagen.js`: `colorDeImagen(blobOUrl)`, que dibuja en un canvas de 32×32 y llama a `colorDominante`.
- [x] 2.3 `ponerImagen` con `tapa_path`: calcular el color del blob y guardarlo en el mismo `update`. Al quitar la tapa, `color = null`.
- [x] 2.4 Completar en segundo plano: después de `sincronizar`, con conexión, los discos con tapa y sin color, en `requestIdleCallback` y de a 2. Actualizar el estado local sin volver a sincronizar. Ignorar los errores, que se reintentan en la próxima sincronización.

## 3. Secuencia del estante

- [x] 3.1 `src/lib/estante.js`: armar la secuencia de lomos y separadores para "Por banda", "Por género" y "Todos los discos", con el filtro de género. Usa `catalogo.js` e `indice.js`. Con tests: los escenarios de la spec (Dio y Megadeth, género repetido, meses, filtro).
- [x] 3.2 Variantes sin separadores: búsqueda y ficha (incluida "Todos" con los dos formatos).
- [x] 3.3 `marcasDeGuia(secuencia)`: las marcas en orden y el índice de su separador. Con tests.

## 4. Componentes

- [x] 4.1 `src/componentes/Estante.jsx`: contenedor con scroll horizontal, lomos (ancho, alto y alto del CD mezclado, texto vertical, color, tono de respaldo, `aria-label`) y separadores. Rueda vertical a horizontal en escritorio.
- [x] 4.2 `src/componentes/Guia.jsx`: marcas redondas, la resaltada según el scroll (con rAF), tocar para ir, arrastrar con burbuja y desplazarse sola para mostrar la resaltada.
- [x] 4.3 Capa "sacar el disco": subida del lomo, tapa grande con los datos y "Ver disco", deslizar entre lomos con `deslizar.js`, capa estándar y movimiento reducido.
- [x] 4.4 Recuperar la posición horizontal al volver del detalle, con `posiciones` y una clave que incluya la vista.

## 5. Integración

- [x] 5.1 `preferencias.js`: `vista` admite `'estante'`. Un valor desconocido cae en `'grilla'`.
- [x] 5.2 `ui.jsx` (`BarraLista`): selector de tres vistas con íconos (cuadrícula, lista, estante) y la actual marcada. Sumar `IconoEstante` en `Iconos.jsx`.
- [x] 5.3 `Inicio.jsx`: con la vista estante, usar `Estante` y `Guia`, contar discos en la barra y no montar `Indice`.
- [x] 5.4 `Inicio.jsx`: modo apaisado con `matchMedia('(orientation: landscape) and (max-height: 500px)')`. Esconder el encabezado, la barra, los chips y el `Fab`. Línea compacta con el formato, el orden, la agrupación y la guía, y bordes seguros. Mantener el tramo al girar.
- [x] 5.5 `Banda.jsx`: con la vista estante, `Estante` sin guía ni separadores, según el selector.

## 6. Cierre

- [x] 6.1 `npm test` y `npm run build` sin errores.
- [x] 6.2 Probar en el celular, en vertical y apaisado, con el catálogo real: fluidez con todos los vinilos, que los colores se completen, la guía, sacar un disco, volver del detalle y sin conexión.
- [x] 6.3 Probar con el tema claro y el oscuro y con distintos acentos: la guía se lee y los lomos no dependen del tema.
- [x] 6.4 Confirmar con la usuaria el sentido del texto del lomo (open question del design).

## 7. Hojear y sin separadores

- [x] 7.1 Separadores sin dibujar: un ancla sin contenido del ancho del espacio entre bandas. La guía la sigue encontrando por posición.
- [x] 7.2 `src/lib/hojear.js`: la apertura a partir de la velocidad (con suavizado) y la transformación de cada pieza (ángulo, lado de la tapa, separación y curva). Con tests.
- [x] 7.3 `Estante.jsx`: cada disco como bisagra (lomo y tapa), con la perspectiva centrada en la pantalla, transformaciones en un rAF solo para los visibles, las tapas solo con el estante abierto, y sin hojear con movimiento reducido.
- [x] 7.4 Revisar el efecto en un navegador (capturas con distintas aperturas) y ajustar ángulos, separación y curva.
- [x] 7.5 `npm test` y `npm run build` sin errores.
- [x] 7.6 Probar en el celular: hojear rápido y despacio, frenar, sacar un disco mientras se hojea, la guía y la fluidez con todos los vinilos.

## 8. Pantalla completa a pedido y más separación

- [x] 8.1 `hojear.js`: separación según el tamaño de las tapas (`separacionPara`), con el ángulo y la curva según dónde se ve cada disco ya separado. Que un dt negativo no deje la apertura fuera de 0 a 1. Con tests.
- [x] 8.2 `Estante.jsx`: esconder lo que la separación saca de la pantalla, y una medición de la velocidad que tolere cuadros lentos. Modo `llenar` sin tope de alto.
- [x] 8.3 `Inicio.jsx`: botón de pantalla completa en la barra del estante (Fullscreen API donde existe), salir con un botón, con Escape o al salir el navegador. Se mantiene al volver del detalle.
- [x] 8.4 `npm test` y `npm run build` sin errores.
- [x] 8.5 Probar en la computadora y en el celular: pantalla completa, entrar y salir, hojear con un estante alto (fluidez y separación).
- [x] 8.6 Pocos discos: arrastrar sobre el estante hojea aunque no haya scroll, sin sacar el disco al soltar, y los lomos centrados. El CD junto a vinilos al 75 % del alto.
- [x] 8.7 Probar en el celular una banda con pocos discos y los dos formatos.
- [x] 8.8 Más espacio al hojear: de cada tapa se ve el 80 %, y se separan antes de girar (raíz de la apertura).
- [x] 8.9 Al tocar se separan alrededor del dedo (sin girar), con el centro que sigue al dedo. Curva más marcada (cilindro) que aparece enseguida al deslizar, y entre vecinos una tapa entera.
- [x] 8.10 Hojear más suave (abre en 200 ms y cierra en 380 ms). La guía resalta el tramo del medio de la pantalla, el mismo que se ve al hojear, en lugar del borde izquierdo.
- [x] 8.11 El estante maneja su propia posición (sin scroll nativo): las tapas siguen al dedo, inercia al soltar, apertura y cierre ease in-out lentos, la guía lee lo que está en el medio, y tocar y arrastrar no compiten (sin separación al apoyar el dedo).
- [x] 8.12 Tapas a la medida de la pantalla (como mucho media pantalla de ancho, con `scale3d`), menos de frente (70° en el centro, unos 45° en los bordes) y cámara a 900 px como mínimo.
- [x] 8.13 Tapas pegadas siempre al canto derecho y ángulo continuo (90° ± 45°): al cruzar el medio, la tapa gira en lugar de saltar de canto (se veía dos veces). Al achicarse, hacia el medio del alto, sin bajar.
- [x] 8.14 Pasando, las tapas van inclinadas hacia el mismo lado (ninguna de frente); con el dedo apretado y quieto 300 ms, la del medio se pone de frente.
