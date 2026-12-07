import { TopoCelular } from '../componentes/Topo'

/** Telas que ainda vão ser construídas nas próximas etapas. */
export function EmBreve({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="pagina">
      <TopoCelular />
      <div className="topo">
        <h1 className="h1">{titulo}</h1>
        <span className="selo">Em breve</span>
      </div>
      <section className="cartao">
        <p className="apagado" style={{ margin: 0 }}>
          {texto}
        </p>
      </section>
    </div>
  )
}
