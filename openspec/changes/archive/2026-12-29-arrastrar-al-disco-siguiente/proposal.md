## Why

**#33.** En el detalle se puede pasar al disco anterior o al siguiente deslizando fuera de la imagen, pero la pantalla no se mueve hasta soltar el dedo: el disco cambia de golpe y nada muestra que había otro al lado. Tampoco hay forma de hacerlo con el teclado.

En #12 se pidió que no fuera explícito, sin chevrones ni nada parecido. Eso se mantiene.

## What Changes

- Al arrastrar de costado, **el disco sigue al dedo y el de al lado entra desde el borde**, con su tapa y su título.
- Al soltar, según cuánto se arrastró, **termina de pasar o vuelve a su lugar**.
- En el primero y el último, el disco **cede apenas y vuelve**: se nota que no hay más.
- **Las flechas ← y → del teclado** también pasan de disco.
- **Nada nuevo a la vista:** ni flechas, ni puntos, ni contador.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `consulta`: «Cambiar de disco deslizando» suma el arrastre que sigue al dedo y las flechas del teclado.

## Impact

- **`src/lib/deslizar.js`:** avisa el movimiento mientras se arrastra, con sus pruebas. El visor y el estante siguen igual.
- **`src/pantallas/Disco.jsx`:** el arrastre, el disco de al lado y el teclado.
- **Sin migración ni dependencias nuevas.**
