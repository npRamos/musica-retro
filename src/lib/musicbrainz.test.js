import { describe, expect, it } from 'vitest'
import { cambiosAlEditar, ErrorMusicBrainz, consultaParcial, crearCliente, datosParaGuardar, esCancelado } from './musicbrainz.js'

const json = (datos, status = 200) => ({ ok: status < 400, status, json: async () => datos, blob: async () => new Blob(['x']) })

// fetch simulado: responde según la URL y registra cuándo se llamó.
function simular(responder) {
  const llamadas = []
  const fetch = async (url, { signal } = {}) => {
    const query = new URL(url).searchParams.get('query')
    llamadas.push({ url: decodeURIComponent(url), query, momento: Date.now() })
    if (signal?.aborted) throw new DOMException('x', 'AbortError')
    return responder(decodeURIComponent(url), signal)
  }
  return { fetch, llamadas }
}

const artistas = { artists: [{ id: 'a1', name: 'Soda Stereo', country: 'AR', score: 100 }] }

describe('consultaParcial', () => {
  it('todas las palabras obligatorias y la última como prefijo', () => {
    expect(consultaParcial('artist', 'Los  Pioj')).toBe('artist:(los AND pioj*)')
    expect(consultaParcial('artist', 'Él Mató')).toBe('artist:(el AND mato*)')
  })
  it('separa en los signos entre palabras, conserva puntos y apóstrofos; sin prefijo solo para una letra suelta', () => {
    expect(consultaParcial('artist', 'AC/DC')).toBe('artist:(ac AND dc*)')
    expect(consultaParcial('artist', 'B.B. King')).toBe('artist:(b.b. AND king*)')
    expect(consultaParcial('artist', "Guns N' Roses")).toBe("artist:(guns AND n' AND roses*)")
    expect(consultaParcial('releasegroup', '...And Justice for All')).toBe('releasegroup:(...and AND justice AND for AND all*)')
    expect(consultaParcial('releasegroup', 'Museo-Cera')).toBe('releasegroup:(museo AND cera*)')
    expect(consultaParcial('artist', 'x*~^')).toBe('artist:(x\\*\\~\\^*)')
    expect(consultaParcial('artist', 'soda s')).toBe('artist:(soda AND s*)')
    expect(consultaParcial('artist', 'ac/d')).toBe('artist:(ac AND d*)')
    expect(consultaParcial('artist', 's')).toBe('artist:(s)')
    expect(consultaParcial('artist', '   ')).toBe('')
  })
})

