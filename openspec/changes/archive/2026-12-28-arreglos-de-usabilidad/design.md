## Context

- `FormDisco` valida todo junto y muestra cada error bajo su campo, pero "Guardar" está al final. En 390 × 844 no se ve ningún error.
- El router es propio (`lib/router.js`). `navegar`, `subir` y `volver` cambian el historial, y el atrás del celular llega como `popstate`, cuando la URL ya cambió. Cada entrada guarda en `pila` las rutas que tiene detrás.
- `Login` trata casi cualquier error de Supabase como datos incorrectos.
- `Inicio` no distingue "no hay discos" de "todavía no llegaron". `actualizadoEn` es `null` solo si nunca se sincronizó en el dispositivo.

## Goals / Non-Goals

**Goals:**
- Que la app no parezca trabada ni afirme algo falso.
- No perder lo escrito por un toque accidental.

**Non-Goals:**
- Guardar borradores para seguir después.
- Mover la lista de deseados fuera de Ajustes, mejorar el buscador o elegir sugerencias con el teclado: van en otros cambios.
- Llevar el foco al campo en "Editar banda": su error ya aparece junto a "Guardar".

## Decisions

### El primer error se busca en la pantalla

Los campos con error llevan `aria-invalid` y su mensaje asociado. Después de validar, se toma el primero marcado dentro del formulario, se abre el `<details>` que lo contenga, se lo centra y se le da el foco. En "Formato", el foco va a su primer botón.

Alternativa descartada: una lista con el orden de los campos, que habría que mantener a mano.

El foco se pide en cada intento de guardar, no cuando cambian los errores: tocar "Guardar" dos veces con el mismo error tiene que llevar al campo las dos veces.

### La salida se controla en el router

El formulario registra una guardia mientras tiene cambios. `navegar`, `subir` y `volver` la consultan, así quedan cubiertos la flecha, "Completar desde MusicBrainz", "Ir al existente" y los discos de "Editar banda".

Con el atrás del celular la URL ya cambió, así que el router:

1. No cambia de pantalla.
2. Vuelve a la entrada del formulario con `history.go(n)`. `n` es la diferencia entre los largos de las dos `pila`, así también sirve si se retrocedieron varias.
3. Muestra la pregunta. Al confirmar, repite la salida sin guardia.

`popstate` y `hashchange` se disparan los dos al moverse por el historial, y ninguno debe actualizar la ruta mientras se restaura.

Alternativa descartada: agregar una entrada de más al historial al abrir el formulario. La spec de capas lo prohíbe, y dejaría un atrás que no hace nada.

Al guardar bien, el formulario suelta la guardia antes de navegar.

### La pregunta no deja a nadie atrapado

Usa `Dialogo`, con "Seguir editando" y "Salir sin guardar". En los navegadores donde atrás no cierra las capas, otro atrás con la pregunta abierta sale, como pide la spec de capas. Si se sale desde otro diálogo ("Ir al existente"), la pregunta lo reemplaza: nunca hay dos capas juntas.

Al recargar o cerrar la pestaña se usa `beforeunload`, con el texto propio del navegador.

### Qué cuenta como cambio

`hayCambios(inicial, actual)` compara lo que la persona puede tocar con lo que había al abrir. No cuentan los datos precargados (banda, formato o un deseado) ni lo que MusicBrainz completa solo: abrir "Cargar" y volver no pregunta. De las imágenes cuentan solo las elegidas o quitadas a mano.

### Los mensajes del ingreso, en una función

`mensajeIngreso(error, paso)` separa tres casos: sin conexión (con `esErrorDeRed`, que ya existe), límite de intentos o de mails, y rechazo de los datos. "Mail o contraseña incorrectos" queda solo para el código `invalid_credentials`. Lo demás dice que no se pudo entrar y que se pruebe de nuevo.

### Estado de la carga

`estadoDeCarga({ actualizadoEn, sincronizando, online, error })` devuelve:

- `listo`: hay una copia, aunque sea vieja. Todo sigue como hoy.
- `fallo`: nunca se sincronizó, no se está intentando, y no hay conexión o hubo un error.
- `cargando`: el resto.

El inicio muestra el esqueleto con la forma de la vista elegida y las pestañas sin cantidades, con su lugar reservado. Las demás pantallas que dependen del catálogo muestran su encabezado y una línea de carga, para no decir "No encontramos ese disco" antes de tiempo. Ajustes sigue disponible, sin cantidades hasta tenerlas.

## Risks / Trade-offs

- [El control del atrás depende de cómo cada navegador maneja el historial] → se prueba en Chrome para Android, Firefox para Android y Safari en iPhone antes de cerrar.
- [El gesto de volver de iPhone puede mostrar por un instante la pantalla anterior] → se acepta: lo escrito no se pierde.
- [`beforeunload` no siempre se dispara en el celular] → ahí la protección cubre la navegación dentro de la app, no cerrarla desde el sistema.
- [Una pregunta que aparece de más cansa] → solo aparece con cambios reales, y esa regla tiene tests.
