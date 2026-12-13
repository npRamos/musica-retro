import { describe, expect, it } from 'vitest'
import {
  agruparDiscos,
  anioDe,
  contarTemas,
  convertirTemas,
  describirEdicion,
  duracion,
  elegirArtista,
  elegirDisco,
  elegirEdicion,
  elegirGeneros,
  elegirLogo,
  ordenarEdiciones,
  simplificarDatosDeArtista,
  simplificarDisco,
  simplificarEdicion,
  simplificarGenero,
  tituloMedio,
} from './discografia.js'

const rg = (title, fecha, primario = 'Album', secundarios = []) => ({
  id: title,
  title,
  'first-release-date': fecha,
  'primary-type': primario,
  'secondary-types': secundarios,
})

const discos = [
  rg('Doble vida', '1988'),
  rg('Signos', '1986'),
  rg('Ruido blanco', '1987', 'Album', ['Live']),
  rg('Zona de promesas', '1993', 'Album', ['Remix']),
  rg('Languis', '1989', 'EP'),
  rg('Chau Soda', '1997-10-21', 'Album', ['Compilation']),
  rg('Sin fecha', ''),
].map(simplificarDisco)

describe('agruparDiscos', () => {
  it('agrupa en estudio, EP, en vivo y compilados, cada grupo por año', () => {
    const grupos = agruparDiscos(discos)
    expect(grupos.map((g) => g.clave)).toEqual(['estudio', 'ep', 'vivo', 'compilados'])
    expect(grupos[0].discos.map((d) => d.titulo)).toEqual(['Signos', 'Doble vida', 'Sin fecha'])
    expect(grupos[3].discos.map((d) => d.titulo)).toEqual(['Zona de promesas', 'Chau Soda'])
  })
  it('filtra por título sin tildes y omite grupos vacíos', () => {
    const grupos = agruparDiscos(discos, 'SIG')
    expect(grupos).toHaveLength(1)
    expect(grupos[0].discos[0].titulo).toBe('Signos')
  })
})

describe('anioDe', () => {
  it('toma el año de fechas completas o parciales', () => {
    expect(anioDe('1997-10-21')).toBe(1997)
    expect(anioDe('1986')).toBe(1986)
    expect(anioDe('')).toBeNull()
    expect(anioDe(undefined)).toBeNull()
  })
})

const edicion = (id, formatos, { pais = 'AR', fecha = '1986', front = true, back = false } = {}) =>
  simplificarEdicion({
    id,
    date: fecha,
    country: pais,
    media: formatos.map((format) => ({ format })),
    'cover-art-archive': { front, back },
  })

// Las 7 ediciones reales de "Signos" (consultadas el 28/10/2026)
const signos = [
  edicion('vinilo-ar-86', ['12" Vinyl']),
  edicion('digital-07', ['Digital Media'], { fecha: '2007-07-24', back: true }),
  edicion('cd-us-90', ['CD'], { pais: 'US', fecha: '1990' }),
  edicion('cd-ar-91', ['CD'], { fecha: '1991' }),
  edicion('cd-ar-86', ['CD'], { back: true }),
  edicion('cd-ar-07-sin', ['CD'], { fecha: '2007-07-24', front: false }),
  edicion('cd-ar-07', ['CD'], { fecha: '2007', back: true }),
]

