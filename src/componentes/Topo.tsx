import { Link } from 'react-router'
import { useAuth } from '../auth/contexto'
import { Icone } from './Icone'

/** Topo das telas no celular: marca e avatar (abre a conta). No computador some (o menu lateral já mostra). */
export function TopoCelular() {
  const { usuario } = useAuth()
  const inicial = (usuario?.displayName ?? usuario?.email ?? '?').charAt(0).toUpperCase()
  return (
    <div className="topo so-celular">
      <span className="marca">DinDin</span>
      <Link to="/pessoas" className="avatar" aria-label="Conta e pessoas">
        {inicial}
      </Link>
    </div>
  )
}

/** Título com botão de voltar, para telas internas. */
export function Titulo({ texto, voltar = '/' }: { texto: string; voltar?: string }) {
  return (
    <div className="titulo">
      <Link to={voltar} className="voltar" aria-label="Voltar">
        <Icone nome="voltar" />
      </Link>
      <h1 className="h1">{texto}</h1>
    </div>
  )
}
