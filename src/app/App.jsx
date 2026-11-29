import { useState } from 'react'
import { crearAsistenteService } from '../features/asistente/model/asistenteService.js'
import { AsistentePage } from '../features/asistente/ui/AsistentePage.jsx'
import { crearBusquedaService } from '../features/buscador/model/busquedaService.js'
import { BuscadorPage } from '../features/buscador/ui/BuscadorPage.jsx'
import { crearDestinoService } from '../features/destinos/model/destinoService.js'
import { crearGuiaService } from '../features/guias/model/guiaService.js'
import { DestinosPage } from '../features/destinos/ui/DestinosPage.jsx'
import { crearReservaService } from '../features/reservas/model/reservaService.js'
import { ReservasPage } from '../features/reservas/ui/ReservasPage.jsx'
import { busquedaApi } from '../infrastructure/http/busquedaApi.js'
import { destinoApi } from '../infrastructure/http/destinoApi.js'
import { guiaApi } from '../infrastructure/http/guiaApi.js'
import { ragApi } from '../infrastructure/http/ragApi.js'
import { reservaApi } from '../infrastructure/http/reservaApi.js'
import { Shell } from '../shared/ui/Shell.jsx'
import '../shared/ui/Shell.css'
import { Inicio } from './Inicio.jsx'

const destinoService = crearDestinoService(destinoApi)
const guiaService = crearGuiaService(guiaApi)
const reservaService = crearReservaService(reservaApi)
const asistenteService = crearAsistenteService(ragApi)
const USUARIO_DEMO = '6b0c5ca462b5e2cb5e9e39d0'
const busquedaService = crearBusquedaService(busquedaApi)

export default function App() {
  const [seccion, setSeccion] = useState('inicio')

  return (
    <Shell seccion={seccion} onNavigate={setSeccion}>
      {seccion === 'inicio' && <Inicio />}
      {seccion === 'destinos' && (
        <DestinosPage listar={destinoService.listar} listarGuias={guiaService.listar} />
      )}
      {seccion === 'reservas' && <ReservasPage listar={reservaService.listar} />}
      {seccion === 'asistente' && (
        <AsistentePage
          preguntar={asistenteService.preguntar}
          listarHistorial={asistenteService.historial}
          usuarioInicial={USUARIO_DEMO}
        />
      )}
      {seccion === 'buscador' && <BuscadorPage buscar={busquedaService.buscar} />}
    </Shell>
  )
}