describe('elegirEdicion', () => {
  it('CD: el argentino de 1986 con tapa y contratapa', () => {
    expect(elegirEdicion(signos, 'cd')).toEqual({ edicion: signos[4], coincide: true })
  })
  it('vinilo: el vinilo aunque no tenga contratapa', () => {
    expect(elegirEdicion(signos, 'vinilo').edicion.id).toBe('vinilo-ar-86')
  })
  it('sin ediciones en el formato: la mejor del resto y lo avisa', () => {
    const r = elegirEdicion(signos.filter((e) => e.id !== 'vinilo-ar-86'), 'vinilo')
    expect(r.coincide).toBe(false)
    expect(r.edicion.id).toBe('cd-ar-86')
  })
  it('cassette: la edición en cassette (o microcassette), aunque el CD tenga tapa', () => {
    const ediciones = [...signos, edicion('k7-ar-86', ['Cassette'])]
    expect(elegirEdicion(ediciones, 'cassette')).toEqual({ edicion: ediciones.at(-1), coincide: true })
    expect(elegirEdicion([edicion('micro', ['Microcassette'])], 'cassette').coincide).toBe(true)
    expect(elegirEdicion(signos, 'cassette').coincide).toBe(false)
  })
  it('una edición CD + DVD cuenta como CD', () => {
    expect(elegirEdicion([edicion('x', ['CD', 'DVD-Video'])], 'cd').coincide).toBe(true)
  })
  it('sin ediciones', () => {
    expect(elegirEdicion([], 'cd')).toEqual({ edicion: null, coincide: false })
  })
  it('sin formato: la mejor de todas, sin coincidencia', () => {
    expect(elegirEdicion(signos, null)).toEqual({ edicion: signos[4], coincide: false })
  })
  it('es la primera de la lista ordenada', () => {
    for (const formato of ['cd', 'vinilo', null]) {
      const { delFormato, otras } = ordenarEdiciones(signos, formato)
      expect(elegirEdicion(signos, formato).edicion).toBe(delFormato[0] ?? otras[0])
    }
  })
})

describe('ordenarEdiciones', () => {
  const ids = (lista) => lista.map((e) => e.id)
  it('separa las del formato y ordena cada lista: tapa, contratapa, Argentina y la más vieja', () => {
    const { delFormato, otras } = ordenarEdiciones(signos, 'cd')
    expect(ids(delFormato)).toEqual(['cd-ar-86', 'cd-ar-07', 'cd-ar-91', 'cd-us-90', 'cd-ar-07-sin'])
    expect(ids(otras)).toEqual(['digital-07', 'vinilo-ar-86'])
  })
  it('vinilo: el vinilo solo y el resto en otras', () => {
    const { delFormato, otras } = ordenarEdiciones(signos, 'vinilo')
    expect(ids(delFormato)).toEqual(['vinilo-ar-86'])
    expect(otras).toHaveLength(6)
  })
  it('sin ediciones del formato: todas quedan en otras', () => {
    const { delFormato, otras } = ordenarEdiciones(signos.filter((e) => e.id !== 'vinilo-ar-86'), 'vinilo')
    expect(delFormato).toEqual([])
    expect(ids(otras)).toEqual(['cd-ar-86', 'cd-ar-07', 'digital-07', 'cd-ar-91', 'cd-us-90', 'cd-ar-07-sin'])
  })
  it('sin formato no separa', () => {
    const { delFormato, otras } = ordenarEdiciones(signos, null)
    expect(ids(delFormato)).toEqual(['cd-ar-86', 'cd-ar-07', 'digital-07', 'vinilo-ar-86', 'cd-ar-91', 'cd-us-90', 'cd-ar-07-sin'])
    expect(otras).toEqual([])
  })
  it('no modifica la lista recibida', () => {
    const copia = [...signos]
    ordenarEdiciones(signos, 'cd')
    expect(signos).toEqual(copia)
  })
})

describe('describirEdicion', () => {
  it('formato, país y año', () => {
    expect(describirEdicion(signos[4])).toBe('CD · AR · 1986')
    expect(describirEdicion(edicion('x', ['12" Vinyl', '12" Vinyl'], { pais: null, fecha: '1990-05' }))).toBe('2×12" Vinilo · 1990')
  })
})