describe('cola de pedidos', () => {
  it('espacia los pedidos y guarda en caché', async () => {
    const { fetch, llamadas } = simular(() => json(artistas))
    const mb = crearCliente({ fetch, espera: 60 })
    await Promise.all([mb.buscarArtistas('soda'), mb.buscarArtistas('sumo'), mb.buscarArtistas('soda')])
    expect(llamadas).toHaveLength(2)
    expect(llamadas[1].momento - llamadas[0].momento).toBeGreaterThanOrEqual(55)
    expect(llamadas[0].query).toBe('artist:(soda*)')
    expect(llamadas[0].url).toContain('fmt=json')
  })

  it('un pedido cancelado mientras espera no llega a salir', async () => {
    const { fetch, llamadas } = simular(() => json(artistas))
    const mb = crearCliente({ fetch, espera: 80 })
    const control = new AbortController()
    const primero = mb.buscarArtistas('uno')
    const segundo = mb.buscarArtistas('dos', { signal: control.signal })
    control.abort()
    await primero
    const error = await segundo.catch((e) => e)
    expect(esCancelado(error)).toBe(true)
    expect(llamadas).toHaveLength(1)
  })

  it('insiste mientras el servidor está ocupado, avisa y se recupera', async () => {
    let veces = 0
    const { fetch } = simular(() => (++veces <= 6 ? json({}, 503) : json(artistas)))
    const mb = crearCliente({ fetch, espera: 0, reintento: 2 })
    const avisos = []
    mb.suscribir(() => avisos.push(mb.ocupado()))
    expect((await mb.buscarArtistas('soda'))[0].nombre).toBe('Soda Stereo')
    expect(veces).toBe(7)
    expect(avisos).toEqual([true, false])
  })

  it('después de 6 reintentos avisa que no responde, y se puede volver a pedir', async () => {
    let veces = 0
    let ocupado = true
    const { fetch } = simular(() => (veces++, ocupado ? json({}, 503) : json(artistas)))
    const mb = crearCliente({ fetch, espera: 0, reintento: 1 })
    await expect(mb.buscarArtistas('soda')).rejects.toBeInstanceOf(ErrorMusicBrainz)
    expect(veces).toBe(7)
    expect(mb.ocupado()).toBe(false)
    ocupado = false
    expect(await mb.buscarArtistas('soda')).toHaveLength(1)
  })

  it('un error de red se reintenta una sola vez', async () => {
    let veces = 0
    const sinRed = crearCliente({ fetch: async () => { veces++; throw new TypeError('Failed to fetch') }, espera: 0, reintento: 1 })
    await expect(sinRed.buscarArtistas('soda')).rejects.toThrow('MusicBrainz no responde')
    expect(veces).toBe(2)
  })

  it('un pedido que se reintenta no frena a los demás ni saltea la espera entre pedidos', async () => {
    const { fetch, llamadas } = simular((url) => (url.includes('uno') ? json({}, 503) : json(artistas)))
    const mb = crearCliente({ fetch, espera: 20, reintento: 60 })
    const uno = mb.buscarArtistas('uno').catch((e) => e)
    expect(await mb.buscarArtistas('dos')).toHaveLength(1)
    expect(llamadas).toHaveLength(2)
    await uno
    for (let i = 1; i < llamadas.length; i++) expect(llamadas[i].momento - llamadas[i - 1].momento).toBeGreaterThanOrEqual(18)
  })

  it('cancelar corta los reintentos y saca el aviso', async () => {
    const { fetch, llamadas } = simular(() => json({}, 503))
    const mb = crearCliente({ fetch, espera: 0, reintento: 50 })
    const control = new AbortController()
    mb.suscribir(() => mb.ocupado() && setTimeout(() => control.abort(), 5))
    expect(esCancelado(await mb.buscarArtistas('soda', { signal: control.signal }).catch((e) => e))).toBe(true)
    expect(llamadas).toHaveLength(1)
    expect(mb.ocupado()).toBe(false)
  })

  it('si cancela quien inició un pedido compartido, el otro lo recibe igual', async () => {
    const { fetch } = simular(() => json(artistas))
    const mb = crearCliente({ fetch, espera: 20 })
    await mb.buscarArtistas('antes')
    const control = new AbortController()
    const primero = mb.buscarArtistas('soda', { signal: control.signal }).catch((e) => e)
    const segundo = mb.buscarArtistas('soda')
    control.abort()
    expect(esCancelado(await primero)).toBe(true)
    expect(await segundo).toHaveLength(1)
  })

  it('corta por tiempo', async () => {
    const lento = (url, { signal }) => new Promise((_, rechazar) => signal.addEventListener('abort', () => rechazar(new DOMException('x', 'AbortError'))))
    const mb = crearCliente({ fetch: lento, espera: 0, reintento: 1, limite: 20 })
    await expect(mb.buscarArtistas('soda')).rejects.toBeInstanceOf(ErrorMusicBrainz)
  })

  it('una falla no traba la cola', async () => {
    let veces = 0
    const { fetch } = simular(() => (++veces === 1 ? json({}, 500) : json(artistas)))
    const mb = crearCliente({ fetch, espera: 0 })
    await expect(mb.buscarArtistas('uno')).rejects.toBeInstanceOf(ErrorMusicBrainz)
    expect(await mb.buscarArtistas('dos')).toHaveLength(1)
  })
})

