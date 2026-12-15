## 1. Límites de error (con el bug del estante todavía presente)

- [x] 1.1 `src/componentes/LimiteDeError.jsx`: componente de clase `LimiteDeError` (`getDerivedStateFromError` + `componentDidCatch` que registra en consola), con `alFallar` y reinicio cuando cambia `clave`.
- [x] 1.2 `almacen.js`: `borrarTodo()` saca toda clave con el prefijo `musica-retro:` y la caché de imágenes. `preferencias.js`: `restablecerLista()` vuelve a los valores por defecto `vista`, `agrupar`, `orden`, `ordenBanda`, `formato` y `generosFiltro`.
- [x] 1.3 Aviso de la raíz (`FallaDeLaApp`): "Volver al inicio" y "Borrar los datos guardados en este dispositivo" con confirmación en dos pasos y advertencia sin conexión. Ambos van a `#/` y recargan. `main.jsx` envuelve `<App>` en el límite con este aviso.
- [x] 1.4 `Estante.jsx`: el default export envuelve el estante actual en el límite, con `clave` como reinicio. Aviso: "No se pudo mostrar el estante" + `Boton` "Ver como cuadrícula" que hace `cambiarPreferencia('vista', 'grilla')`. Sin tocar `Inicio.jsx` ni `Banda.jsx`.
- [x] 1.5 `npm test` y `npm run build` sin errores. Commit y push para probar el bug con los límites puestos (deploy de GitHub Pages).
- [ ] 1.6 Probar con el bug presente: elegir el estante en la pantalla principal y en la ficha de una banda con un solo CD → aviso del estante con la barra visible, no la pantalla negra. Recargar → la app abre con el aviso. "Ver como cuadrícula" → cuadrícula, y al recargar sigue en cuadrícula. Para probar el aviso de la raíz, por ejemplo en `npm run dev`, forzar a mano un error de render fuera del estante sin dejarlo en el código: "Volver al inicio" conserva el tema y el acento; "Borrar los datos" pide confirmación, conserva la sesión y vuelve a bajar el catálogo.

## 2. Corregir el lomo

- [x] 2.1 Reemplazar `ANCHO` y `ALTO` por la tabla `LOMO` (`ancho`, `alto`, `letra` con clases de Tailwind completas) y `LOMO_POR_DEFECTO = LOMO.cd`. Vinilo 24 / 1 / `0.7rem`, CD 34 / 0.75 / `0.8rem`, cassette 34 / 0.55 / `0.75rem`.
- [x] 2.2 `Lomo`: `const medidas = LOMO[disco.formato] ?? LOMO_POR_DEFECTO`. Ancho, alto (si está mezclado) y letra salen de `medidas`. No queda ningún uso de `cd` ni de `ANCHO`/`ALTO`.

## 3. Cierre

- [x] 3.1 `npm test` y `npm run build` sin errores.
- [ ] 3.2 Probar en el navegador: el estante se ve en la pantalla principal (por banda, por género, todos) y en la ficha de una banda con un solo CD. Con vinilos, CDs y un cassette mezclados, las alturas y las letras son las esperadas. Hojear y sacar un disco siguen andando.
- [ ] 3.3 Comprobar el respaldo: forzar a mano, sin dejarlo en el código, un formato desconocido en un disco → lomo con las medidas del CD y el resto del estante normal.
