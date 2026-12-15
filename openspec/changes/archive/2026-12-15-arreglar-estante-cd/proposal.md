## Why

La vista estante rompe la app entera (issue #23): cada lomo evalúa una variable `cd` que se borró en el refactor de formatos (2a13d6b), y el `ReferenceError` desmonta todo React porque no hay ningún límite de error. Como la vista elegida se recuerda en el dispositivo, al recargar vuelve a fallar: la app queda en negro y solo se recupera borrando los datos del sitio.

## What Changes

- Un límite de error en la raíz de la app: si cualquier pantalla falla al dibujarse, en lugar de quedar en blanco aparece un aviso con dos salidas: "Volver al inicio" (restablece cómo se ve la lista y recarga en la pantalla principal) y "Borrar los datos guardados en este dispositivo" (preferencias, copia del catálogo e imágenes; la sesión sigue iniciada).
- Un límite de error alrededor del estante: si el estante falla al dibujarse, en su lugar aparece un aviso con un botón para volver a la cuadrícula. El resto de la pantalla (encabezado, pestañas, barra con el cambio de vista) sigue andando, y la app ya no queda trabada por la vista recordada.
- Se corrige el lomo: el ancho, el alto y el tamaño de letra salen de una sola tabla de medidas por formato, con medidas por defecto para un formato que no esté en la tabla (por ejemplo, uno nuevo que todavía no tiene dibujo propio).
- El cassette tiene su propio tamaño de letra en el lomo, entre el del vinilo y el del CD.

## Capabilities

### New Capabilities

_(ninguna)_

### Modified Capabilities

- `consulta`: si una pantalla falla al dibujarse, la app muestra un aviso con salidas para recuperarse en lugar de quedar en blanco.
- `estante`: los lomos tienen letra por formato y medidas por defecto para formatos desconocidos; si el estante falla al dibujarse, se muestra un aviso con salida a la cuadrícula en lugar de dejar la app inutilizable.

## Impact

- Nuevo `src/componentes/LimiteDeError.jsx` (límite genérico y aviso de la raíz); `src/main.jsx` envuelve la app.
- `src/lib/almacen.js`: borrar todo lo guardado con el prefijo de la app. `src/lib/preferencias.js`: restablecer las preferencias de la lista.
- `src/componentes/Estante.jsx`: tabla `LOMO` en lugar de `ANCHO`/`ALTO`, el lomo usa sus medidas; límite de error alrededor del estante.
- Pantallas que muestran el estante (`src/pantallas/Inicio.jsx`, `src/pantallas/Banda.jsx`): no deberían cambiar si el límite queda dentro del componente.
- Sin cambios de datos, de base ni de dependencias. Resuelve el issue #23.