describe('consultas', () => {
  it('pagina los discos del artista hasta completar', async () => {
    const pagina = (n, desde) => Array.from({ length: n }, (_, i) => ({ id: `rg${desde + i}`, title: `Disco ${desde + i}`, 'primary-type': 'Album' }))
    const { fetch, llamadas } = simular((url) =>
      json({ 'release-group-count': 130, 'release-groups': url.includes('offset=0') ? pagina(100, 0) : pagina(30, 100) }),
    )
    const mb = crearCliente({ fetch, espera: 0 })
    expect(await mb.discosDeArtista('a1')).toHaveLength(130)
    expect(llamadas).toHaveLength(2)
    expect(llamadas[0].url).toContain('type=album|ep')
  })

  it('busca discos por título y artista enlazado, solo álbumes y EP', async () => {
    const { fetch, llamadas } = simular(() => json({ 'release-groups': [] }))
    const mb = crearCliente({ fetch, espera: 0 })
    await mb.buscarDiscos('Soda Stereo', 'sig', { mbid: 'a1' })
    expect(llamadas[0].query).toBe('releasegroup:(sig*) AND arid:a1 AND (primarytype:album OR primarytype:ep)')
  })

  it('arma el candidato: artista por nombre, disco por título, edición por formato y temas', async () => {
    const { fetch } = simular((url) => {
      if (url.includes('/artist?')) return json(artistas)
      if (url.includes('release-group?artist=a1'))
        return json({ 'release-group-count': 1, 'release-groups': [{ id: 'rg1', title: 'Signos', 'first-release-date': '1986', 'primary-type': 'Album' }] })
      if (url.includes('release?release-group=rg1'))
        return json({
          releases: [
            { id: 'v', date: '1986', country: 'AR', media: [{ format: '12" Vinyl' }], 'cover-art-archive': { front: true, back: false } },
            { id: 'c', date: '1986', country: 'AR', media: [{ format: 'CD' }], 'cover-art-archive': { front: true, back: true } },
          ],
        })
      if (url.includes('release/c?')) return json({ media: [{ position: 1, format: 'CD', tracks: [{ number: '1', title: 'Sin sobresaltos', length: 264000 }] }] })
      throw new Error(`inesperado ${url}`)
    })
    const mb = crearCliente({ fetch, espera: 0 })
    const candidato = await mb.buscarCandidato({ banda: 'soda stereo', titulo: 'SIGNOS', formato: 'cd' })
    expect(candidato.artista).toBe('a1')
    expect(candidato.disco.anio).toBe(1986)
    expect(candidato.edicion.id).toBe('c')
    expect(candidato.temas[0].temas[0].titulo).toBe('Sin sobresaltos')
    expect(datosParaGuardar(candidato)).toEqual({
      banda_mbid: 'a1',
      anio: 1986,
      temas: candidato.temas,
      mb_release_group: 'rg1',
      mb_release: 'c',
    })
  })

  it('sin candidato devuelve null', async () => {
    const { fetch } = simular((url) => json(url.includes('/artist?') ? { artists: [] } : { 'release-groups': [] }))
    const mb = crearCliente({ fetch, espera: 0 })
    expect(await mb.buscarCandidato({ banda: 'Banda Inventada', titulo: 'Nada', formato: 'cd' })).toBeNull()
  })

  it('imágenes de Cover Art Archive: tapa y contratapa en 1200, null si faltan', async () => {
    const { fetch, llamadas } = simular((url) => {
      if (url.endsWith('/release/c'))
        return json({
          images: [
            { front: true, types: ['Front'], image: 'http://x/f.jpg', thumbnails: { 1200: 'http://x/f-1200.jpg' } },
            { front: false, back: false, types: ['Booklet'], image: 'http://x/b.jpg', thumbnails: {} },
          ],
        })
      if (url.endsWith('/release/nada')) return json({}, 404)
      return json(null)
    })
    const mb = crearCliente({ fetch, espera: 0 })
    const { tapa, contratapa } = await mb.imagenesDeEdicion('c')
    expect(tapa).toBeInstanceOf(Blob)
    expect(contratapa).toBeNull()
    expect(llamadas.some((l) => l.url === 'https://x/f-1200.jpg')).toBe(true)
    expect(await mb.imagenesDeEdicion('nada')).toEqual({ tapa: null, contratapa: null })
  })

  it('sin edición elegida no se guardan temas ni release', () => {
    expect(datosParaGuardar({ artista: 'a1', disco: { id: 'rg1', anio: 1986 }, edicion: null, temas: [] })).toEqual({
      banda_mbid: 'a1',
      anio: 1986,
      temas: null,
      mb_release_group: 'rg1',
      mb_release: null,
    })
  })

  it('logo: MusicBrainz → Wikidata → Commons; null si no hay', async () => {
    const { fetch, llamadas } = simular((url) => {
      // Formas recortadas de las respuestas reales (28/10/2026)
      if (url.includes('/artist/maiden?')) return json({ relations: [{ type: 'wikidata', url: { resource: 'https://www.wikidata.org/wiki/Q42482' } }] })
      if (url.includes('/artist/sumo?')) return json({ relations: [{ type: 'wikidata', url: { resource: 'https://www.wikidata.org/wiki/Q632499' } }] })
      if (url.includes('/artist/sin-wikidata?')) return json({ relations: [{ type: 'discogs', url: { resource: 'https://www.discogs.com/artist/1' } }] })
      if (url.endsWith('Q42482.json'))
        return json({ entities: { Q42482: { claims: { P154: [{ rank: 'normal', mainsnak: { datavalue: { value: 'Logo iron maiden.png' } } }] } } } })
      if (url.endsWith('Q632499.json')) return json({ entities: { Q632499: { claims: {} } } })
      if (url.startsWith('https://commons.wikimedia.org/w/api.php'))
        return json({ query: { pages: { '-1': { imageinfo: [{ url: 'https://upload.wikimedia.org/o.png', thumburl: 'https://upload.wikimedia.org/t-600.png' }] } } } })
      if (url.startsWith('https://upload.wikimedia.org/')) return json(null)
      throw new Error(`inesperado ${url}`)
    })
    const mb = crearCliente({ fetch, espera: 0 })
    expect(await mb.logoDeArtista('maiden')).toBeInstanceOf(Blob)
    const api = new URL(llamadas.at(-2).url.replace(/ /g, '%20'))
    expect(api.searchParams.get('titles')).toBe('File:Logo iron maiden.png')
    expect(api.searchParams.get('origin')).toBe('*')
    expect(llamadas.at(-1).url).toBe('https://upload.wikimedia.org/t-600.png')
    expect(await mb.logoDeArtista('sumo')).toBeNull()
    expect(await mb.logoDeArtista('sin-wikidata')).toBeNull()
  })

  it('géneros del artista con sus votos', async () => {
    const { fetch, llamadas } = simular((url) => {
      // Formas recortadas de las respuestas reales de artist/<mbid>?inc=genres (30/10/2026)
      if (url.includes('/artist/a9044915-8be3-4c7e-b11f-9e2d2ea0a91e?'))
        return json({
          id: 'a9044915-8be3-4c7e-b11f-9e2d2ea0a91e',
          name: 'Megadeth',
          country: 'US',
          genres: [
            { id: '51cb9f91-e6a2-41bf-891f-e78e3f1e52ab', name: 'hard rock', count: 1, disambiguation: '' },
            { name: 'heavy metal', count: 19, disambiguation: '' },
            { name: 'metal', count: 9, disambiguation: '' },
            { name: 'rock', count: 2, disambiguation: '' },
            { name: 'speed metal', count: 10, disambiguation: '' },
            { name: 'thrash metal', count: 42, disambiguation: '' },
          ],
        })
      if (url.includes('/artist/560449c4-cdc1-46ef-b759-f64abf73ba61?'))
        return json({
          id: '560449c4-cdc1-46ef-b759-f64abf73ba61',
          name: 'La Renga',
          country: 'AR',
          genres: [
            { id: 'fe12b346-a10e-450f-bf81-fa20894b5ea2', name: 'blues', count: 1, disambiguation: '' },
            { name: 'blues rock', count: 1, disambiguation: '' },
            { name: 'hard rock', count: 2, disambiguation: '' },
          ],
        })
      if (url.includes('/artist/sin-generos?')) return json({ id: 'sin-generos', name: 'Nadie', genres: [] })
      throw new Error(`inesperado ${url}`)
    })
    const mb = crearCliente({ fetch, espera: 0 })
    const megadeth = await mb.generosDeArtista('a9044915-8be3-4c7e-b11f-9e2d2ea0a91e')
    expect(megadeth).toHaveLength(6)
    expect(megadeth.at(-1)).toEqual({ nombre: 'thrash metal', votos: 42 })
    expect(llamadas[0].url).toBe('https://musicbrainz.org/ws/2/artist/a9044915-8be3-4c7e-b11f-9e2d2ea0a91e?inc=genres&fmt=json')
    expect(await mb.generosDeArtista('560449c4-cdc1-46ef-b759-f64abf73ba61')).toEqual([
      { nombre: 'blues', votos: 1 },
      { nombre: 'blues rock', votos: 1 },
      { nombre: 'hard rock', votos: 2 },
    ])
    expect(await mb.generosDeArtista('sin-generos')).toEqual([])
    // El artista enlazado sale del mismo pedido, ya en caché.
    expect(await mb.artista('a9044915-8be3-4c7e-b11f-9e2d2ea0a91e')).toEqual({
      id: 'a9044915-8be3-4c7e-b11f-9e2d2ea0a91e',
      nombre: 'Megadeth',
      pais: 'US',
      desambiguacion: null,
      score: 100,
    })
    expect(llamadas).toHaveLength(3)
  })

  it('géneros: un 503 se reintenta y otro error avisa que no responde', async () => {
    let veces = 0
    const { fetch } = simular(() => (++veces === 1 ? json({}, 503) : json({}, 500)))
    const mb = crearCliente({ fetch, espera: 0, reintento: 10 })
    await expect(mb.generosDeArtista('x')).rejects.toBeInstanceOf(ErrorMusicBrainz)
    expect(veces).toBe(2)
  })
})

