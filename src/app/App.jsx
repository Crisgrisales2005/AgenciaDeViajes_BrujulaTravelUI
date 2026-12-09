import { useEffect, useRef } from 'react'
import { crearAgenteService } from '../features/agentes/model/agenteService.js'
import { AgentePage } from '../features/agentes/ui/AgentePage.jsx'
import { AgentesPage } from '../features/agentes/ui/AgentesPage.jsx'
import { NombreAgente } from '../features/agentes/ui/NombreAgente.jsx'
import { crearAsistenteService } from '../features/asistente/model/asistenteService.js'
import { AsistentePage } from '../features/asistente/ui/AsistentePage.jsx'
import { Consultas } from '../features/asistente/ui/Consultas.jsx'
import { crearBusquedaService } from '../features/buscador/model/busquedaService.js'
import { BuscadorPage } from '../features/buscador/ui/BuscadorPage.jsx'
import { CuentaPage } from '../features/cuenta/ui/CuentaPage.jsx'
import { crearDestinoService } from '../features/destinos/model/destinoService.js'
import { DestinosPage } from '../features/destinos/ui/DestinosPage.jsx'
import { FotosPage } from '../features/fotos/ui/FotosPage.jsx'
import { crearGuiaService } from '../features/guias/model/guiaService.js'
import { GuiaPage } from '../features/guias/ui/GuiaPage.jsx'
import { GuiasPage } from '../features/guias/ui/GuiasPage.jsx'
import { crearIncidenteService } from '../features/incidentes/model/incidenteService.js'
import { IncidentesPage, ListaIncidentes } from '../features/incidentes/ui/IncidentesPage.jsx'
import { crearPaqueteService } from '../features/paquetes/model/paqueteService.js'
import { PaquetePage } from '../features/paquetes/ui/PaquetePage.jsx'
import { crearResenaService } from '../features/resenas/model/resenaService.js'
import { ResenasDestino } from '../features/resenas/ui/ResenasDestino.jsx'
import { crearReservaService } from '../features/reservas/model/reservaService.js'
import { ListaReservas, ReservasPage } from '../features/reservas/ui/ReservasPage.jsx'
import { agenteApi } from '../infrastructure/http/agenteApi.js'
import { busquedaApi } from '../infrastructure/http/busquedaApi.js'
import { destinoApi } from '../infrastructure/http/destinoApi.js'
import { guiaApi } from '../infrastructure/http/guiaApi.js'
import { incidenteApi } from '../infrastructure/http/incidenteApi.js'
import { paqueteApi } from '../infrastructure/http/paqueteApi.js'
import { ragApi } from '../infrastructure/http/ragApi.js'
import { resenaApi } from '../infrastructure/http/resenaApi.js'
import { reservaApi } from '../infrastructure/http/reservaApi.js'
import { Vacio } from '../shared/ui/Aviso.jsx'
import { Shell } from '../shared/ui/Shell.jsx'
import '../shared/ui/Shell.css'
import { Inicio } from './Inicio.jsx'
import { useNavegacion } from './navegacion.js'
import { CAMINOS, MENU, SECCIONES, rastroDe, seccionActiva, siguientesDe } from './secciones.js'

const destinoService = crearDestinoService(destinoApi)
const guiaService = crearGuiaService(guiaApi)
const reservaService = crearReservaService(reservaApi)
const paqueteService = crearPaqueteService(paqueteApi)
const resenaService = crearResenaService(resenaApi)
const incidenteService = crearIncidenteService(incidenteApi)
const asistenteService = crearAsistenteService(ragApi)
const busquedaService = crearBusquedaService(busquedaApi)
const agenteService = crearAgenteService(agenteApi)

// No hay inicio de sesión: «Mi cuenta» es la del cliente de demostración. El identificador
// solo se usa para pedir datos; nunca se muestra.
const USUARIO_DEMO = 'f2a01b31016a5ea651516456'

const PANTALLAS = new Set([
  'inicio',
  'destinos',
  'guias',
  'guia',
  'fotos',
  'buscador',
  'asistente',
  'reservas',
  'paquete',
  'cuenta',
  'incidentes',
  'agentes',
  'agente',
])

