import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/contexto'
import { useAcesso } from '../dados/contexto'
import { Icone, type NomeIcone } from './Icone'

const ABAS: { para: string; rotulo: string; icone: NomeIcone }[] = [
  { para: '/', rotulo: 'Início', icone: 'inicio' },
  { para: '/orcamento', rotulo: 'Orçamento', icone: 'orcamento' },
  { para: '/fixos', rotulo: 'Fixos', icone: 'fixos' },
]

/**
 * Moldura das telas principais. É um código só para os dois tamanhos;
 * o CSS (index.css, "Layout") decide a cara:
 * - celular (até 899px): barra de abas embaixo e botão "+ Lançar" flutuante;
 * - computador (900px ou mais): menu lateral fixo à esquerda, com o botão no menu.
 */
export function Layout() {
  const { usuario, sair } = useAuth()
  const { acesso } = useAcesso()
  // No celular o botão flutuante só aparece no Início (como no protótipo), para não cobrir botões de outras telas.
  const noInicio = useLocation().pathname === '/'
  const nome = usuario?.displayName?.split(' ')[0] ?? usuario?.email ?? ''

  return (
    <div className="app">
      <aside className="lateral" aria-label="Menu">
        <Link to="/" className="marca">
          <span className="logo-mini" aria-hidden="true">D</span>
          DinDin
        </Link>
        <Link to="/novo" className="botao lateral-lancar">
          + Lançar
        </Link>
        <nav className="menu" aria-label="Principal">
          {ABAS.map((a) => (
            <NavLink key={a.para} to={a.para} end className="menu-item">
              <Icone nome={a.icone} />
              {a.rotulo}
            </NavLink>
          ))}
          {acesso && (
            <NavLink to="/pessoas" className="menu-item so-computador">
              <Icone nome="pessoas" />
              {acesso.papel === 'admin' ? 'Pessoas' : 'Conta'}
            </NavLink>
          )}
        </nav>
        <div className="lateral-conta">
          <span className="avatar" aria-hidden="true">
            {nome.charAt(0).toUpperCase()}
          </span>
          <span className="lateral-nome">{nome}</span>
          <button type="button" className="botao-icone" onClick={sair} aria-label="Sair">
            <Icone nome="sair" />
          </button>
        </div>
      </aside>

      <main className="conteudo">
        <Outlet />
      </main>

      {noInicio && (
        <Link to="/novo" className="fab">
          + Lançar
        </Link>
      )}
    </div>
  )
}