describe('datosDeArtista', () => {
  it('un solo pedido, con las relaciones del artista', async () => {
    const { fetch, llamadas } = simular(() => json({ type: 'Group', country: 'AR', 'life-span': { begin: '1982' }, relations: [] }))
    const mb = crearCliente({ fetch, espera: 0 })
    expect(await mb.datosDeArtista('soda')).toMatchObject({ tipo: 'grupo', pais: 'AR', inicio: 1982 })
    expect(llamadas).toHaveLength(1)
    expect(llamadas[0].url).toMatch(/artist\/soda\?.*inc=artist-rels/)
  })
})

describe('cambiosAlEditar', () => {
  const viejos = [{ temas: [{ titulo: 'Viejo' }] }]
  const nuevos = [{ temas: [{ titulo: 'Nuevo' }] }]
  const disco = { temas: viejos, mb_release_group: 'g1', mb_release: 'r1' }

  it('otro disco: reemplaza los temas y el enlace', () => {
    expect(cambiosAlEditar(disco, { mb_release_group: 'g2', mb_release: 'r2', temas: nuevos })).toEqual({
      temas: nuevos,
      mb_release_group: 'g2',
      mb_release: 'r2',
      mb_estado: 'enlazado',
    })
  })
  it('otro disco sin temas: no quedan los del anterior', () => {
    expect(cambiosAlEditar(disco, { mb_release_group: 'g2', mb_release: null, temas: null }).temas).toBeNull()
  })
  it('el mismo disco sin temas nuevos: conserva los que tenía', () => {
    expect(cambiosAlEditar(disco, { mb_release_group: 'g1', mb_release: null, temas: null }).temas).toBe(viejos)
  })
  it('sin disco elegido, no cambia nada', () => {
    expect(cambiosAlEditar(disco, { banda_mbid: 'a', anio: 1986 })).toEqual({})
    expect(cambiosAlEditar(disco, null)).toEqual({})
  })
})
