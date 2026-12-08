/* =========================================================
   Isis Velvet Sex Boutique · Catálogo de la tienda en línea
   ---------------------------------------------------------
   ÚNICA FUENTE DE DATOS de la tienda. De aquí salen, generados por script.js:
   los chips de categorías y subcategorías, el mega-menú, el menú móvil, las vistas
   de la tienda (#/tienda, #/tienda/<categoria>, #/tienda/<categoria>/<subcategoria>),
   el buscador, las tarjetas de producto y los mensajes de WhatsApp.

   CÓMO AGREGAR UN PRODUCTO (cuando la clienta mande su catálogo)
   1. Copia la foto a assets/img/ (cuadrada, WebP o JPG, 640 px o más, idealmente ≤ 120 KB):
        node scripts/procesar-imagen.mjs "<negocio>" --lote <carpeta> --a assets/img --archivos "foto.jpg" --ancho 800 --calidad 80
   2. Agrega un objeto al final del arreglo PRODUCTOS de abajo:
        {
          id: 'gel-calido',                     // único, en minúsculas y con guiones
          nombre: 'Gel cálido',
          categoria: 'afrodisiacos',            // slug de una categoría (ver CATEGORIAS) o null = sin categoría
          subcategoria: 'geles-y-aceites',      // slug de una subcategoría de ESA categoría, o null
          descripcion: 'Una línea clara y real del producto.',
          imagen: 'assets/img/gel-calido.webp', // o null (se muestra el logo como imagen provisional)
          ancho: 640, alto: 640,                // medidas reales de la foto (evitan saltos de diseño)
          alt: 'Descripción de la foto para lectores de pantalla',
          precio: 250,                          // número en MXN, o null = «Cotiza tu precio por WhatsApp»
          destacado: false,                     // true = aparece también en la vista «Destacados»
          detalles: ['Sabor fresa'],            // opcional: etiquetas cortas (solo datos reales)
          etiqueta: 'Juguete'                   // opcional: solo para productos sin categoría
        }
   3. No hay que tocar HTML, CSS ni JS: tarjetas, filtros, menús, buscador y «Mi pedido» se actualizan solos.
   4. Nunca pongas precios, existencias ni descripciones que la clienta no haya confirmado.

   CÓMO CAMBIAR CATEGORÍAS O SUBCATEGORÍAS
   - Las subcategorías son una PROPUESTA basada en la clasificación «por función» habitual en tiendas del giro y están
     PENDIENTES DE CONFIRMAR con la clienta. Editarlas aquí basta (menús y chips cambian solos).
   - Las 8 tarjetas de la sección «Compra por categoría» del index.html son HTML estático (SEO y sin JS):
     si agregas, quitas o renombras una CATEGORÍA, actualiza también esa tarjeta y el <select> del formulario.
   - Cada categoría lleva su color (color) y el color de texto que contrasta con él (tinta). Son variables CSS
     (--cat-<slug> y --cat-<slug>-ink) que viven en el bloque :root de styles.css: allí se cambia la paleta.
   ========================================================= */

