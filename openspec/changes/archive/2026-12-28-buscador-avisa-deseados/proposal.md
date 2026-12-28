## Why

**#30 · El buscador no mira los deseados.** Al buscar un disco que está en la lista de deseados, el inicio responde solo «No lo tenés» y ofrece «Agregarlo», que abre un alta sin relación con el deseado. Además, ese alta da por hecho que lo escrito es un disco: al buscar «Judas Priest», la banda queda en el campo Disco.

## What Changes

- Al buscar, el inicio muestra también los **deseados que coinciden**, cada uno con **«Cargar»**, que abre el alta desde ese deseado.
- Si no hay nada en la colección pero sí en deseados, el aviso lo dice: «No lo tenés, pero está en deseados».
- Para agregar desde el buscador se elige si lo escrito es **la banda o el disco**. Reemplaza a «Agregarlo».

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`: el buscador muestra los deseados que coinciden y, al agregar, pregunta si lo escrito es la banda o el disco.

## Impact

- **`src/pantallas/Inicio.jsx`:** los deseados que coinciden, el aviso y las dos formas de agregar.
- **`src/pantallas/Deseados.jsx` y `src/componentes/Tarjetas.jsx`:** la fila de un deseado pasa a ser un componente compartido.
- **Sin cambios de base ni de dependencias.** Usa `buscarDeseados` y `rutaCargar`, que ya existen.