export default function App() {
  const { ruta, ir, volver } = useNavegacion()
  const { seccion, params } = ruta
  const cuentaId = params.usuarioId || USUARIO_DEMO
  const deCliente = cuentaId !== USUARIO_DEMO

  // Al cambiar de pantalla el foco pasa al contenido y la página vuelve arriba.
  const primeraVez = useRef(true)
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false
      return
    }
    document.documentElement.scrollTop = 0
    document.getElementById('contenido')?.focus({ preventScroll: true })
  }, [ruta])

  // Los caminos entre secciones. Cada uno usa un identificador que el backend ya entregó.
  const verDestino = (destinoId) => ir('destinos', { destinoId })
  const verGuia = (guiaId) => ir('guia', { guiaId })
  const verPaquete = (paqueteId) => ir('paquete', { paqueteId })
  const verReserva = (reservaId) => ir('reservas', { reservaId })
  const verCuenta = (usuarioId) => ir('cuenta', { usuarioId })
  const verAgente = (agenteId) => ir('agente', { agenteId })
  const renderAgente = (agenteId) => (
    <NombreAgente agenteId={agenteId} listar={agenteService.listar} onAbrir={verAgente} />
  )

  return (
    <Shell
      seccion={seccionActiva(ruta)}
      secciones={MENU}
      rastro={rastroDe(ruta, seccion === 'cuenta' && deCliente ? 'Cuenta del cliente' : '')}
      siguientes={siguientesDe(ruta)}
      onNavigate={ir}
      onVolver={volver}
    >
      {seccion === 'inicio' && <Inicio secciones={SECCIONES} caminos={CAMINOS} onNavigate={ir} />}

      {seccion === 'destinos' && (
        <DestinosPage
          key={params.destinoId ?? 'todos'}
          listar={destinoService.listar}
          listarGuias={guiaService.listar}
          destinoId={params.destinoId}
          onVerGuias={(destino) => ir('guias', { destinoId: destino.id })}
          onVerFotos={(destino) => ir('fotos', { destinoId: destino.id })}
          onVerTodos={() => ir('destinos')}
          renderResenas={(destino) => (
            <ResenasDestino destinoId={destino.id} nombre={destino.nombre} listar={resenaService.listarPorDestino} />
          )}
        />
      )}

      {seccion === 'guias' && (
        <GuiasPage
          key={params.destinoId ?? 'todas'}
          listar={guiaService.listarTodas}
          destinoId={params.destinoId}
          onAbrir={verGuia}
          onVerDestino={verDestino}
        />
      )}

      {seccion === 'guia' && (
        <GuiaPage
          key={params.guiaId ?? `${params.titulo}|${params.destinoNombre}`}
          guiaId={params.guiaId}
          titulo={params.titulo}
          destinoNombre={params.destinoNombre}
          obtener={guiaService.obtener}
          obtenerPorTitulo={guiaService.obtenerPorTitulo}
          onVerDestino={verDestino}
          onVerFotos={(guia) => ir('fotos', { guiaId: guia.id })}
        />
      )}

      {seccion === 'fotos' && (
        <FotosPage
          key={params.destinoId ?? params.guiaId ?? params.fotoUrl ?? 'todas'}
          listarGuias={guiaService.listar}
          destinoId={params.destinoId}
          guiaId={params.guiaId}
          fotoUrl={params.fotoUrl}
          onVerGuia={verGuia}
          onVerDestino={verDestino}
          onVerTodas={() => ir('fotos')}
        />
      )}

      {seccion === 'buscador' && (
        <BuscadorPage
          buscar={busquedaService.buscar}
          onVerGuia={verGuia}
          onVerDestino={verDestino}
          onVerFoto={(fotoUrl) => ir('fotos', { fotoUrl })}
        />
      )}

      {seccion === 'asistente' && (
        <AsistentePage
          preguntar={asistenteService.preguntar}
          listarHistorial={asistenteService.historial}
          usuarioId={USUARIO_DEMO}
          onVerFuente={(fuente) => ir('guia', { titulo: fuente.guia, destinoNombre: fuente.destino })}
        />
      )}

      {seccion === 'reservas' && (
        <ReservasPage
          key={params.reservaId ?? 'todas'}
          listar={reservaService.listar}
          obtener={reservaService.obtener}
          reservaId={params.reservaId}
          onVerPaquete={verPaquete}
          onVerCuenta={verCuenta}
          onVerTodas={() => ir('reservas')}
          renderAgente={renderAgente}
        />
      )}

      {seccion === 'paquete' && (
        <PaquetePage
          key={params.paqueteId}
          paqueteId={params.paqueteId}
          obtener={paqueteService.obtener}
          onVerDestino={verDestino}
        />
      )}

      {seccion === 'cuenta' && (
        <CuentaPage
          key={cuentaId}
          deCliente={deCliente}
          reservas={
            <ListaReservas
              listar={reservaService.listarPorUsuario}
              usuarioId={cuentaId}
              vacio={deCliente ? 'Este cliente todavía no tiene reservas.' : 'Todavía no tienes reservas.'}
              onVerPaquete={verPaquete}
              renderAgente={renderAgente}
            />
          }
          incidentes={
            <ListaIncidentes
              listar={incidenteService.listarPorUsuario}
              usuarioId={cuentaId}
              vacio={deCliente ? 'Este cliente no ha reportado incidentes.' : 'No has reportado incidentes.'}
              onVerReserva={verReserva}
              renderAgente={renderAgente}
            />
          }
          consultas={
            <>
              <Consultas listar={asistenteService.historial} usuarioId={cuentaId} />
              {deCliente ? null : (
                <p className="acciones">
                  <button type="button" className="camino" onClick={() => ir('asistente')}>
                    Preguntar al asistente
                  </button>
                </p>
              )}
            </>
          }
        />
      )}

      {seccion === 'incidentes' && (
        <IncidentesPage
          key={cuentaId}
          listar={incidenteService.listarPorUsuario}
          usuarioId={cuentaId}
          deCliente={deCliente}
          onVerReserva={verReserva}
          renderAgente={renderAgente}
        />
      )}

      {seccion === 'agentes' && <AgentesPage listar={agenteService.listar} onAbrir={verAgente} />}

      {seccion === 'agente' && (
        <AgentePage
          key={params.agenteId}
          agenteId={params.agenteId}
          listar={agenteService.listar}
          listarSoluciones={agenteService.soluciones}
          onVerReserva={verReserva}
        />
      )}

      {PANTALLAS.has(seccion) ? null : (
        <section className="pagina">
          <h1>Esta página no existe</h1>
          <Vacio>Vuelve a Inicio para elegir una sección.</Vacio>
        </section>
      )}
    </Shell>
  )
}
