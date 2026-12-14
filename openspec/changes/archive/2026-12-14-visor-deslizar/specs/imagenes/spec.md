## MODIFIED Requirements

### Requirement: Contratapa del disco
Además de la tapa, el sistema SHALL permitir asignar una contratapa a cada disco (para ver la lista de temas), con las mismas opciones de cámara o galería. La contratapa MUST NOT recortarse: conserva su proporción y se guarda con hasta 1200 píxeles en el lado mayor, para que los temas se puedan leer. Al tocar la tapa o la contratapa en el detalle, el sistema SHALL mostrarla entera en una capa sobre el detalle oscurecido. Tocar la imagen MUST alternar entre verla entera y ampliada al doble, con desplazamiento dentro de la capa.

Si el disco tiene tapa y contratapa, la capa SHALL indicar cuál de las dos se está viendo y, con la imagen entera, deslizar hacia un costado MUST pasar a la otra. Con la imagen ampliada, deslizar MUST desplazar la imagen y MUST NOT cambiar a la otra. En los extremos, deslizar hacia afuera MUST NOT hacer nada. Al cerrar la capa, el detalle SHALL quedar mostrando la imagen que se estaba viendo.

#### Scenario: Cargar contratapa de un CD
- **WHEN** la usuaria saca una foto de la contratapa rectangular de un CD
- **THEN** el sistema la guarda completa, sin cortar los bordes, y la muestra en el detalle del disco

#### Scenario: Leer los temas
- **WHEN** la usuaria toca la contratapa en el detalle
- **THEN** se abre en una capa sobre el detalle, entera y centrada, con un botón para cerrarla

#### Scenario: Ampliar la contratapa
- **WHEN** la usuaria toca la contratapa abierta en la capa
- **THEN** la imagen se amplía al doble y se puede desplazar para leer los temas; otro toque la vuelve a mostrar entera

#### Scenario: Cerrar la imagen con la ✕
- **WHEN** la usuaria toca la ✕ con la tapa abierta en la capa
- **THEN** la capa se cierra y sigue en el detalle del disco, en el mismo lugar

#### Scenario: De la tapa a la contratapa en la capa
- **WHEN** la usuaria abrió la tapa en la capa y desliza hacia la izquierda
- **THEN** la capa muestra la contratapa entera, con el indicador en "Contratapa"

#### Scenario: Ampliada no cambia de imagen
- **WHEN** la usuaria tiene la contratapa ampliada al doble y desliza hacia un costado
- **THEN** la imagen se desplaza y sigue mostrando la contratapa

#### Scenario: Disco sin contratapa
- **WHEN** el disco solo tiene tapa y la usuaria desliza en la capa
- **THEN** sigue viendo la tapa, sin indicador de posición

#### Scenario: Cerrar en la contratapa
- **WHEN** la usuaria abrió la tapa, pasó a la contratapa en la capa y la cierra
- **THEN** el detalle muestra la contratapa en el carrusel
