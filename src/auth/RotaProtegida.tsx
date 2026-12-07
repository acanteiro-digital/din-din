import type { ReactNode } from 'react'
import { firebaseConfigurado } from '../firebase'
import { useAuth } from './contexto'
import { Entrar } from '../telas/Entrar'

/** Mostra o conteúdo só para quem está logado; senão, a tela de entrar. */
export function RotaProtegida({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useAuth()

  if (!firebaseConfigurado) {
    return (
      <main className="pagina centro">
        <section className="cartao">
          <h2>Falta configurar o Firebase</h2>
          <p className="dica">Preencha src/firebase-config.ts com as chaves do app Web do projeto.</p>
        </section>
      </main>
    )
  }

  if (carregando) {
    return (
      <main className="pagina centro" aria-busy="true">
        <p className="apagado">Carregando…</p>
      </main>
    )
  }

  return usuario ? <>{children}</> : <Entrar />
}
