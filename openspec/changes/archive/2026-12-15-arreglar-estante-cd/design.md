## Context

`Lomo` (en `src/componentes/Estante.jsx`) elige el tamaño de letra con `cd ? 'text-[0.8rem]' : 'text-[0.7rem]'`. El commit 2a13d6b ("Formatos: registro único…") borró `const cd = disco.formato === 'cd'` al pasar el alto a la tabla `ALTO`, pero quedó ese uso. Cada lomo lanza `ReferenceError: cd is not defined`, cualquiera sea su formato.

La app no tiene ningún límite de error: React 19 desmonta todo el root ante un error de render no atrapado. La vista se guarda en `localStorage` (`musica-retro:preferencias`, `vista: 'estante'`) y es un valor válido para `preferencias.js`, así que al recargar se vuelve a dibujar el estante y falla otra vez.

El estante se usa en tres lugares: `Inicio.jsx` (búsqueda y lista normal) y `Banda.jsx`. Ni `vite build` ni los tests atrapan el error: los tests son todos de `src/lib/` y no hay linter.

## Goals / Non-Goals

**Goals:**
- Que una falla al dibujar cualquier pantalla no deje la app en blanco: siempre hay un aviso con salida.
- Que una falla al dibujar el estante no tumbe la app y deje siempre una salida a la cuadrícula.
- Corregir el lomo y dejar las medidas por formato en un solo lugar, con un respaldo para formatos desconocidos.
- Reproducir la falla con el límite puesto antes de corregirla, para comprobar que el límite funciona.

**Non-Goals:**
- Límites de error propios en otras pantallas (las cubre el de la raíz).
- Un botón para borrar los datos en Ajustes: solo está en el aviso de error.
- Errores antes de que React dibuje (al importar módulos): ningún límite de error los atrapa, y `leer()` ya tiene `try/catch`.
- Sumar ESLint (`no-undef`) al CI. Quedó para más adelante.
- Tests de componentes.

## Decisions

**0. Dos límites: uno en la raíz y otro en el estante.** El de la raíz (en `main.jsx`, envolviendo `<App>`) es la red final para cualquier pantalla. El del estante da una salida más fina: atrapa el error y la pantalla, con la barra y el cambio de vista, sigue entera.

**0b. Salidas del aviso de la raíz.** Recargar sola la página no alcanza, porque las preferencias en `localStorage` y la ruta en el hash (`#/disco/…`) sobreviven a la recarga y pueden volver a provocar el error. Hay dos salidas, de menor a mayor:
- "Volver al inicio": `restablecerLista()` en `preferencias.js` vuelve a los valores por defecto `vista`, `agrupar`, `orden`, `ordenBanda`, `formato` y `generosFiltro`, y conserva `tema`, `acento`, `sorteoSonido` e `indice`. Después deja el hash en `#/` (`history.replaceState`) y recarga.
- "Borrar los datos guardados en este dispositivo": `borrarTodo()` en `almacen.js` saca toda clave con el prefijo `musica-retro:` y borra la caché de imágenes. La sesión de Supabase (`sb-…-auth-token`) no tiene el prefijo, así que sobrevive sin una lista de excepciones, y una clave nueva guardada con `guardar()` también se borra. Después va a `#/` y recarga. El acento vuelve solo, porque viaja con la cuenta.
La confirmación del borrado va dentro del mismo aviso (dos pasos: el botón muestra la advertencia con "Sí, borrar" y "Cancelar"). No usa `Dialogo`/`Capa` ni contextos: el aviso de la raíz tiene que andar aunque lo que falló sea parte de la app. Solo usa `Boton` (un `<button>` con clases) y los tokens del tema, que `preferencias.js` ya aplicó al documento. Sin conexión (`navigator.onLine === false`), la advertencia avisa que el catálogo no se va a ver hasta que vuelva la señal.

**1. El límite del estante vive dentro de `Estante.jsx`.** El default export pasa a ser un envoltorio que pone el límite alrededor del estante actual. Así las tres llamadas de `Inicio.jsx` y `Banda.jsx` no cambian y ninguna puede quedar sin protección.
_Alternativa:_ envolver en cada pantalla. Son tres lugares que repiten lo mismo, y es fácil olvidarse de uno.

**2. Componente de clase mínimo para el límite.** React solo atrapa errores de render con `getDerivedStateFromError` en un componente de clase. Se escribe uno chico y genérico, sin dependencias (no se suma `react-error-boundary`): `LimiteDeError` en `componentes/LimiteDeError.jsx`, con `alFallar` (lo que se muestra en su lugar) y `clave` (reinicio). Lo usan la raíz y el estante.

**3. El aviso cambia la preferencia y no solo oculta el estante.** El botón "Ver como cuadrícula" llama a `cambiarPreferencia('vista', 'grilla')`. Al cambiar la vista, el estante (y su límite) se desmonta, y la elección queda guardada. El aviso usa los componentes existentes (`Vacio`/`Banner` + `Boton`). El error se registra en consola (`componentDidCatch`) para poder diagnosticarlo.
_Alternativa:_ reintentar el estante. Mientras el código siga roto fallaría de nuevo, así que no sirve como salida.

**4. Reinicio del límite por `clave`.** El límite se reinicia cuando cambia la `clave` del estante (otra pestaña, orden o banda), así un estante que falla con ciertos discos no deja oculto otro que sí anda.

**5. Una sola tabla de medidas `LOMO`.** Reemplaza `ANCHO` y `ALTO`:
```js
const LOMO = {
  vinilo:   { ancho: 24, alto: 1,    letra: 'text-[0.7rem]' },
  cd:       { ancho: 34, alto: 0.75, letra: 'text-[0.8rem]' },
  cassette: { ancho: 34, alto: 0.55, letra: 'text-[0.75rem]' },
}
const LOMO_POR_DEFECTO = LOMO.cd
```
`Lomo` toma `const medidas = LOMO[disco.formato] ?? LOMO_POR_DEFECTO` y usa `medidas.ancho`, `medidas.alto` (si está mezclado) y `medidas.letra`. Las clases van completas como texto (`'text-[0.8rem]'`) para que Tailwind las encuentre al compilar: no se arman con interpolación.
_Alternativa:_ una tabla más (`LETRA`) junto a `ANCHO` y `ALTO`. Con tres tablas, cada una con su propio respaldo, un formato desconocido podría quedar con medidas de formatos distintos.
El respaldo usa las medidas del CD porque coinciden con el respaldo actual del ancho (`ANCHO.cd`). El alto por defecto pasa de 1 a 0.75. Para un formato desconocido es indistinto, y queda coherente con el ancho.

## Risks / Trade-offs

- [El límite atrapa solo errores de render, no los de manejadores de eventos ni efectos asíncronos (por ejemplo, del hojear)] → Es lo que causa la pantalla negra: un error en un manejador no desmonta React. Alcanza para este caso.
- [Un límite oculta errores futuros detrás de un aviso amable] → El error queda en consola. El aviso dice que el estante falló, no lo disimula.
- [StrictMode en desarrollo dibuja dos veces y React registra el error además del `componentDidCatch`] → Es solo ruido en consola, no cambia el comportamiento.
- [`0.75rem` para el cassette es una estimación] → Se ajusta mirándolo en pantalla. Es un solo valor en la tabla.

## Migration Plan

Sin migración de datos. A quien ya tenga `vista: 'estante'` guardada, la app le abre directamente con el estante corregido. Si hace falta volver atrás, alcanza con revertir los commits.
