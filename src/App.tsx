import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './componentes/Layout'
import { useAcesso } from './dados/contexto'
import { EmBreve } from './telas/EmBreve'
import { Inicio } from './telas/Inicio'
import { NovoLancamento } from './telas/NovoLancamento'
import { Pessoas } from './telas/Pessoas'
import { SemAcesso } from './telas/SemAcesso'

function App() {
  const { carregando, acesso } = useAcesso()

  if (carregando) {
    return (
      <main className="pagina centro" aria-busy="true">
        <p className="apagado">Conferindo seu acesso…</p>
      </main>
    )
  }

  // Entrou com Google, mas o e-mail não foi liberado por um administrador.
  if (!acesso) return <SemAcesso />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="orcamento" element={<EmBreve titulo="Orçamento" texto="Limite por categoria e quanto sobra no mês. Chega numa próxima etapa." />} />
        <Route path="fixos" element={<EmBreve titulo="Fixos e parcelas" texto="Contas que se repetem todo mês e parcelas do cartão. Chega numa próxima etapa." />} />
        <Route path="pessoas" element={<Pessoas />} />
      </Route>
      <Route path="novo" element={<NovoLancamento />} />
      <Route path="editar/:id" element={<NovoLancamento key="editar" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