const CATEGORIAS = [
  /* ---------- Por zona (personajes kawaii con fondo transparente) ---------- */
  {
    id: 'vulva', slug: 'vulva', grupo: 'zona',
    nombre: 'Para vulva', corto: 'Para vulva',
    color: 'var(--cat-vulva)', tinta: 'var(--cat-vulva-ink)',
    imagen: 'assets/img/tienda/zona-vulva.webp', ancho: 800, alto: 800,
    alt: 'Personaje kawaii sonriente con mejillas rosadas que representa la categoría Para vulva',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'vibradores', nombre: 'Vibradores' },
      { slug: 'succionadores', nombre: 'Succionadores' },
      { slug: 'balas-vibradoras', nombre: 'Balas vibradoras' },
      { slug: 'conejos', nombre: 'Conejos' },
      { slug: 'dildos', nombre: 'Dildos' },
      { slug: 'control-remoto', nombre: 'Con control remoto' }
    ]
  },
  {
    id: 'pene', slug: 'pene', grupo: 'zona',
    nombre: 'Para pene', corto: 'Para pene',
    color: 'var(--cat-pene)', tinta: 'var(--cat-pene-ink)',
    imagen: 'assets/img/tienda/zona-pene.webp', ancho: 800, alto: 800,
    alt: 'Personaje kawaii sonriente con mejillas rosadas que representa la categoría Para pene',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'anillos', nombre: 'Anillos' },
      { slug: 'masturbadores', nombre: 'Masturbadores' },
      { slug: 'fundas-y-extensiones', nombre: 'Fundas y extensiones' },
      { slug: 'control-remoto', nombre: 'Con control remoto' }
    ]
  },
  {
    id: 'ano', slug: 'ano', grupo: 'zona',
    nombre: 'Para ano', corto: 'Para ano',
    color: 'var(--cat-ano)', tinta: 'var(--cat-ano-ink)',
    imagen: 'assets/img/tienda/zona-ano.webp', ancho: 800, alto: 436,
    alt: 'Dona rosa kawaii de ojos brillantes que representa la categoría Para ano',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'plugs', nombre: 'Plugs' },
      { slug: 'bolas-anales', nombre: 'Bolas anales' },
      { slug: 'vibradores-anales', nombre: 'Vibradores anales' },
      { slug: 'kits-de-iniciacion', nombre: 'Kits de iniciación' }
    ]
  },

  /* ---------- Por categoría (banners 8:3 con el título ya escrito en la imagen) ---------- */
  {
    id: 'suelo-pelvico', slug: 'suelo-pelvico', grupo: 'categoria',
    nombre: 'Suelo pélvico', corto: 'Suelo pélvico',
    color: 'var(--cat-suelo-pelvico)', tinta: 'var(--cat-suelo-pelvico-ink)',
    imagen: 'assets/img/tienda/cat-suelo-pelvico.webp', ancho: 1200, alto: 450,
    alt: 'Suelo pélvico: banner índigo con hojas y personajes kawaii de bolas kegel',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'bolas-kegel', nombre: 'Bolas kegel' },
      { slug: 'ejercitadores-kegel', nombre: 'Ejercitadores kegel' },
      { slug: 'control-remoto', nombre: 'Con control remoto' }
    ]
  },
  {
    id: 'afrodisiacos', slug: 'afrodisiacos', grupo: 'categoria',
    nombre: 'Afrodisiacos', corto: 'Afrodisiacos',
    color: 'var(--cat-afrodisiacos)', tinta: 'var(--cat-afrodisiacos-ink)',
    imagen: 'assets/img/tienda/cat-afrodisiacos.webp', ancho: 1200, alto: 450,
    alt: 'Afrodisiacos: banner naranja con unos labios que muerden una cereza',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'dulces-y-estimulantes', nombre: 'Dulces y estimulantes' },
      { slug: 'geles-y-aceites', nombre: 'Geles y aceites' },
      { slug: 'perfumes-y-feromonas', nombre: 'Perfumes y feromonas' }
    ]
  },
  {
    id: 'comestibles-juegos', slug: 'comestibles-juegos', grupo: 'categoria',
    nombre: 'Comestibles y juegos de mesa', corto: 'Comestibles y juegos',
    color: 'var(--cat-comestibles-juegos)', tinta: 'var(--cat-comestibles-juegos-ink)',
    imagen: 'assets/img/tienda/cat-comestibles-juegos.webp', ancho: 1200, alto: 450,
    alt: 'Comestibles y juegos de mesa: banner turquesa con una tanga rosa kawaii mordida',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'lenceria-comestible', nombre: 'Lencería comestible' },
      { slug: 'chocolates-y-gomitas', nombre: 'Chocolates y gomitas' },
      { slug: 'juegos-de-cartas-y-dados', nombre: 'Juegos de cartas y dados' }
    ]
  },
  {
    id: 'fetiches', slug: 'fetiches', grupo: 'categoria',
    nombre: 'Fetiches', corto: 'Fetiches',
    color: 'var(--cat-fetiches)', tinta: 'var(--cat-fetiches-ink)',
    imagen: 'assets/img/tienda/cat-fetiches.webp', ancho: 1200, alto: 450,
    alt: 'Fetiches: banner carmesí con una ilustración kawaii de una mujer atada con cuerdas amarillas',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'bondage-y-cuerdas', nombre: 'Bondage y cuerdas' },
      { slug: 'esposas-y-antifaces', nombre: 'Esposas y antifaces' },
      { slug: 'latigos-y-fustas', nombre: 'Látigos y fustas' }
    ]
  },
  {
    id: 'tupper-sex', slug: 'tupper-sex', grupo: 'categoria',
    nombre: 'Tupper Sex', corto: 'Tupper Sex',
    color: 'var(--cat-tupper-sex)', tinta: 'var(--cat-tupper-sex-ink)',
    imagen: 'assets/img/tienda/cat-tupper-sex.webp', ancho: 1200, alto: 450,
    alt: 'Tupper Sex: banner coral con una cúpula de cristal con moño que guarda juguetes kawaii',
    subcategorias: [ // propuesta: confirmar con la clienta
      { slug: 'kits-sorpresa', nombre: 'Kits sorpresa' },
      { slug: 'kits-para-parejas', nombre: 'Kits para parejas' },
      { slug: 'kit-de-inicio', nombre: 'Kit de inicio' }
    ]
  }
];

const PRODUCTOS = [
  {
    id: 'osito-travieso',
    nombre: 'Osito travieso',
    categoria: null,       // PENDIENTE: la clienta no ha dicho para qué zona es; por ahora solo sale en Todos, Destacados y búsqueda
    subcategoria: null,
    etiqueta: 'Juguete',
    descripcion: 'Masajeador pequeño, tierno y muy travieso. Recargable con USB y con giro de 360°.',
    imagen: 'assets/img/06-622139442-18061413203663127-512773697892.jpg', ancho: 640, alto: 640,
    alt: 'Osito travieso, masajeador recargable con USB y giro de 360 grados',
    precio: null,
    destacado: true,
    detalles: ['Recargable con USB', 'Giro de 360°']
  },
  {
    id: 'dulces-de-damiana',
    nombre: 'Dulces de Damiana',
    categoria: 'afrodisiacos',
    subcategoria: 'dulces-y-estimulantes',
    descripcion: 'Dulces estimulantes de Damiana: sabores que encienden, con efecto relajante y experiencias llenas de pasión.',
    imagen: 'assets/img/03-626153564-18201176332336035-769986100538.jpg', ancho: 640, alto: 640,
    alt: 'Dulces estimulantes de Damiana en sabores fresa, canela y menta',
    precio: null,
    destacado: true,
    detalles: ['Fresa', 'Canela', 'Menta']
  }
];
