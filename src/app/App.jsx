import { useState } from 'react'
import { crearDestinoService } from '../features/destinos/model/destinoService.js'
import { DestinosPage } from '../features/destinos/ui/DestinosPage.jsx'
import { crearReservaService } from '../features/reservas/model/reservaService.js'
import { ReservasPage } from '../features/reservas/ui/ReservasPage.jsx'
import { destinoApi } from '../infrastructure/http/destinoApi.js'
import { reservaApi } from '../infrastructure/http/reservaApi.js'
import { Shell } from '../shared/ui/Shell.jsx'
import '../shared/ui/Shell.css'
import { Inicio } from './Inicio.jsx'

const destinoService = crearDestinoService(destinoApi)
const reservaService = crearReservaService(reservaApi)

export default function App() {
  const [seccion, setSeccion] = useState('inicio')

  return (
    <Shell seccion={seccion} onNavigate={setSeccion}>
      {seccion === 'inicio' && <Inicio />}
      {seccion === 'destinos' && <DestinosPage listar={destinoService.listar} />}
      {seccion === 'reservas' && <ReservasPage listar={reservaService.listar} />}
    </Shell>
  )
}
