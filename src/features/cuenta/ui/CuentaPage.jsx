import './CuentaPage.css'

// La cuenta reúne lo que el backend entrega de un cliente: sus reservas, sus incidentes y sus
// consultas al asistente. Cada bloque lo compone App con la pantalla de su propia carpeta.
// deCliente: es la cuenta de otro cliente, a la que se llegó desde una de sus reservas.
export function CuentaPage({ deCliente = false, reservas, incidentes, consultas }) {
  return (
    <section className="pagina cuenta">
      <h1>{deCliente ? 'Cuenta del cliente' : 'Mi cuenta'}</h1>
      <p className="pagina__entrada">
        {deCliente
          ? 'Las reservas, los incidentes y las consultas al asistente de este cliente.'
          : 'Tus reservas, tus incidentes y lo que le has preguntado al asistente.'}
      </p>
      {reservas ? (
        <section className="pagina__bloque" aria-labelledby="cuenta-reservas">
          <h2 id="cuenta-reservas">{deCliente ? 'Reservas' : 'Mis reservas'}</h2>
          {reservas}
        </section>
      ) : null}
      {incidentes ? (
        <section className="pagina__bloque" aria-labelledby="cuenta-incidentes">
          <h2 id="cuenta-incidentes">{deCliente ? 'Incidentes' : 'Mis incidentes'}</h2>
          {incidentes}
        </section>
      ) : null}
      {consultas ? (
        <section className="pagina__bloque" aria-labelledby="cuenta-consultas">
          <h2 id="cuenta-consultas">{deCliente ? 'Consultas al asistente' : 'Mis consultas al asistente'}</h2>
          {consultas}
        </section>
      ) : null}
    </section>
  )
}
