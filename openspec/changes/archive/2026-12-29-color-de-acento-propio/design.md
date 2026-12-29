## Context

El acento son dos variables: `--acento` (rellenos y luz) y `--acento-texto` (textos y líneas), con valores a mano para cada tema. Se guarda como `violeta` o `rojo` en el dispositivo y en los datos de la cuenta.

## Goals / Non-Goals

**Goals:** fondo casi negro con un tono del acento; cualquier color propio, siempre legible.

**Non-Goals:** cambiar el color del fondo o de los textos, guardar varios colores propios, cambiar el rojo de las acciones de borrar.

## Decisions

- **`--brillo`: 16 % en el oscuro y 12 % en el claro.** Elegido con capturas de 36, 24, 16 y 10 %: con 24 % todavía se ve violeta y con 10 % casi no se nota.
- **Selector del sistema (`<input type="color">`).** Funciona sin conexión y con teclado, y no suma una librería. Cada celular lo muestra a su manera.
- **El color propio se guarda como `#rrggbb` en la misma preferencia `acento`.** Un valor que no sea un color ni uno de los dos nombres cae en violeta.
- **Los tonos se calculan, no se eligen,** cambiando la luminosidad y no mezclando con blanco o negro, que deja el color grisáceo. Del color salen, para cada tema:
  - el de los textos y las líneas, aclarado u oscurecido hasta 4,5:1 sobre la luz;
  - el de los rellenos, hasta 3:1 con el fondo, para que se note qué está elegido;
  - el texto sobre el relleno, claro u oscuro, con `colorDeTexto`, que ya existe;
  - la intensidad de la luz, más baja si el color es muy claro y dejaría de leerse lo demás.
- **Los tonos calculados se guardan junto con la preferencia.** El script de `index.html` los aplica antes de pintar, sin repetir las cuentas.

## Risks / Trade-offs

- **[El tono que se ve puede no ser idéntico al elegido]** → solo se corre cuando no se leería, por ejemplo un azul muy oscuro en el tema oscuro. La muestra de Ajustes usa el color elegido.
- **[Mover el selector dispara muchos cambios]** → se aplica al instante, pero se guarda en la cuenta recién al terminar.
- **[Un dispositivo con la versión anterior recibe un color que no conoce]** → sigue en violeta hasta actualizarse.
