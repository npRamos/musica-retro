## Why

Hay dos problemas chicos que no tienen relación entre sí:

- **#14 · Logos de color que se ven celestes.** Los logos de Slipknot, Quiet Riot y Sumo son rojos y se ven celestes. Para la detección, el rojo puro cuenta como "oscuro": su luminancia percibida es 0,21, debajo del umbral de 0,35. Entonces se marca para invertirse, y `invert()` convierte el rojo en cian.
- **#17 · Supabase avisa que va a pausar el proyecto.** El keep-alive corre bien cada 3 días, pero el 25/11 igual llegó el aviso de que el proyecto no tuvo "actividad suficiente" en 7 días. Según Supabase, un proyecto gratis está inactivo si no recibe unas pocas consultas a la base por día. Un `select 1` cada 3 días no llega a eso.

## What Changes

- **Logos:** el logo invertido conserva su tono. Se invierte la luz pero no el color: un rojo oscuro pasa a rojo claro, y un negro sigue pasando a blanco.
- **Logos:** cambia el criterio para invertir. Solo se invierte un logo que no se leería sobre el fondo oscuro, o sea con menos de 3:1 de contraste. Un rojo vivo queda como está.
- **Logos:** en Editar banda aparece "Invertir colores del logo", para corregir a mano lo que la detección resuelva mal. Así se arreglan también los logos que ya están guardados.
- **Keep-alive:** el workflow corre cada 6 horas en vez de cada 3 días.
- **Keep-alive:** en vez de un `select 1`, llama a una función que escribe en la base: actualiza una fila de una tabla `actividad`. `anon` puede ejecutar esa función, pero no puede leer ni escribir la tabla.
- El commit de "latido" del repo, para la regla de 60 días de GitHub, queda como está.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`: en "Bandas en cuadrícula o lista", el logo invertido conserva su tono, y un logo de color vivo no se invierte.
- `imagenes`: en "Logo de banda", la edición permite elegir si el logo se muestra invertido.
- `operacion`: en "Keep-alive de Supabase", el workflow corre varias veces por día y escribe en la base.

## Impact

- **Migración nueva:** tabla `public.actividad` (una fila) y función `public.registrar_actividad()`, `security definer`, con `execute` solo para `anon` y `authenticated`. `ping()` queda sin uso, pero no se borra todavía.
- **`.github/workflows/keepalive.yml`:** cambian el cron y la función que llama.
- **`src/lib/logo.js`:** criterio nuevo en `debeInvertirse`. Con tests.
- **`src/index.css`:** clase para el filtro que invierte y conserva el tono. **`Portadas.jsx` y `EditarBanda.jsx`** la usan en lugar de `invert`.
- **`EditarBanda.jsx` y `catalogoContexto.jsx`:** el interruptor "Invertir colores del logo", que guarda `logo_invertir`.
- **README:** la sección Keep-alive.
