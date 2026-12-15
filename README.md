# Trazo · prototipo web v0.1

Versión digital del proyecto *Incremento de las capacidades de los estudiantes de la División CyAD mediante un perfil curricular con orientación en Inteligencia Artificial* (UAM Azcapotzalco). Interacción y estilo visual tomados de la plantilla riso de 8B: dos tintas planas, medios tonos en CSS y escenas ligadas al scroll.

## Cómo abrirlo

Doble clic en `index.html` (Chrome, Edge o Safari recientes). No necesita instalación ni servidor. Las fuentes y dos fotos se cargan de internet; sin conexión, la página sigue funcionando con fuentes de sistema.

## Secciones

| # | Ancla | Qué es | Movimiento |
|---|---|---|---|
| — | encabezado | Navegación y **cuenta**: crear cuenta, iniciar sesión, ver datos y código de investigación | — |
| 01 | `#inicio` | Apertura: «La IA propone, tú decides.» y panel con el hallazgo de Ramírez Islas (2026) | Tambores que imprimen el panel |
| 02 | `#recorrido` | Las cuatro secciones como estaciones, más el regreso de la evidencia | Vía horizontal fija |
| 03 | `#dimensiones` | Agencia, Transparencia, Ética, Iteración sobre el plano automatización × control humano | Placas que entran en registro |
| 04 | `#proyecto` | Problema, OE1–OE5, pregunta de investigación y los tres vacíos | — |
| 05 | `#competencias` | **Sección 1.** Autodiagnóstico (12 ítems + caso) con botón Enviar; perfil con radar, descripción, semáforo y ruta; se guarda en la cuenta como pre/post-test y se descarga | — |
| 06 | `#herramientas` | **Sección 2.** Catálogo con filtro por fase; ficha con enlace a la herramienta y tutorial | Carriles tipo pistón |
| 07 | `#bitacora` | **Sección 3.** Registro de entradas, imagen con detección C2PA, línea de tiempo, indicadores, ficha de atribución (copiar y descargar con la línea de tiempo) | — |
| 08 | `#toolkit` | **Sección 4.** Componentes del toolkit, explicación de la escala AIAS y de Open Badges | — |
| 09 | `#cronograma` | Cuatro fases en 12 meses + congresos 2027 | Tambor que entinta cada fase |
| 10 | `#bibliografia` | Bibliografía en APA 7 | Nombres que se desplazan con fantasma rosa |
| 11 | `#participa` | Perfiles de usuario, responsables y formulario (aún no envía) | Tambores al pie |

## Cambiar el nombre de la plataforma

1. `js/datos.js` → `marca: { nombre: 'Trazo', version: '0.1' }`: actualiza la ficha de atribución, las descargas y la cuenta.
2. `index.html`: busca `trazo` / `Trazo` (título, marca del encabezado, menú, apertura, ventana de cuenta y pie). En el pie, `--len` es el número de letras del nombre.

## Dónde se edita

- `js/datos.js`: **todo el contenido de borrador**: dimensiones, ítems, descripciones de perfil (arquetipos), lectura del caso, niveles AIAS, fichas y enlaces de herramientas (`sitio`, y `tutorial` si el equipo cura uno; si no, se abre una búsqueda de tutoriales en español) y bitácora de ejemplo.
- `css/estudio.css`: tintas en `:root` (`--color-1` ultramar, `--color-2` rosa).
- `index.html`: textos de cada sección y la bibliografía.
- `js/app.js`: cuenta, autodiagnóstico, catálogo, bitácora y descargas.
- `js/motion.js`: kit de movimiento de la plantilla.

## Datos

Prototipo sin servidor: cuentas, perfiles y bitácoras se guardan en `localStorage` del navegador. La contraseña se guarda como huella SHA-256 con sal, pero esto **no** es seguridad real: la versión institucional debe usar el servidor y la autenticación de la UAM.

## Créditos

Plantilla visual: 8B, licencia MIT (`LICENSE-plantilla-8B`, que debe acompañar siempre al sitio; el crédito también está en el comentario inicial de `index.html`). Fotos: Unsplash (ver `CREDITOS.md`). Fuentes: Gabarito y Rethink Sans (OFL).
