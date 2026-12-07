import { useAuth } from '../auth/contexto'
import { LogoGoogle } from '../componentes/BotaoGoogle'

export function Entrar() {
  const { entrar, erro } = useAuth()

  return (
    <main className="pagina centro tela-entrar">
      <div className="pilha" style={{ gap: 20 }}>
        <div className="logo" aria-hidden="true">D</div>
        <h1 className="heroi">DinDin</h1>
        <p className="lead">Despesas e receitas da casa, num lugar só.</p>
      </div>
      <div className="cresce" />
      <div className="pilha" style={{ gap: 14 }}>
        <p className="lead base">Entre com a conta Google que o administrador liberou.</p>
        <button type="button" className="botao" onClick={entrar}>
          <LogoGoogle />
          Entrar com Google
        </button>
        {erro && (
          <p role="alert" className="erro">
            {erro}
          </p>
        )}
      </div>
    </main>
  )
}
