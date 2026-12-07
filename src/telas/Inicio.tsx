import { useState } from 'react'
import { Link } from 'react-router'
import { TopoCelular } from '../componentes/Topo'
import { chaveMes, mudarMes, nomeMes, rotuloMes } from '../lib/mes'

export function Inicio() {
  const [mes, setMes] = useState(() => chaveMes(new Date()))

  return (
    <div className="pagina">
      <TopoCelular />
      <div className="barra-mes">
        <button type="button" onClick={() => setMes(mudarMes(mes, -1))} aria-label="Mês anterior">
          ‹
        </button>
        <span>{rotuloMes(mes)}</span>
        <button type="button" onClick={() => setMes(mudarMes(mes, 1))} aria-label="Próximo mês">
          ›
        </button>
      </div>

      <div className="grade">
        <section className="cartao">
          <p className="sobretitulo">Gastos em {nomeMes(mes)}</p>
          <p className="grande num">R$ 0,00</p>
          <p className="dica">Lance as receitas do mês para ver quanto já saiu.</p>
          <dl className="kv">
            <div>
              <dt>Entrou</dt>
              <dd className="entra num">R$ 0,00</dd>
            </div>
            <div>
              <dt>Saldo</dt>
              <dd className="num">R$ 0,00</dd>
            </div>
          </dl>
        </section>

        <section className="cartao">
          <h2>Nenhum lançamento em {nomeMes(mes)}</h2>
          <p className="apagado" style={{ margin: '6px 0 14px', maxWidth: '46ch' }}>
            Lance cada gasto assim que acontecer: valor, categoria, forma de pagamento e uma descrição curta. Aqui aparece
            para onde o dinheiro foi.
          </p>
          <Link to="/novo" className="botao pequeno">
            Lançar o primeiro
          </Link>
        </section>
      </div>
    </div>
  )
}
