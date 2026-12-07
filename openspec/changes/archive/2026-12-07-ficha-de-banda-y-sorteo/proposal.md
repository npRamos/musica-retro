## Why

- **#16 · Ficha de la banda.** Hoy la pantalla de una banda muestra solo los discos del formato de la pestaña. Para saber todo lo que tenés de Soda Stereo hay que entrar dos veces, una por pestaña, y los datos de la banda (logo, enlace a MusicBrainz) solo se ven al editarla. La usuaria quiere ver en un solo lugar los datos de la banda y todo lo que tiene de ella, vinilos y CDs, sabiendo cuál es cuál, y editar desde ahí.
- **#15 · Sorteo.** "Otro" queda al final del resultado, y para sortear de nuevo hay que bajar. Además, una vez abiertos los filtros para ver cuáles están aplicados, no hay forma de cerrarlos sin sortear.

## What Changes

**Ficha de la banda (#16).** La pantalla de banda pasa a ser una ficha:
- Arriba, los datos: imagen o logo, géneros, cuántos discos hay de cada formato (y cuántos en los dos) y "Ver en MusicBrainz" si la banda está enlazada.
- Un selector **Todos · Vinilos · CDs**, solo si la banda tiene discos en los dos formatos. Arranca en el formato de la pestaña desde donde se entró, así lo de siempre no cambia.
- En **Todos**, cada disco se identifica con su formato. Un título que se tiene en vinilo y en CD aparece una sola vez, con las dos etiquetas, y abre el vinilo.
- "Editar banda" sigue en el encabezado de la ficha.
- Los pendientes siguen al selector: en Todos se ven los deseados de cualquier formato.
- En el detalle de un disco, el nombre de la banda se ve como un enlace (con flecha) que lleva a la ficha.
- Si el disco también está en el otro formato, el detalle ofrece "También en CD" (o en vinilo).
- El resultado del sorteo suma "Ver banda".

**Sorteo (#15):**
- "Otro" pasa a ser un **botón flotante con el dado**, siempre a mano mientras hay un resultado.
- Con un resultado en pantalla, los filtros abiertos se pueden **volver a plegar** tocando su título.

Queda fuera, en el issue #18: traer de MusicBrainz más datos de la banda (país, años de actividad, integrantes).

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`:
  - "Pantalla de banda" pasa a ser la ficha, con datos y selector de formato.
  - "Barra de la lista" cambia el encabezado de la banda.
  - "Navegación jerárquica" suma el salto del sorteo a la banda y conserva el selector al volver.
  - Se agregan "Ir a la banda desde el detalle" y "Mismo disco en el otro formato".
- `deseados`: "Pendientes en la pantalla de banda" sigue al selector de formato.
- `sorteo`:
  - "Sortear un disco" suma "Ver banda", y "Otro" pasa a ser un botón flotante.
  - "Filtros del sorteo" se pueden plegar.

## Impact

- **Sin migración:** usa lo que ya está en `bandas` y `discos`.
- **`src/pantallas/Banda.jsx`:** cabecera con datos, selector, lista de Todos y pendientes según el selector.
- **`src/lib/catalogo.js`:** una función que arma la lista de Todos (títulos con sus formatos, en el orden de la banda). Con tests.
- **`src/lib/deseados.js`:** `pendientesDeBanda` acepta "todos". Con tests.
- **`src/lib/router.js` / `App.jsx`:** la vista del selector va en la ruta (`?ver=todos|vinilo|cd`). Volver desde un disco conserva lo elegido.
- **`src/componentes/Tarjetas.jsx`:** las etiquetas de formato en la tarjeta de disco, para Todos.
- **`src/pantallas/Disco.jsx`:** el nombre de la banda como enlace y "También en …".
- **`src/pantallas/Sorteo.jsx`:** `Fab` con el dado, "Ver banda" y filtros plegables.
