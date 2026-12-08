import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/contexto'
import { TopoCelular } from '../componentes/Topo'
import { useAcesso } from '../dados/contexto'
import { escutarMes, excluirLancamento } from '../dados/lancamentos'
import { agruparDespesas, porcentagem } from '../lib/agrupar'
import { rotuloDia } from '../lib/datas'
import { formatarDinheiro } from '../lib/dinheiro'
import { chaveMes, mudarMes, nomeMes, rotuloMes } from '../lib/mes'
import type { Lancamento } from '../tipos'

const VISIVEIS = 8

function somar(lista: Lancamento[], tipo: Lancamento['tipo']) {
  return lista.filter((l) => l.tipo === tipo).reduce((total, l) => total + l.centavos, 0)
}

export function Inicio() {
  // O mês fica no endereço (?mes=2026-12): voltar e recarregar mantêm o mês escolhido.
  const [params, setParams] = useSearchParams()
  const [mesAtual] = useState(() => chaveMes(new Date()))
  const mesUrl = params.get('mes')
  const mes = mesUrl && /^\d{4}-\d{2}$/.test(mesUrl) ? mesUrl : mesAtual
  const irPara = (m: string) => setParams(m === mesAtual ? {} : { mes: m }, { replace: true })

  const [resultado, setResultado] = useState<{ mes: string; lista: Lancamento[]; erro: boolean } | null>(null)
  useEffect(
    () =>
      escutarMes(
        mes,
        (lista) => setResultado({ mes, lista, erro: false }),
        () => setResultado({ mes, lista: [], erro: true }),
      ),
    [mes],
  )
  const carregando = resultado?.mes !== mes
  const lista = carregando ? [] : resultado.lista

  const gastos = somar(lista, 'despesa')
  const entrou = somar(lista, 'receita')
  const saldo = entrou - gastos
  const pct = entrou > 0 ? Math.round((gastos / entrou) * 100) : null

  return (
    <div className="pagina">
      <TopoCelular />
      <Aviso />
      <div className="barra-mes">
        <button type="button" onClick={() => irPara(mudarMes(mes, -1))} aria-label="Mês anterior">
          ‹
        </button>
        <span>{rotuloMes(mes)}</span>
        <button type="button" onClick={() => irPara(mudarMes(mes, 1))} aria-label="Próximo mês">
          ›
        </button>
      </div>

      <div className="grade">
        <div className="coluna">
          <section className="cartao">
            <p className="sobretitulo">Gastos em {nomeMes(mes)}</p>
            <p className="grande num">{formatarDinheiro(gastos)}</p>
            {pct === null ? (
              <p className="dica">Lance as receitas do mês para ver quanto já saiu.</p>
            ) : (
              <>
                <div className="medidor" role="img" aria-label={`${pct}% do que entrou já saiu`}>
                  <span style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
                <p className="dica">{pct > 100 ? `Saiu mais do que entrou (${pct}%)` : `${pct}% do que entrou já saiu`}</p>
              </>
            )}
            <dl className="kv">
              <div>
                <dt>Entrou</dt>
                <dd className="entra num">{formatarDinheiro(entrou)}</dd>
              </div>
              <div>
                <dt>Saldo</dt>
                <dd className={`num ${saldo < 0 ? 'sai' : 'entra'}`}>
                  {saldo < 0 ? '−' : ''}
                  {formatarDinheiro(Math.abs(saldo))}
                </dd>
              </div>
            </dl>
          </section>
          {gastos > 0 && <ParaOndeFoi lista={lista} total={gastos} />}
        </div>

        {carregando ? (
          <section className="cartao" aria-busy="true">
            <p className="apagado" style={{ margin: 0 }}>
              Carregando lançamentos…
            </p>
          </section>
        ) : resultado.erro ? (
          <section className="cartao">
            <p className="erro">Não foi possível carregar os lançamentos.</p>
          </section>
        ) : lista.length === 0 ? (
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
        ) : (
          <ListaLancamentos lista={lista} />
        )}
      </div>
    </div>
  )
}

type Agrupamento = 'categoria' | 'pagamento' | 'pessoa'
const ABAS_GRUPO: { valor: Agrupamento; rotulo: string; chave: (l: Lancamento) => string }[] = [
  { valor: 'categoria', rotulo: 'Categoria', chave: (l) => l.categoria },
  { valor: 'pagamento', rotulo: 'Pagamento', chave: (l) => l.pagamento },
  { valor: 'pessoa', rotulo: 'Pessoa', chave: (l) => l.criadoPorNome },
]
const MAX_CATEGORIAS = 5

