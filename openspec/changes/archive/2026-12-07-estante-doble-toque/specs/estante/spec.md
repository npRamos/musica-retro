## MODIFIED Requirements

### Requirement: Hojear al desplazar
Quieto, el estante SHALL mostrar los lomos rectos. Al arrastrarlo (con el dedo, el mouse o la rueda), SHALL abrirse: los discos se separan lo suficiente para que entre una tapa entre vecinos, se inclinan y muestran su tapa, y el estante se curva. Mientras se pasa, ninguna tapa MUST quedar de frente: todas van inclinadas hacia el mismo lado. Con el dedo apretado y quieto un momento, la tapa del medio SHALL ponerse de frente, con las de los costados mirando hacia ella. Al soltar, MUST seguir de frente mientras el estante se cierra; solo volver a moverlo la inclina otra vez. Abrirse y cerrarse MUST ser animaciones lentas, con aceleración y frenado (ease in-out). Abierto, las tapas MUST seguir al dedo, sin moverse más rápido que él. Al soltar, el estante SHALL seguir de largo y frenar, y después cerrarse sin que se mueva lo que está en el medio. Tocar un lomo sin arrastrar MUST sacar ese disco sin mover nada; arrastrar MUST NOT sacar un disco; tocar una vez mientras el estante se mueve o está abierto MUST solo frenarlo (el doble toque sobre una tapa casi de frente saca el disco: ver "Sacar un disco del estante"). La guía MUST resaltar siempre el tramo de lo que se ve en el medio, también mientras se hojea. Con movimiento reducido, MUST NOT hojearse.

#### Scenario: Arrastrar
- **WHEN** la usuaria arrastra el estante con el dedo
- **THEN** el estante se abre de a poco, los discos se separan y muestran las tapas inclinadas hacia el centro, el estante se curva, y las tapas siguen al dedo

#### Scenario: Detenerse con el dedo apretado
- **WHEN** la usuaria, arrastrando, deja el dedo apretado y quieto un momento
- **THEN** la tapa del medio gira de a poco hasta quedar de frente, sigue de frente al soltar mientras el estante se cierra, y al volver a mover se inclina otra vez

#### Scenario: Soltar
- **WHEN** la usuaria suelta el estante
- **THEN** sigue de largo, frena y se cierra despacio, y el disco que estaba en el medio queda en el medio

#### Scenario: Tocar sin arrastrar
- **WHEN** la usuaria toca un lomo y levanta el dedo sin moverlo
- **THEN** se saca ese disco y el estante no se mueve

#### Scenario: Tocar mientras se mueve
- **WHEN** el estante sigue de largo o está abierto y la usuaria lo toca
- **THEN** el estante frena y no se saca ningún disco

#### Scenario: La guía mientras se hojea
- **WHEN** la usuaria hojea el estante
- **THEN** la marca resaltada de la guía es la del disco que se ve en el medio de la pantalla

#### Scenario: Pocos discos
- **WHEN** la ficha de una banda con 3 discos se ve como estante y la usuaria arrastra el dedo sobre los lomos
- **THEN** los discos se abren igual y al soltar vuelven a quedar centrados, sin sacar ningún disco

#### Scenario: Disco sin tapa
- **WHEN** un disco sin tapa se abre al hojear
- **THEN** su cara muestra el tono de su lomo

#### Scenario: Movimiento reducido al hojear
- **WHEN** el sistema operativo pide reducir el movimiento y la usuaria arrastra el estante
- **THEN** los lomos se desplazan rectos, sin seguir de largo

### Requirement: Sacar un disco del estante
Tocar un lomo, o tocar dos veces seguidas una tapa casi de frente con el estante abierto, SHALL sacar ese disco del estante y mostrar, en una capa sobre el estante, su tapa grande, la banda, el título, el año, el formato, las copias y "Ver disco". Tocar la tapa o "Ver disco" MUST abrir el detalle del disco. Al volver del detalle, el estante MUST estar en la misma posición. Con la capa abierta, deslizar hacia un costado SHALL pasar al disco anterior o siguiente del estante. La capa MUST comportarse como las demás capas (atrás, Escape, tocar fuera y la ✕ la cierran, y no suma historial). Con movimiento reducido, MUST NOT haber animación del lomo.

#### Scenario: Sacar un disco
- **WHEN** la usuaria toca el lomo de "Rust in Peace"
- **THEN** el lomo sale del estante y aparece la tapa de "Rust in Peace" con "Megadeth", "1990", el formato y "Ver disco"

#### Scenario: Doble toque sobre una tapa de frente
- **WHEN** la usuaria hojea, se detiene con "Rust in Peace" de frente y toca dos veces seguidas su tapa
- **THEN** aparece la capa de "Rust in Peace" con "Ver disco"

#### Scenario: Doble toque sobre una tapa inclinada
- **WHEN** con el estante abierto, la usuaria toca dos veces seguidas una tapa que no está casi de frente
- **THEN** no se saca ningún disco

#### Scenario: Ir al detalle y volver
- **WHEN** la usuaria saca "Rust in Peace", toca "Ver disco" y usa atrás
- **THEN** vuelve al estante, en la misma posición

#### Scenario: Hojear con la capa abierta
- **WHEN** con "Rust in Peace" afuera, la usuaria desliza hacia la izquierda
- **THEN** la capa muestra el disco del lomo siguiente

#### Scenario: Guardar el disco
- **WHEN** la usuaria usa atrás con un disco afuera
- **THEN** el disco vuelve al estante y la pantalla queda igual

#### Scenario: Movimiento reducido
- **WHEN** el sistema operativo pide reducir el movimiento y la usuaria toca un lomo
- **THEN** la capa aparece sin animar el lomo
