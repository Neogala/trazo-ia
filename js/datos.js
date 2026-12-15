/*
  Datos semilla de Trazo (plataforma IACH).
  Todo lo que está aquí es BORRADOR: el mapa de competencias sale del diagnóstico (OE1) y de la validación
  con el panel de 12 expertos (OE2); las fichas de herramientas deben verificarse (vigencia, costo, licencia).
  Las entradas de bitácora de ejemplo son ficticias.
*/
window.IACH = {
  /* Nombre y versión: cámbialos aquí y se actualizan la ficha de atribución, las descargas y el título de la cuenta */
  marca: { nombre: 'Trazo', version: '0.1', lema: 'La IA propone, tú decides' },

  /* Dimensiones, competencias propuestas e ítems del autodiagnóstico (escala 1–5) */
  dimensiones: [
    {
      id: 'agencia', letra: 'A', nombre: 'Agencia',
      resumen: 'Dirigir a la IA y conservar la decisión final.',
      competencias: ['Dirección creativa con IA', 'Seleccionar, jerarquizar y justificar salidas', 'Decidir cuándo no usar IA'],
      items: [
        'Antes de generar con IA, defino qué busco y con qué criterio voy a juzgar el resultado.',
        'Puedo elegir entre varias propuestas generadas por IA y justificar mi elección.',
        'Reconozco en qué fases de un proyecto es mejor no usar IA.'
      ],
      ruta: [
        { texto: 'Guía de prompting crítico', href: '#tk-prompting' },
        { texto: 'Laboratorio: generador con intención previa', href: '#herramientas' }
      ]
    },
    {
      id: 'transparencia', letra: 'T', nombre: 'Transparencia',
      resumen: 'Hacer visible el proceso y atribuir.',
      competencias: ['Documentar el proceso', 'Atribuir la contribución de cada modelo', 'Explicar decisiones a un cliente o usuario'],
      items: [
        'Documento las instrucciones, herramientas y versiones que uso en un proyecto.',
        'Sé declarar qué parte de una pieza aportó la IA y qué parte es mía.',
        'Puedo explicar a un cliente o usuario por qué tomé una decisión asistida por IA.'
      ],
      ruta: [
        { texto: 'Protocolo de atribución e integridad académica', href: '#tk-atribucion' },
        { texto: 'Registrar tu próximo uso en la bitácora', href: '#bitacora' }
      ]
    },
    {
      id: 'etica', letra: 'E', nombre: 'Ética',
      resumen: 'Sesgos, derechos e identidad cultural.',
      competencias: ['Reconocer sesgos y homogeneización visual', 'Respetar derechos de autor y datos', 'Defender la identidad cultural local'],
      items: [
        'Identifico estereotipos y homogeneización visual en imágenes generadas por IA.',
        'Reviso licencias, derechos sobre las salidas y uso de datos antes de usar una herramienta.',
        'Defiendo referentes culturales locales frente a la estética global de los modelos.'
      ],
      ruta: [
        { texto: 'Checklist de sesgos y homogeneización visual', href: '#tk-sesgos' },
        { texto: 'Laboratorio: auditor de sesgos', href: '#herramientas' }
      ]
    },
    {
      id: 'iteracion', letra: 'I', nombre: 'Iteración',
      resumen: 'Refinar con criterio de lenguaje visual.',
      competencias: ['Prompting crítico', 'Refinar con criterio de lenguaje visual', 'Integrar IA y herramientas profesionales'],
      items: [
        'Reformulo mis instrucciones a partir del lenguaje visual, no solo por ensayo y error.',
        'Integro las salidas de IA con herramientas profesionales de diseño.',
        'Itero varias veces y reconozco cuándo una propuesta está terminada.'
      ],
      ruta: [
        { texto: 'Guía de prompting crítico', href: '#tk-prompting' },
        { texto: 'Laboratorio: comparador humano, IA y colaboración', href: '#herramientas' }
      ]
    }
  ],

  /* Niveles de progresión (marcos UNESCO) y semáforo por puntaje medio */
  nivel(p) {
    if (p == null) return { clave: 'vacia', semaforo: 'Sin respuesta', unesco: '—' };
    if (p >= 4) return { clave: 'alta', semaforo: 'Fortaleza', unesco: 'Crear' };
    if (p >= 2.5) return { clave: 'media', semaforo: 'En desarrollo', unesco: 'Profundizar' };
    return { clave: 'baja', semaforo: 'Por atender', unesco: 'Adquirir' };
  },

  casos: {
    a: 'Entrega sin intervención',
    b: 'Selecciona, modifica y justifica',
    c: 'Descarta y reformula la intención',
    d: 'Combina sin trazabilidad'
  },

  /* Descripción del perfil (borrador por validar con el panel):
     un arquetipo por dimensión más fuerte, qué significa tener esa dimensión fuerte o débil,
     y cómo se lee la respuesta al caso de decisión. */
  perfiles: {
    agencia: { arquetipo: 'Timón', fuerte: 'diriges a la IA con intención propia: decides qué buscas, eliges entre opciones y sabes cuándo no usarla', debil: 'conviene que definas criterio y objetivo antes de generar, para que la herramienta trabaje para tu idea y no al revés' },
    transparencia: { arquetipo: 'Bitácora', fuerte: 'haces visible tu proceso: documentas lo que usas y distingues con claridad lo que aportó la IA de lo que aportaste tú', debil: 'te falta dejar rastro: registrar herramientas, instrucciones y decisiones para poder atribuir y explicar tu trabajo' },
    etica: { arquetipo: 'Lente crítica', fuerte: 'miras las salidas con sospecha informada: detectas sesgos y estereotipos, cuidas derechos y defiendes referentes locales', debil: 'vale la pena que revises con más cuidado sesgos, derechos de uso y la homogeneización visual que traen los modelos' },
    iteracion: { arquetipo: 'Taller', fuerte: 'iteras con lenguaje visual: reformulas con criterio, integras la IA con tus herramientas profesionales y sabes cuándo cerrar', debil: 'tu proceso con IA todavía depende del ensayo y error: practica reformular desde el lenguaje visual e integrar con tus herramientas' },
    equilibrado: { arquetipo: 'Equilibrio' }
  },
  lecturaCaso: {
    a: 'En el caso de decisión entregaste la salida sin intervenirla: es justo la práctica que el perfil IACH busca transformar, porque la decisión final quedó en la herramienta.',
    b: 'En el caso de decisión seleccionaste, modificaste y justificaste contra el brief: es la respuesta que mejor expresa la agencia humana que propone el perfil.',
    c: 'En el caso de decisión descartaste y reformulaste tu intención: muestra criterio y disposición a no conformarte, una práctica muy valiosa de iteración.',
    d: 'En el caso de decisión combinaste partes sin revisar su origen: funciona visualmente, pero pierde trazabilidad y puede arrastrar problemas de derechos o sesgos.'
  },
  nivelTexto: {
    Adquirir: 'Estás en el nivel Adquirir: empiezas a construir las bases para trabajar con IA con criterio propio.',
    Profundizar: 'Estás en el nivel Profundizar: ya usas la IA con intención y ahora toca volver más sistemático tu juicio.',
    Crear: 'Estás en el nivel Crear: integras la IA con criterio y puedes proponer formas nuevas de usarla en el diseño.'
  },

  /* Escala AIAS (Perkins, Roe y Furze, 2024): cuánto uso de IA permite cada actividad */
  aias: [
    ['1', 'Sin IA', 'La actividad se hace sin ninguna herramienta de IA, por ejemplo en el taller o en una crítica en vivo.'],
    ['2', 'Planeación con IA', 'La IA solo apoya antes de producir: lluvia de ideas, investigación o estructura. El producto es tuyo.'],
    ['3', 'Colaboración con IA', 'La IA ayuda a producir y tú evalúas, modificas y justificas cada salida que usas.'],
    ['4', 'IA plena', 'Puedes usar IA en todo el trabajo; lo que se evalúa es cómo la diriges y qué decides.'],
    ['5', 'Exploración con IA', 'La IA es el objeto de experimentación: se buscan usos nuevos o se cuestiona la herramienta misma.']
  ],

  /* Catálogo de herramientas: fichas de ejemplo por validar */
  herramientas: {
    educaia: {
      sitio: null,
      nombre: 'EDUCAIA', categoria: 'Investigación y síntesis',
      fase: 'Investigación', licenciatura: 'DCG · Diseño Industrial · Arquitectura',
      control: 'Alto', aias: '2 · Planeación con IA',
      condiciones: 'Asistente de IA generativa de la UAM-A. Condiciones de uso y datos por confirmar con la institución.',
      sesgos: 'Respuestas generales que pueden omitir el contexto local; contrastar siempre con fuentes y observación directa.',
      c2pa: 'No aplica (salidas de texto)',
      revision: 'Pendiente'
    },
    firefly: {
      sitio: 'https://firefly.adobe.com',
      nombre: 'Adobe Firefly', categoria: 'Ideación y generación de imagen',
      fase: 'Ideación · Generación visual', licenciatura: 'DCG · Diseño Industrial',
      control: 'Medio', aias: '3 · Colaboración con IA',
      condiciones: 'Costo, licencia y derechos sobre las salidas: por verificar.',
      sesgos: 'Tendencia a estéticas de banco de imágenes; revisar la representación de personas y contextos mexicanos.',
      c2pa: 'Sí: agrega Content Credentials a sus salidas',
      revision: 'Pendiente'
    },
    midjourney: {
      sitio: 'https://www.midjourney.com',
      nombre: 'Midjourney', categoria: 'Ideación y generación de imagen',
      fase: 'Ideación · Generación visual', licenciatura: 'DCG · Arquitectura',
      control: 'Bajo', aias: '3 · Colaboración con IA',
      condiciones: 'Costo, licencia y derechos sobre las salidas: por verificar.',
      sesgos: 'Estilo propio muy reconocible: alto riesgo de homogeneización visual entre proyectos.',
      c2pa: 'Por verificar',
      revision: 'Pendiente'
    },
    krea: {
      sitio: 'https://www.krea.ai',
      nombre: 'Krea', categoria: 'Generación visual en tiempo real',
      fase: 'Ideación · Generación visual', licenciatura: 'DCG · Diseño Industrial',
      control: 'Medio', aias: '3 · Colaboración con IA',
      condiciones: 'Costo, licencia y derechos sobre las salidas: por verificar.',
      sesgos: 'Por documentar con el auditor de sesgos.',
      c2pa: 'Por verificar',
      revision: 'Pendiente'
    },
    figma: {
      sitio: 'https://www.figma.com/ai/',
      nombre: 'Figma (funciones de IA)', categoria: 'Interfaz y prototipado',
      fase: 'Prototipado', licenciatura: 'DCG',
      control: 'Alto', aias: '3 · Colaboración con IA',
      condiciones: 'Costo, licencia y uso de datos para entrenamiento: por verificar.',
      sesgos: 'Patrones de interfaz genéricos; revisar accesibilidad y pertinencia para usuarios reales.',
      c2pa: 'Por verificar',
      revision: 'Pendiente'
    },
    vizcom: {
      sitio: 'https://www.vizcom.com',
      nombre: 'Vizcom', categoria: 'Boceto a render',
      fase: 'Generación visual · Prototipado', licenciatura: 'Diseño Industrial',
      control: 'Alto', aias: '3 · Colaboración con IA',
      condiciones: 'Costo, licencia y derechos sobre las salidas: por verificar.',
      sesgos: 'Acabados y materiales de catálogo internacional; contrastar con procesos productivos locales.',
      c2pa: 'Por verificar',
      revision: 'Pendiente'
    },
    veras: {
      sitio: 'https://www.evolvelab.io/veras',
      nombre: 'Veras', categoria: 'Render arquitectónico',
      fase: 'Generación visual · Presentación', licenciatura: 'Arquitectura',
      control: 'Medio', aias: '3 · Colaboración con IA',
      condiciones: 'Costo, licencia y derechos sobre las salidas: por verificar.',
      sesgos: 'Contextos urbanos y climas de referencia ajenos; revisar pertinencia territorial.',
      c2pa: 'Por verificar',
      revision: 'Pendiente'
    },
    runway: {
      sitio: 'https://runwayml.com',
      nombre: 'Runway', categoria: 'Imagen en movimiento y presentación',
      fase: 'Presentación', licenciatura: 'DCG · Arquitectura',
      control: 'Medio', aias: '4 · IA plena',
      condiciones: 'Costo, licencia y derechos sobre las salidas: por verificar.',
      sesgos: 'Por documentar con el auditor de sesgos.',
      c2pa: 'Por verificar',
      revision: 'Pendiente'
    },
    otra: {
      sitio: null,
      nombre: 'Otra herramienta', categoria: 'Fuera del catálogo',
      fase: '—', licenciatura: '—', control: '—', aias: '—',
      condiciones: 'Propón su ficha al equipo.', sesgos: '—', c2pa: '—', revision: '—'
    }
  },

  /* Bitácora de ejemplo: datos ficticios */
  bitacoraEjemplo: {
    proyecto: 'Identidad para una feria de barrio (ejemplo ficticio)',
    entradas: [
      {
        fecha: '2026-11-03', uea: 'Sistemas Integrales II', fase: 'Investigación', herramienta: 'educaia',
        intencion: 'Quiero un panorama de las ferias de barrio en la ciudad para no partir de clichés.',
        prompt: 'Resume qué elementos visuales se repiten en los carteles de ferias populares de la Ciudad de México.',
        decision: 'modificar',
        justificacion: 'Uso el resumen solo como punto de partida y lo contrasto con 20 fotos que tomé en el mercado, porque el brief pide partir de la observación directa.',
        competencia: 'etica|Defender la identidad cultural local'
      },
      {
        fecha: '2026-11-10', uea: 'Sistemas Integrales II', fase: 'Ideación', herramienta: 'firefly',
        intencion: 'Busco tres rutas de identidad que eviten el cliché de la cultura prehispánica.',
        prompt: 'Tres rutas de identidad para una feria de barrio: tipografía de rotulación popular, papel picado, colores de mercado.',
        decision: 'descartar',
        justificacion: 'Descarto la ruta 2 porque repite el estereotipo que el brief pide evitar.',
        competencia: 'agencia|Seleccionar, jerarquizar y justificar salidas'
      },
      {
        fecha: '2026-11-17', uea: 'Sistemas Integrales II', fase: 'Generación visual', herramienta: 'krea',
        intencion: 'Explorar paletas a partir de mis fotos de papel picado sin perder su irregularidad.',
        prompt: 'Paleta y retícula basadas en esta foto de papel picado, conservando el corte irregular.',
        decision: 'modificar',
        justificacion: 'Conservo la paleta pero redibujo la retícula a mano: la versión generada pierde el ritmo irregular del papel picado.',
        competencia: 'iteracion|Refinar con criterio de lenguaje visual'
      },
      {
        fecha: '2026-11-24', uea: 'Sistemas Integrales II', fase: 'Prototipado', herramienta: 'figma',
        intencion: 'Probar variantes de composición para el cartel principal sin cambiar la jerarquía.',
        prompt: 'Variantes de layout para un cartel de 60 × 90 cm con título, fecha y lugar.',
        decision: 'aceptar',
        justificacion: 'Acepto la variante 3 sin cambios de estructura: cumple la jerarquía y la legibilidad a 5 m que pide el brief.',
        competencia: 'iteracion|Integrar IA y herramientas profesionales'
      }
    ]
  }
};
