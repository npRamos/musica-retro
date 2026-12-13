## 1. Lógica

- [x] 1.1 `sorteo.js`: estado de filtros en el módulo (`formato`, `generos`) con lectura, cambio y `nuevaVisita()` para volver a Todos y sin géneros. Con tests: `nuevaVisita` limpia, y la ronda empieza de cero al cambiar los filtros.
- [x] 1.2 `sorteo.js`: función para ordenar los chips (los elegidos primero, el resto hasta completar 8, todos si hay más de 8 elegidos). Con tests.
- [x] 1.3 `preferencias.js`: quitar `sorteoFormato` y `sorteoGeneros` de `POR_DEFECTO` y del comentario.

## 2. Pantallas

- [x] 2.1 `Inicio.jsx`: "Sortear un disco" llama a `nuevaVisita()` antes de `navegar('sorteo')`.
- [x] 2.2 `Sorteo.jsx`: leer y escribir los filtros del módulo en lugar de las preferencias. `sorteoSonido` sigue en las preferencias.
- [x] 2.3 `Sorteo.jsx`: usar el orden de chips nuevo con "Ver todos" cerrado. Abierto, el orden de siempre.

## 3. Cierre

- [x] 3.1 `npm test` y `npm run build` sin errores.
- [x] 3.2 Probar a mano: filtrar → Ver disco → atrás (se mantienen). Filtrar → Ver banda → atrás. Filtrar → Completar géneros → atrás. Filtrar → atrás a Inicio → Sortear (limpio). Recargar en `#/sorteo` (limpio).
- [x] 3.3 Probar un género elegido desde "Ver todos" y cerrar la lista: queda visible primero.