const release = {
  media: [
    { position: 1, format: 'CD', tracks: [{ number: '1', position: 1, title: 'Sin sobresaltos', length: 264000 }, { number: '2', position: 2, title: 'El rito', length: 368000 }] },
    { position: 2, format: 'CD', tracks: [{ number: '1', position: 1, title: 'Extra', length: null }] },
    { position: 3, format: 'DVD-Video', tracks: [] },
  ],
}

describe('temas', () => {
  it('convierte los medios y omite los vacíos', () => {
    const temas = convertirTemas(release)
    expect(temas).toHaveLength(2)
    expect(temas[0]).toEqual({
      medio: 1,
      formato: 'CD',
      temas: [
        { n: '1', titulo: 'Sin sobresaltos', ms: 264000 },
        { n: '2', titulo: 'El rito', ms: 368000 },
      ],
    })
    expect(contarTemas(temas)).toBe(3)
    expect(contarTemas(null)).toBe(0)
  })
  it('duración m:ss', () => {
    expect(duracion(264000)).toBe('4:24')
    expect(duracion(343960)).toBe('5:44')
    expect(duracion(null)).toBe('')
  })
  it('título de medio solo si hay varios', () => {
    expect(tituloMedio({ medio: 2 }, 2)).toBe('Disco 2')
    expect(tituloMedio({ medio: 1 }, 1)).toBeNull()
  })
})

describe('candidatos', () => {
  const artistas = [
    { id: 'a', nombre: 'Rey Patricio', score: 100 },
    { id: 'b', nombre: 'Patricio Rey y sus Redonditos de Ricota', score: 94 },
  ]
  it('artista con nombre igual normalizado y buen puntaje', () => {
    expect(elegirArtista(artistas, 'patricio rey y sus redonditos de ricota').id).toBe('b')
    expect(elegirArtista(artistas, 'Los Redondos')).toBeNull()
  })
  it('disco por título igual; aproximado solo en búsquedas', () => {
    const lista = [{ titulo: 'Canción animal', score: 100 }, { titulo: '2 en 1', score: 76 }]
    expect(elegirDisco(lista, 'Cancion Animal').titulo).toBe('Canción animal')
    expect(elegirDisco(lista, 'Otro')).toBeNull()
    expect(elegirDisco(lista, 'Otro', { aproximado: true }).titulo).toBe('Canción animal')
    expect(elegirDisco([{ titulo: 'x', score: 60 }], 'Otro', { aproximado: true })).toBeNull()
  })
})

describe('elegirLogo', () => {
  const decl = (valor, rank = 'normal') => ({ rank, mainsnak: { datavalue: { value: valor } } })
  it('prefiere el de rango preferido y descarta los obsoletos', () => {
    expect(elegirLogo([decl('viejo.png', 'deprecated'), decl('a.svg'), decl('b.svg', 'preferred')])).toBe('b.svg')
    expect(elegirLogo([decl('viejo.png', 'deprecated'), decl('a.svg')])).toBe('a.svg')
  })
  it('sin logo', () => {
    expect(elegirLogo(undefined)).toBeNull()
    expect(elegirLogo([decl('x.png', 'deprecated')])).toBeNull()
  })
})

