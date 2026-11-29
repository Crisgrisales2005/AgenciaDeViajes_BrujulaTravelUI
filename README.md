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

El menú abre Inicio, Destinos, Reservas, Asistente y Buscador.

Destinos carga la lista al entrar y pone las fotos de cada destino en una fila, con la descripción debajo. El asistente envía la pregunta y, si hay un id de usuario, la guarda en su historial. Al entrar muestra esas consultas de la más reciente a la más antigua, con la fecha y la respuesta. El buscador deja elegir texto a texto, texto a imagen e imagen a imagen. La búsqueda que parte de una foto muestra la vista previa antes de enviarla. Si el backend no responde, la pantalla avisa y sigue en pie.

Las pruebas están en `npm test`.

## Cómo viaja un dato

1. La pantalla (`features/.../ui`) pide una acción, por ejemplo `listar()`.
2. El caso de uso (`features/.../model`) aplica la regla y llama al puerto.
3. El adaptador (`infrastructure/http`) arma el `fetch` con la ruta de `endpoints.js`.
4. El backend responde. El adaptador devuelve datos y la pantalla los pinta.

`src/app` es el único sitio que junta la pantalla con el adaptador real.

## Carpetas

### `src/app/`

Arranque de la interfaz: qué pantalla se muestra y qué adaptador recibe cada caso de uso.

**Qué poner:** composición de pantallas, navegación y el cableado `crearDestinoService(destinoApi)`.

**Qué no poner:** `fetch`, URLs, consultas a MongoDB, reglas de negocio ni componentes reutilizables de botón o layout.

### `src/features/destinos/` y `src/features/reservas/`

Un recurso de la agencia por carpeta. Destinos no importa archivos internos de reservas.

#### `ui/`

**Qué poner:** páginas y componentes de esa feature. Reciben funciones ya preparadas (`listar`) y pintan el resultado.

**Qué no poner:** `fetch`, `ENDPOINTS`, la URL del backend, acceso a base de datos ni reglas como “una reserva sin fecha no se envía”.

#### `model/`

**Qué poner:** casos de uso y reglas de esa feature. Validar datos, normalizar la respuesta y decidir el mensaje cuando el backend falla.

**Qué no poner:** JSX, CSS, rutas HTTP ni detalles de MongoDB.

#### `ports.js`

**Qué poner:** el contrato que el caso de uso necesita (`listar`, `obtener`) y la comprobación de que el adaptador lo cumple.

**Qué no poner:** la implementación HTTP, las rutas `/api/...` ni componentes.

### `src/shared/ui/`

**Qué poner:** layout, navegación y piezas visuales que sirven en cualquier pantalla y no conocen el negocio.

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

#### `destinoApi.js` y `reservaApi.js`

**Qué poner:** el adaptador que implementa el puerto. Traduce `listar()` en `GET` sobre `ENDPOINTS` y devuelve el JSON.

**Qué no poner:** JSX, validaciones de formulario ni el servidor. Aquí no se declaran ni se exponen endpoints; solo se llaman.

## Dónde se exponen los endpoints

En `AgenciaDeViajes_BrujulaTravelDev`. Allí una ruta como `GET /api/destinos` recibe la petición, llama al caso de uso y responde JSON. Esta interfaz guarda la misma ruta en `endpoints.js` para saber a dónde llamar.

Si el backend cambia `/api/destinos` por otra ruta, se actualiza `endpoints.js` y el adaptador. Las pantallas y los casos de uso siguen igual.
