Issues de la rama: #28 · base: `main`
Revisado hasta: `a16b6b8b63827a995402aaeb852c0bd67e4e1ccf`

## 1. Errores a la vista

- [x] 1.1 `ui.jsx` y `Formulario.jsx`: `aria-invalid` y mensaje asociado en `Campo`, `CampoBanda`, `CampoDisco` y `Segmentado`.
- [x] 1.2 Función que lleva al primer campo con error: abre el `<details>`, lo centra y le da el foco.
- [x] 1.3 Usarla en `FormDisco.jsx` y `FormDeseado.jsx`, en cada intento de guardar.

## 2. Cambios sin guardar

- [x] 2.1 `hayCambios(inicial, actual)`, con tests: sin tocar nada, datos precargados, lo completado por MusicBrainz, imágenes elegidas a mano, y un cambio deshecho.
- [x] 2.2 `router.js`: guardia de salida en `navegar`, `subir`, `volver` y el atrás del celular, con tests del cálculo de pasos.
- [x] 2.3 Pregunta "¿Salir sin guardar?" y `beforeunload`, en un hook que usen los formularios.
- [x] 2.4 Usarlo en `FormDisco.jsx`, `FormDeseado.jsx` y `EditarBanda.jsx`, soltando la guardia al guardar, al sumar copia y al unir bandas.

## 3. Ingreso

- [x] 3.1 `mensajeIngreso(error, paso)`, con tests: sin conexión, credenciales, límite, código vencido, mail sin cuenta y error del servidor.
- [x] 3.2 Usarla en los cuatro pasos de `Login.jsx`.

## 4. Primera carga

- [x] 4.1 `estadoDeCarga(...)`, con tests de los tres estados y del reintento.
- [x] 4.2 `Inicio.jsx`: esqueleto en cuadrícula, lista y estante, sin animación si se pidió reducir el movimiento. Pestañas sin cantidades y sin saltos al llegar los datos.
- [x] 4.3 `Inicio.jsx`: aviso de falla con "Reintentar".
- [x] 4.4 `App.jsx` y `Ajustes.jsx`: las demás pantallas no muestran vacíos ni "No encontramos…" antes de la primera carga.

## 5. Cierre

- [x] 5.1 `npm test` y `npm run build` sin errores.
- [x] 5.2 Probar en un navegador de 360 y 390 px: guardar vacío, salir con y sin cambios, ingreso sin red, primera carga lenta y sin conexión.
- [ ] 5.3 Probar en el celular el atrás con cambios sin guardar: Chrome y Firefox para Android, y Safari en iPhone.
