# Brújula Travel — interfaz

Frontend en React (Vite). Esta carpeta consume la API. Los endpoints los publica el otro repositorio, `AgenciaDeViajes_BrujulaTravelDev`.

La base de la API es `VITE_API_URL` en `.env`. Copia `.env.example` si aún no tienes ese archivo.

## Arranque

```bash
npm install
npm run dev
```

La app queda en `http://localhost:5173`.

## Pantallas

Inicio muestra solo la marca y el mapa de secciones; no pide datos al backend. Cada tarjeta abre una sección y las líneas son los caminos que existen entre ellas. En móvil las tarjetas van en una columna y cada una dice a dónde lleva.

| Sección | Qué muestra | Lleva a |
|---|---|---|
| Destinos | Región y país, descripción, promedio y reseñas (de cinco en cinco), fotos con crédito | Guías del destino · Fotos del destino |
| Guías | Lista por destino. Al abrir una: texto, idioma, fecha, etiquetas, fotos y fuente con su licencia | Destino de la guía · Fotos de la guía |
| Fotos | Galería de las fotos de las guías, con pie, autor y licencia | Guía de la foto · Destino |
| Buscador | Texto en las guías, fotos por descripción y fotos parecidas a una foto | Guía del resultado · Destino · Fotos |
| Asistente | Pregunta, respuesta y guías citadas. Últimas consultas | Guía citada y sus fotos · Mi cuenta |
| Reservas | Paquete, fecha de viaje, estado, pasajeros, total, saldo y pagos | Paquete · Cuenta del cliente · Agente |
| Paquete | Duración, precio, cupos, itinerario por día, transportes y nombre de los hoteles | Cada destino del paquete |
| Mi cuenta | Reservas, incidentes y consultas al asistente de la cuenta | Reservas · Incidentes · Asistente |
| Incidentes | Tipo, fecha, prioridad, estado y solución | Reserva del incidente · Agente que lo resolvió |
| Agentes | Código, ventas y total vendido. Al abrir uno: los incidentes que resolvió | Reserva de cada incidente |

Paquetes no tiene listado: su tarjeta de Inicio abre Reservas, y desde una reserva se abre el paquete. Hoteles y Proveedores no tienen pantalla porque el backend no publica una ruta para ellos; el nombre del hotel se ve dentro del paquete.

No hay inicio de sesión. «Mi cuenta» es la del cliente de demostración (`USUARIO_DEMO` en `src/app/App.jsx`); a la cuenta de otro cliente se llega desde una de sus reservas.

Todas las pantallas menos Inicio tienen la cabecera con el menú, un rastro con «Volver» y, al final, los caminos que salen de esa sección. Cada vista tiene estado de carga, estado vacío y mensaje de error; los listados ofrecen «Reintentar».

### Navegación

No hay librería de rutas. `src/app/navegacion.js` guarda la ruta en el historial del navegador, así que funcionan «Volver», el botón Atrás y recargar la página. La dirección solo lleva el nombre de la sección (`#/reservas`); los identificadores viajan en el estado del historial.

El mapa de secciones y sus caminos está en `src/app/secciones.js`. Inicio lo dibuja, el menú lo lista y el pie de cada pantalla lo usa. Para añadir una sección se registra ahí y se monta su pantalla en `src/app/App.jsx`.

### Lo que la interfaz no muestra

Es una web para clientes. Los identificadores de MongoDB sirven para navegar y nunca aparecen como texto. Tampoco aparecen términos del modelo de datos (fragmentos, vectores, colecciones) ni campos que el backend no entregue.

Las pruebas están en `npm test`. La revisión automática (`.github/workflows/ui.yml`) ejecuta `npm run lint`, `npm test` y `npm run build` en cada Pull Request hacia `main`.

## Marca

Los colores y las fuentes son variables CSS en `src/index.css`. Las piezas comunes (botones, tarjetas, estados, avisos, formularios, fotos) están en `src/shared/ui/`.

### Paleta

Predomina el verde: Inicio y la cabecera son Selva y las páginas son Niebla. El amarillo se usa poco.

| Variable | Valor | Uso |
|---|---|---|
| `--selva` | `#0B4534` | Fondo de Inicio y de la cabecera; títulos |
| `--esmeralda` | `#0B6B4F` | Verde principal: botones, enlaces, elemento activo |
| `--helecho` | `#3FA77A` | Subrayado de los caminos y detalles |
| `--brote` | `#A9E0C3` | Texto y caminos sobre Selva |
| `--niebla` | `#EDF5EF` | Fondo de las páginas |
| `--papel` | `#FFFFFF` | Tarjetas y campos de formulario |
| `--bruma` | `#D5E3DA` | Bordes y separadores |
| `--liquen` | `#52645B` | Texto secundario, rótulos y créditos |
| `--tinta` | `#17261F` | Texto |
| `--guayacan` | `#F2B705` | Acento: la aguja, las estrellas, el camino resaltado. Nunca como texto sobre claro |
| `--miel` | `#8A6100` | El acento cuando es texto sobre claro |

Los estados usan un color de texto y uno de fondo: `--exito` (pagada, completada, resuelto), `--aviso` (pendiente, abierto), `--info` (confirmada) y `--error` (cancelada y errores).

### Tipografía

