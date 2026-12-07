import { useEffect, useState } from 'react'

// Enlace al agente con su nombre. Las reservas y los incidentes solo traen su identificador:
// el nombre se busca en la lista de agentes. Mientras llega (o si falla) el enlace dice «Ver el agente».
export function NombreAgente({ agenteId, listar, onAbrir }) {
  const [nombre, setNombre] = useState('')

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await listar()
      if (!activo) return
      setNombre(resultado.items.find((agente) => agente.id === agenteId)?.nombre ?? '')
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, agenteId])

  return (
    <button type="button" className="camino" onClick={() => onAbrir(agenteId)}>
      {nombre ? `Agente: ${nombre}` : 'Ver el agente'}
    </button>
  )
}