describe('elegirGeneros', () => {
  // genres de artist/<mbid>?inc=genres (30/10/2026), en el orden en que vienen (alfabético)
  const megadeth = [
    { name: 'hard rock', count: 1 },
    { name: 'heavy metal', count: 19 },
    { name: 'metal', count: 9 },
    { name: 'rock', count: 2 },
    { name: 'speed metal', count: 10 },
    { name: 'thrash metal', count: 42 },
  ].map(simplificarGenero)
  const laRenga = [
    { name: 'blues', count: 1 },
    { name: 'blues rock', count: 1 },
    { name: 'hard rock', count: 2 },
  ].map(simplificarGenero)

  it('propone los que tienen al menos el 20% de los votos del primero, hasta 3', () => {
    expect(elegirGeneros(megadeth)).toEqual({
      propuestos: ['thrash metal', 'heavy metal', 'speed metal'],
      todos: ['thrash metal', 'heavy metal', 'speed metal', 'metal', 'rock', 'hard rock'],
    })
  })
  it('propone hasta el máximo del catálogo, siempre con el umbral', () => {
    expect(elegirGeneros(megadeth, 1).propuestos).toEqual(['thrash metal'])
    // Con 5, "rock" (2 votos) no llega al 20% de 42: quedan 4.
    expect(elegirGeneros(megadeth, 5).propuestos).toEqual(['thrash metal', 'heavy metal', 'speed metal', 'metal'])
    expect(elegirGeneros(megadeth, 5).todos).toHaveLength(6)
  })
  it('con pocos votos alcanza con uno; los empates van por nombre', () => {
    expect(elegirGeneros(laRenga).propuestos).toEqual(['hard rock', 'blues', 'blues rock'])
  })
  it('sin géneros no propone ninguno', () => {
    expect(elegirGeneros([])).toEqual({ propuestos: [], todos: [] })
    expect(elegirGeneros(undefined)).toEqual({ propuestos: [], todos: [] })
  })
  it('descarta los que no tienen votos positivos', () => {
    const generos = [
      { nombre: 'punk', votos: 0 },
      { nombre: 'pop', votos: -2 },
      { nombre: 'rock', votos: 3 },
    ]
    expect(elegirGeneros(generos)).toEqual({ propuestos: ['rock'], todos: ['rock'] })
    expect(elegirGeneros([{ nombre: 'pop', votos: -1 }])).toEqual({ propuestos: [], todos: [] })
  })
  it('la lista completa llega hasta 8', () => {
    const muchos = Array.from({ length: 10 }, (_, i) => ({ nombre: `g${i}`, votos: 10 - i }))
    expect(elegirGeneros(muchos).todos).toHaveLength(8)
  })
})

// Respuestas de artist/{mbid}?inc=artist-rels, recortadas a lo que se usa.
const miembro = (id, nombre, { begin, end, ended = Boolean(end), attributes = [] } = {}) => ({
  type: 'member of band',
  direction: 'backward',
  'target-type': 'artist',
  begin: begin ?? null,
  end: end ?? null,
  ended,
  attributes,
  artist: { id, name: nombre, type: 'Person' },
})
const sodaStereo = {
  id: 'soda',
  name: 'Soda Stereo',
  type: 'Group',
  country: 'AR',
  area: { name: 'Argentina', type: 'Country', 'iso-3166-1-codes': ['AR'] },
  'begin-area': { name: 'Buenos Aires', type: 'City' },
  'life-span': { begin: '1982', end: '1997-09-20', ended: true },
  relations: [
    miembro('cerati', 'Gustavo Cerati', { begin: '1982', end: '1997', attributes: ['lead vocals', 'guitar', 'original'] }),
    miembro('zeta', 'Zeta Bosio', { begin: '1982', end: '1997', attributes: ['bass guitar', 'background vocals'] }),
    miembro('charly', 'Charly Alberti', { begin: '1982-05', end: '1997', attributes: ['drums (drum set)'] }),
    // Soda Stereo como integrante de otra cosa (hacia adelante): no cuenta.
    { type: 'member of band', direction: 'forward', artist: { id: 'x', name: 'Otro' }, attributes: [] },
    { type: 'wikidata', direction: 'forward', url: { resource: 'https://www.wikidata.org/wiki/Q1' } },
  ],
}