/** Cartão "Para onde foi": despesas do mês somadas por categoria, pagamento ou pessoa. */
function ParaOndeFoi({ lista, total }: { lista: Lancamento[]; total: number }) {
  const [aba, setAba] = useState<Agrupamento>('categoria')
  const atual = ABAS_GRUPO.find((a) => a.valor === aba) ?? ABAS_GRUPO[0]
  const grupos = agruparDespesas(lista, atual.chave)
  // Em categoria mostra as 5 maiores e cita as outras embaixo; nas outras abas mostra tudo.
  const visiveis = aba === 'categoria' ? grupos.slice(0, MAX_CATEGORIAS) : grupos
  const resto = aba === 'categoria' ? grupos.slice(MAX_CATEGORIAS) : []
  const maior = grupos[0]?.centavos ?? 1

  return (
    <section className="cartao pilha">
      <h2>Para onde foi</h2>
      <div className="abas" role="group" aria-label="Agrupar por">
        {ABAS_GRUPO.map((a) => (
          <button key={a.valor} type="button" aria-pressed={aba === a.valor} onClick={() => setAba(a.valor)}>
            {a.rotulo}
          </button>
        ))}
      </div>
      <div>
        {visiveis.map((g, i) => (
          <div key={g.nome} className="barra-grupo">
            <div className="barra-grupo-linha">
              <span className="cresce barra-grupo-nome">{g.nome}</span>
              <span className="barra-grupo-pct num">{porcentagem(g.centavos, total)}%</span>
              <span className="barra-grupo-valor num">{formatarDinheiro(g.centavos)}</span>
            </div>
            <div className="trilho">
              <span className={i === 0 && aba !== 'pessoa' ? 'quente' : ''} style={{ width: `${Math.max(2, Math.round((g.centavos / maior) * 100))}%` }} />
            </div>
          </div>
        ))}
      </div>
      {resto.length > 0 && (
        <p className="dica" style={{ margin: 0 }}>
          Mais {resto.length} {resto.length === 1 ? 'categoria' : 'categorias'}: {resto.map((g) => g.nome).join(', ')}
        </p>
      )}
    </section>
  )
}

function ListaLancamentos({ lista }: { lista: Lancamento[] }) {
  const { usuario } = useAuth()
  const { acesso } = useAcesso()
  const [todos, setTodos] = useState(false)
  const [excluindo, setExcluindo] = useState<string | null>(null)
  const visiveis = todos ? lista : lista.slice(0, VISIVEIS)

  // Quem lançou corrige e exclui o seu; administradores, qualquer um (as regras do banco conferem o mesmo).
  const podeExcluir = (l: Lancamento) => acesso?.papel === 'admin' || l.criadoPor === usuario?.uid

  return (
    <section className="cartao">
      <div className="cabecalho-secao">
        <h2>Lançamentos</h2>
        <span className="dica" style={{ margin: 0 }}>
          {lista.length} {lista.length === 1 ? 'item' : 'itens'}
        </span>
      </div>
      {visiveis.map((l, i) => {
        const novoDia = i === 0 || visiveis[i - 1].data !== l.data
        const gastoDia = novoDia ? somar(lista.filter((x) => x.data === l.data), 'despesa') : 0
        return (
          <div key={l.id}>
            {novoDia && (
              <div className="dia">
                <span>{rotuloDia(l.data)}</span>
                <span className="num">{gastoDia ? formatarDinheiro(gastoDia) : ''}</span>
              </div>
            )}
            <div className="linha">
              {/* Tocar no lançamento abre a correção (para quem pode mexer nele). */}
              {(() => {
                const texto = (
                  <>
                    <div className="linha-titulo">{l.descricao || l.categoria}</div>
                    <div className="linha-sub">{[l.descricao ? l.categoria : '', l.pagamento, l.criadoPorNome].filter(Boolean).join(' · ')}</div>
                  </>
                )
                return podeExcluir(l) ? (
                  <Link to={`/editar/${l.id}`} className="cresce linha-link" aria-label={`Corrigir ${l.descricao || l.categoria}`}>
                    {texto}
                  </Link>
                ) : (
                  <div className="cresce">{texto}</div>
                )
              })()}
              <div className={`linha-valor num ${l.tipo === 'receita' ? 'entra' : ''}`}>
                {l.tipo === 'receita' ? '+ ' : ''}
                {formatarDinheiro(l.centavos)}
              </div>
              {podeExcluir(l) &&
                (excluindo === l.id ? (
                  <div className="confirmar">
                    <button type="button" className="sim" onClick={() => void excluirLancamento(l.id).catch(() => setExcluindo(null))}>
                      Excluir
                    </button>
                    <button type="button" onClick={() => setExcluindo(null)}>
                      Não
                    </button>
                  </div>
                ) : (
                  <button type="button" className="botao-icone excluir" onClick={() => setExcluindo(l.id)} aria-label="Excluir lançamento">
                    ×
                  </button>
                ))}
            </div>
          </div>
        )
      })}
      {lista.length > VISIVEIS && (
        <button type="button" className="botao-link" onClick={() => setTodos(!todos)}>
          {todos ? 'Mostrar menos' : `Mostrar todos os ${lista.length}`}
        </button>
      )}
    </section>
  )
}

/** Mensagem rápida depois de lançar ("Gasto lançado: R$ 38,70 em Mercado"). */
function Aviso() {
  const local = useLocation()
  const navegar = useNavigate()
  const aviso = (local.state as { aviso?: string } | null)?.aviso

  useEffect(() => {
    if (!aviso) return
    // Some depois de 3 segundos e limpa o aviso do histórico (para não voltar ao recarregar).
    const t = setTimeout(() => navegar(local.pathname + local.search, { replace: true, state: null }), 3000)
    return () => clearTimeout(t)
  }, [aviso, local.pathname, local.search, navegar])

  if (!aviso) return null
  return (
    <div className="aviso" role="status" aria-live="polite">
      {aviso}
    </div>
  )
}
