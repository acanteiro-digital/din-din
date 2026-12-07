import { useAuth } from '../auth/contexto'
import { Icone } from '../componentes/Icone'

/** Entrou com Google, mas o e-mail não está em acessos/{email}. */
export function SemAcesso() {
  const { usuario, sair } = useAuth()

  return (
    <main className="pagina centro tela-entrar">
      <div className="pilha" style={{ gap: 16 }}>
        <div className="logo cadeado">
          <Icone nome="cadeado" tamanho={26} />
        </div>
        <h1 className="heroi pequeno">Acesso não liberado</h1>
        <p className="lead base">
          O e-mail <b>{usuario?.email}</b> ainda não está na lista. Peça ao administrador para liberar esse e-mail em
          “Pessoas e acessos” e entre de novo.
        </p>
      </div>
      <div className="cresce" />
      <button type="button" className="botao secundario" onClick={sair}>
        Entrar com outra conta
      </button>
    </main>
  )
}