describe('simplificarDatosDeArtista', () => {
  it('grupo separado: tipo, país, ciudad, años e integrantes con sus roles en castellano', () => {
    const datos = simplificarDatosDeArtista(sodaStereo)
    expect(datos).toMatchObject({ tipo: 'grupo', pais: 'AR', zona: 'Buenos Aires', inicio: 1982, fin: 1997, terminada: true })
    expect(datos.integrantes).toEqual([
      { nombre: 'Gustavo Cerati', mbid: 'cerati', roles: ['voz', 'guitarra'], periodos: [{ inicio: 1982, fin: 1997, sigue: false }] },
      { nombre: 'Zeta Bosio', mbid: 'zeta', roles: ['bajo', 'coros'], periodos: [{ inicio: 1982, fin: 1997, sigue: false }] },
      { nombre: 'Charly Alberti', mbid: 'charly', roles: ['batería'], periodos: [{ inicio: 1982, fin: 1997, sigue: false }] },
    ])
  })

  it('grupo activo: sin fin, y los integrantes actuales siguen', () => {
    const megadeth = {
      type: 'Group',
      country: 'US',
      area: { name: 'United States', type: 'Country' },
      'begin-area': { name: 'Los Angeles', type: 'City' },
      'life-span': { begin: '1983', end: null, ended: false },
      relations: [miembro('dave', 'Dave Mustaine', { begin: '1983', attributes: ['lead vocals', 'Rhythm Guitar'] })],
    }
    const datos = simplificarDatosDeArtista(megadeth)
    expect(datos).toMatchObject({ tipo: 'grupo', pais: 'US', zona: 'Los Angeles', inicio: 1983, fin: null, terminada: false })
    expect(datos.integrantes[0]).toMatchObject({ roles: ['voz', 'guitarra rítmica'], periodos: [{ inicio: 1983, fin: null, sigue: true }] })
  })

  it('un integrante en dos etapas aparece una vez, con los dos períodos en orden', () => {
    const banda = {
      type: 'Group',
      'life-span': { begin: '1981' },
      relations: [
        miembro('d', 'David Ellefson', { begin: '2004', end: '2010', attributes: ['bass'] }),
        miembro('d', 'David Ellefson', { begin: '1983', end: '1990', attributes: ['bass', 'background vocals'] }),
      ],
    }
    expect(simplificarDatosDeArtista(banda).integrantes).toEqual([
      {
        nombre: 'David Ellefson',
        mbid: 'd',
        roles: ['bajo', 'coros'],
        periodos: [
          { inicio: 1983, fin: 1990, sigue: false },
          { inicio: 2004, fin: 2010, sigue: false },
        ],
      },
    ])
  })

  it('solista: tipo y origen, sin tomar su vida como años de actividad', () => {
    const cerati = {
      type: 'Person',
      country: 'AR',
      area: { name: 'Argentina', type: 'Country' },
      'begin-area': { name: 'Barracas', type: 'District' },
      'life-span': { begin: '1959-08-11', end: '2014-09-04', ended: true },
      relations: [{ type: 'member of band', direction: 'forward', artist: { id: 'soda', name: 'Soda Stereo' } }],
    }
    expect(simplificarDatosDeArtista(cerati)).toEqual({ tipo: 'solista', pais: 'AR', zona: 'Barracas', inicio: null, fin: null, terminada: false, integrantes: [] })
  })

  it('fechas parciales, separada sin fecha de fin, sin datos y roles desconocidos', () => {
    const banda = {
      type: 'Orchestra',
      area: { name: 'Rosario', type: 'City' },
      'life-span': { begin: '1995-03', ended: true },
      relations: [miembro('x', 'Alguien', { attributes: ['theremin', 'original'] })],
    }
    const datos = simplificarDatosDeArtista(banda)
    expect(datos).toMatchObject({ tipo: 'orquesta', pais: null, zona: 'Rosario', inicio: 1995, fin: null, terminada: true })
    expect(datos.integrantes[0]).toMatchObject({ roles: ['theremin'], periodos: [{ inicio: null, fin: null, sigue: true }] })
    expect(simplificarDatosDeArtista({})).toEqual({ tipo: null, pais: null, zona: null, inicio: null, fin: null, terminada: false, integrantes: [] })
    expect(simplificarDatosDeArtista({ type: 'Character' }).tipo).toBe('otro')
  })
})