- **Alegreya** (700 y 800) para títulos y nombres de lugar. La región de un destino va en cursiva.
- **Alegreya Sans** (400, 500 y 700) para texto, botones y formularios. Los rótulos van en mayúsculas espaciadas.

Los archivos están en `src/assets/fuentes/` con su licencia (OFL). No se piden a otro servidor ni son un paquete de npm. Las cifras se muestran alineadas (`font-variant-numeric: lining-nums`); por eso los estilos no usan el atajo `font`, que lo restablece.

### Logo

El símbolo es un aro abierto hacia el noreste y una aguja con forma de hoja que sale por la abertura. En el nombre, la tilde de la «ú» es la misma hoja. Los dos están en `src/shared/ui/Marca.jsx` y el favicon en `public/favicon.svg`.

- Sobre verde: `<Marca sobreVerde />`. Aro y texto en Niebla, aguja en Guayacán.
- Sobre claro: `<Marca />`. Aro y texto en Selva, aguja en Guayacán.
- No se gira la aguja a otro rumbo, no se le cambia el color y no se pone el símbolo sobre una foto sin un fondo propio.

Un «camino» (el botón que lleva a otra sección) se subraya con el mismo trazo punteado del mapa de Inicio: clase `camino`.

## Cómo viaja un dato

1. La pantalla (`features/.../ui`) pide una acción, por ejemplo `listar()`.
2. El caso de uso (`features/.../model`) aplica la regla y llama al puerto.
3. El adaptador (`infrastructure/http`) arma el `fetch` con la ruta de `endpoints.js`.
4. El backend responde. El adaptador devuelve datos y la pantalla los pinta.

`src/app` es el único sitio que junta la pantalla con el adaptador real.

## Carpetas

### `src/app/`

Arranque de la interfaz: qué pantalla se muestra y qué adaptador recibe cada caso de uso.

**Qué poner:** composición de pantallas, navegación (`navegacion.js`), el mapa de secciones (`secciones.js`), Inicio y el cableado `crearDestinoService(destinoApi)`.

**Qué no poner:** `fetch`, URLs, consultas a MongoDB, reglas de negocio ni componentes reutilizables de botón o layout.

### `src/features/<recurso>/`

Un recurso de la agencia por carpeta: destinos, guías, fotos, buscador, asistente, reservas, paquetes, cuenta, incidentes, agentes y reseñas. Una carpeta no importa archivos internos de otra; cuando una pantalla muestra algo de otro recurso (las reseñas dentro de Destinos, el nombre del agente dentro de una reserva, los bloques de Mi cuenta), `src/app/App.jsx` lo compone.

#### `ui/`

**Qué poner:** páginas y componentes de esa feature, con su hoja de estilos al lado. Reciben funciones ya preparadas (`listar`) y pintan el resultado.

**Qué no poner:** `fetch`, `ENDPOINTS`, la URL del backend, acceso a base de datos ni reglas como “una reserva sin fecha no se envía”.

#### `model/`

**Qué poner:** casos de uso y reglas de esa feature. Validar datos, normalizar la respuesta y decidir el mensaje cuando el backend falla.

**Qué no poner:** JSX, CSS, rutas HTTP ni detalles de MongoDB.

#### `ports.js`

**Qué poner:** el contrato que el caso de uso necesita (`listar`, `obtener`) y la comprobación de que el adaptador lo cumple.

**Qué no poner:** la implementación HTTP, las rutas `/api/...` ni componentes.

### `src/shared/ui/`

**Qué poner:** el marco de la aplicación (`Shell`), la marca (`Marca`), los pictogramas (`Icono`) y las piezas visuales que sirven en cualquier pantalla y no conocen el negocio (`Aviso`, `Estado`, `Foto`). `src/shared/formato.js` reúne cómo se escriben fechas, dinero y cantidades.

**Qué no poner:** reglas de destinos o reservas, llamadas a la API ni texto que solo tenga sentido en una feature.

### `src/infrastructure/http/`

Única zona de la UI que habla con el backend.

#### `endpoints.js`

**Qué poner:** el catálogo de rutas que el backend ya expone. Una clave por recurso y una función cuando la URL lleva un id.

```js
DESTINOS: {
  BASE: '/api/destinos',
  BY_ID: (id) => `/api/destinos/${id}`,
}
```

**Qué no poner:** `fetch`, React, reglas de negocio ni rutas que el backend todavía no publique.

#### `client.js`

**Qué poner:** el `fetch` común: URL base, cabeceras JSON y el control de estado HTTP.

**Qué no poner:** pantallas ni decisiones de negocio.

#### `destinoApi.js`, `reservaApi.js` y los demás `*Api.js`

**Qué poner:** el adaptador que implementa el puerto. Traduce `listar()` en `GET` sobre `ENDPOINTS` y devuelve el JSON.

**Qué no poner:** JSX, validaciones de formulario ni el servidor. Aquí no se declaran ni se exponen endpoints; solo se llaman.

## Dónde se exponen los endpoints

En `AgenciaDeViajes_BrujulaTravelDev`. Allí una ruta como `GET /api/destinos` recibe la petición, llama al caso de uso y responde JSON. Esta interfaz guarda la misma ruta en `endpoints.js` para saber a dónde llamar.

Si el backend cambia `/api/destinos` por otra ruta, se actualiza `endpoints.js` y el adaptador. Las pantallas y los casos de uso siguen igual.
