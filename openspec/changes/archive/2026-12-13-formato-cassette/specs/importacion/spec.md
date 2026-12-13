## MODIFIED Requirements

### Requirement: Formato tolerante
El sistema MUST aceptar, sin distinguir mayúsculas, `vinilo`, `vinil`, `lp` o `v` como vinilo, `cd` o `c` como CD, y `cassette`, `casete`, `k7` o `cas` como cassette. Las tildes MUST ignorarse.

#### Scenario: Abreviaturas
- **WHEN** una línea dice `Sumo; After Chabón; LP`
- **THEN** el sistema la interpreta como vinilo

#### Scenario: Cassette abreviado
- **WHEN** una línea dice `Sumo; Llegando los monos; K7`
- **THEN** el sistema la interpreta como cassette
