## Why

**#28 · Formularios, ingreso y primera carga.** Una revisión de uso encontró cuatro momentos en que la app parece fallar o dice algo que no es cierto:

- **"Guardar" parece no hacer nada** si falta un dato: los errores quedan arriba, fuera de la pantalla.
- **Volver atrás borra lo cargado** sin avisar, fotos incluidas.
- **Sin conexión, el ingreso dice "Mail o contraseña incorrectos"**, aunque estén bien.
- **La primera carga dice "Todavía no hay vinilos"** hasta que llegan los datos. Sin conexión lo sigue diciendo, aunque la spec ya pide avisar que hace falta conexión.

## What Changes

- Al guardar un disco o un deseado con errores, la pantalla **va al primer campo con error** y le da el foco.
- Al salir de un formulario con cambios, la app **pregunta antes de descartarlos**. Sin cambios, sale directo, como hoy.
- El ingreso **distingue** la falta de conexión, los datos incorrectos y las demás fallas, en todos sus pasos.
- La primera carga muestra **un esqueleto**. Si no se puede completar, dice por qué y ofrece **"Reintentar"**.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `catalogo`: errores a la vista y pregunta antes de descartar cambios en los formularios.
- `acceso`: mensajes de falla del ingreso.
- `consulta`: primera carga del catálogo, y atrás desde un formulario con cambios.

## Impact

- **`src/lib/router.js`:** aviso antes de salir de una pantalla, también con el atrás del celular.
- **`src/lib/`:** funciones nuevas para los cambios sin guardar, los mensajes del ingreso y el estado de la carga, con tests.
- **`src/componentes/ui.jsx` y `Formulario.jsx`:** los campos con error quedan marcados también para lectores de pantalla.
- **`FormDisco.jsx`, `FormDeseado.jsx`, `EditarBanda.jsx`, `Login.jsx`, `Inicio.jsx` y `App.jsx`:** usan lo anterior.
- **Sin migración ni dependencias nuevas.**
