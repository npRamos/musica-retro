## ADDED Requirements

### Requirement: Falla de una pantalla
Si una pantalla falla al dibujarse y nada más cerca atrapa la falla, el sistema MUST mostrar, en lugar de la app, un aviso de que algo falló, con dos salidas:
- **Volver al inicio:** restablece cómo se ve la lista (vista, agrupación, orden de la lista y de la banda, pestaña y filtro de géneros), va a la pantalla principal y recarga la app. El tema y el acento MUST conservarse.
- **Borrar los datos guardados en este dispositivo:** borra las preferencias, la copia del catálogo y las imágenes guardadas, va a la pantalla principal y recarga la app. La sesión MUST seguir iniciada. Antes de borrar, MUST pedir confirmación, y si no hay conexión MUST avisar que el catálogo no se va a ver hasta que vuelva la señal.

La falla MUST NOT dejar la app en blanco ni obligar a borrar los datos del sitio desde el navegador.

#### Scenario: Una pantalla falla
- **WHEN** una pantalla falla al dibujarse
- **THEN** la usuaria ve el aviso con "Volver al inicio" y "Borrar los datos guardados en este dispositivo", no una pantalla en blanco

#### Scenario: Volver al inicio
- **WHEN** la usuaria toca "Volver al inicio" en el aviso
- **THEN** la app se recarga en la pantalla principal, con la vista de cuadrícula y el orden por defecto, con su tema y su acento

#### Scenario: Borrar los datos guardados
- **WHEN** la usuaria toca "Borrar los datos guardados en este dispositivo" y confirma
- **THEN** la app se recarga en la pantalla principal con las preferencias por defecto, vuelve a bajar el catálogo y la sesión sigue iniciada

#### Scenario: Borrar sin conexión
- **WHEN** la usuaria toca "Borrar los datos guardados en este dispositivo" sin conexión
- **THEN** la confirmación avisa que el catálogo no se va a ver hasta que vuelva la señal

#### Scenario: Cancelar el borrado
- **WHEN** la usuaria toca "Borrar los datos guardados en este dispositivo" y después cancela
- **THEN** no se borra nada y el aviso sigue con sus dos salidas
