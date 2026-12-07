## 1. Lógica

- [x] 1.1 Extraer de `sorteo.js` la agrupación por título (banda + título normalizado, vinilo primero) a una función compartida, sin cambiar el comportamiento del sorteo. Los tests del sorteo siguen pasando.
- [x] 1.2 `catalogo.js`: `titulosDeBanda(discos, bandaId, orden)` para "Todos", ordenada según `ordenBanda`. "Última compra" usa la fecha más reciente del título. Con tests: un título en los dos formatos, los discos sin año al final, cada orden.
- [x] 1.3 `catalogo.js`: resumen de la banda (vinilos, CDs y títulos en los dos formatos). Con tests.
- [x] 1.4 `catalogo.js` o `discografia.js`: `enOtroFormato(discos, disco)`, que devuelve el disco del mismo título en el otro formato, o null. Con tests de tildes y mayúsculas.
- [x] 1.5 `deseados.js`: `pendientesDeBanda` acepta `'todos'`. Con tests.

## 2. Ruta y navegación

- [x] 2.1 Leer `ver` de la consulta en `App.jsx` y pasarlo a `Banda`. Sin `ver`, usar el formato de la ruta. Un valor inválido o un formato que la banda no tiene cae en el formato que sí tiene.
- [x] 2.2 Volver del detalle a la ficha sin perder `ver`: que `subir` no reemplace una entrada `banda/:id` que ya está, o que `Disco.jsx` suba a la ruta guardada. Con tests en `router.test.js`.
- [ ] 2.3 Probar a mano los escenarios de navegación: Todos → CD → atrás, cambiar el selector → atrás, entrada directa.

## 3. Ficha de la banda

- [x] 3.1 `Banda.jsx`: encabezado con el nombre y "Editar banda", sin el subtítulo de formato.
- [x] 3.2 Cabecera: `PortadaBanda` chica con las tapas de los dos formatos, `FilaGeneros`, resumen por formato y "Ver en MusicBrainz ↗" si hay `mbid`.
- [x] 3.3 Selector con `Segmentado` (solo con los dos formatos), con la cantidad en cada opción. Al cambiar, navega reemplazando la entrada.
- [x] 3.4 `Tarjetas.jsx`: `TarjetaDisco` acepta `formatos` y muestra un `BadgeFormato` por cada uno, en la grilla y en la lista.
- [x] 3.5 Lista de "Todos" con `titulosDeBanda`. Tocar la tarjeta abre el primer disco. La barra cuenta tarjetas.
- [x] 3.6 Pendientes según el selector, con la etiqueta de formato en "Todos".
- [x] 3.7 El `Fab` precarga el formato del selector, o el de la ruta en "Todos".

## 4. Detalle del disco

- [x] 4.1 `Disco.jsx`: el nombre de la banda con `IconoSiguiente`, como un enlace.
- [x] 4.2 `Disco.jsx`: fila "También en CD →" / "También en vinilo →" con `enOtroFormato`, que navega reemplazando la entrada.

## 5. Sorteo

- [x] 5.1 `Sorteo.jsx`: `Fab` con `IconoDado` y la etiqueta "Sortear otro". Visible con un resultado y la ronda sin agotar, y deshabilitado mientras se revela. Sumar espacio abajo en `main`.
- [x] 5.2 `Resultado`: los botones de abajo pasan a ser "Ver disco" y "Ver banda". "Ver banda" navega a `…/banda/:id?ver=todos`.
- [x] 5.3 Filtros plegables: con un resultado y los filtros abiertos, el título "Filtros" (con la flecha) los pliega.
- [ ] 5.4 Probar: sortear, bajar hasta "Compartir", tocar el dado sin subir. Abrir los filtros, plegarlos y comprobar que el resultado sigue. Agotar la ronda.

## 6. Cierre

- [x] 6.1 `npm test` y `npm run build` sin errores.
- [ ] 6.2 Probar en el celular, con el tema oscuro y el claro, una banda con los dos formatos y una con uno solo.
- [ ] 6.3 Cerrar los issues #15 y #16 con el commit.
