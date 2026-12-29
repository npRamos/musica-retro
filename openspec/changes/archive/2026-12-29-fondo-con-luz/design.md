## Context

`body::before` dibuja una luz radial con `--brillo` (18 % en el tema oscuro, 9 % en el claro). Termina cerca del 27 % del alto, y el encabezado del inicio (`bg-fondo/92`) ocupa casi todo ese lugar.

## Goals / Non-Goals

**Goals:** que el fondo tenga profundidad, sin perder legibilidad ni el estilo rock/metal.

**Non-Goals:** cambiar tarjetas, tapas o la paleta de acentos; animar el fondo; el visor de imágenes, la batea y las demás capas a pantalla completa, que siguen lisas.

## Decisions

- **Luces radiales de un solo color.** La spec prohíbe los degradés lineales violeta→azul y violeta→rosa. Se descartó un degradé de arriba a abajo en toda la pantalla: tiñe parejo y vuelve a verse plano.
- **`--brillo`: 36 % en el oscuro y 22 % en el claro.** La luz de abajo usa el 80 % de ese valor.
- **Dos colores ajustados**, porque con los de hoy el contraste no alcanza:

  | Color | Hoy | Nuevo | Contraste en el punto más fuerte |
  |---|---|---|---|
  | `--control`, oscuro | `#716b7a` | `#7f7989` | 3,57:1 (pide 3:1) |
  | `--texto-suave`, claro | `#5a5450` | `#4c4743` | 5,08:1 (pide 4,5:1) |

  El más justo de todos es el texto de acento rojo en el tema claro: 4,51:1.
- **El encabezado repite la luz sobre un fondo opaco.** Las luces se miden con la pantalla (`vw`, `vh`) y el encabezado está fijo arriba, así que coinciden con las del fondo. Se evita `background-attachment: fixed`, que falla en iOS.

## Risks / Trade-offs

- **[Donde se cruzan las dos luces se suman]** → ahí las dos ya son débiles; se mide en capturas que no superen el punto más fuerte.
- **[Bandas de color en pantallas con poca profundidad]** → el grano que ya tiene el fondo las disimula. Se mira en el celular.
- **[La barra del navegador cambia el alto y movería la luz]** → usar una unidad estable (`lvh`).
