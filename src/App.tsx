import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './componentes/Layout'
import { useAcesso } from './dados/contexto'
import { EditarOrcamento } from './telas/EditarOrcamento'
import { Fixos } from './telas/Fixos'
import { FormFixo } from './telas/FormFixo'
import { Inicio } from './telas/Inicio'
import { Orcamento } from './telas/Orcamento'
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
        <Route path="orcamento" element={<Orcamento />} />
        <Route path="fixos" element={<Fixos />} />
        <Route path="pessoas" element={<Pessoas />} />
      </Route>
      <Route path="orcamento/editar" element={<EditarOrcamento />} />
      <Route path="fixos/novo" element={<FormFixo key="fixo-novo" tipo="fixo" />} />
      <Route path="fixos/:id" element={<FormFixo key="fixo" tipo="fixo" />} />
      <Route path="parcelas/novo" element={<FormFixo key="parcela-nova" tipo="parcela" />} />
      <Route path="parcelas/:id" element={<FormFixo key="parcela" tipo="parcela" />} />
      <Route path="novo" element={<NovoLancamento />} />
      <Route path="editar/:id" element={<NovoLancamento key="editar" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
