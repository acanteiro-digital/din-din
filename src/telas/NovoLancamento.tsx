import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth/contexto'
import { atualizarLancamento, buscarLancamento, criarLancamento } from '../dados/lancamentos'
import { CATEGORIAS, PAGAMENTOS } from '../lib/categorias'
import { hojeISO } from '../lib/datas'
import { formatarDinheiro, lerValor } from '../lib/dinheiro'
import type { TipoLancamento } from '../tipos'

// A última forma de pagamento usada (separada para despesa e receita) já vem marcada.
const chavePagamento = (tipo: TipoLancamento) => `dindin.ultimoPagamento.${tipo}`

function pagamentoInicial(tipo: TipoLancamento): string {
  const ultimo = localStorage.getItem(chavePagamento(tipo)) ?? ''
  return PAGAMENTOS[tipo].includes(ultimo) ? ultimo : PAGAMENTOS[tipo][0]
}

export function NovoLancamento() {
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const [tipo, setTipo] = useState<TipoLancamento>('despesa')
  const [valor, setValor] = useState('')
  const [categoria, setCategoria] = useState('')
  const [pagamento, setPagamento] = useState(() => pagamentoInicial('despesa'))
  const [descricao, setDescricao] = useState('')
  const [data, setData] = useState(() => hojeISO())
  const [erro, setErro] = useState<string | null>(null)

  // Em /editar/:id a mesma tela corrige um lançamento: carrega os dados e preenche o formulário.
  const { id } = useParams()
  const [carregando, setCarregando] = useState(Boolean(id))
  useEffect(() => {
    if (!id) return
    let ativo = true
    buscarLancamento(id)
      .then((l) => {
        if (!ativo) return
        if (!l) return navegar('/', { replace: true })
        setTipo(l.tipo)
        setValor((l.centavos / 100).toFixed(2).replace('.', ','))
        setCategoria(l.categoria)
        setPagamento(l.pagamento)
        setDescricao(l.descricao)
        setData(l.data)
        setCarregando(false)
      })
      .catch(() => ativo && setErro('Não foi possível abrir o lançamento.'))
    return () => {
      ativo = false
    }
  }, [id, navegar])

  function trocarTipo(novo: TipoLancamento) {
    setTipo(novo)
    if (!CATEGORIAS[novo].includes(categoria)) setCategoria('')
    setPagamento(pagamentoInicial(novo))
  }

  function lancar(e: FormEvent) {
    e.preventDefault()
    const centavos = lerValor(valor)
    let msg = ''
    if (!centavos) msg = 'Informe o valor.'
    else if (centavos >= 1_000_000_000) msg = 'Valor alto demais. Confira os números.'
    else if (!categoria) msg = 'Escolha a categoria.'
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) msg = 'Escolha a data.'
    if (msg || !usuario) return setErro(msg)

    const dados = { tipo, centavos, categoria, pagamento, descricao: descricao.trim().slice(0, 120), data }
    if (id) {
      atualizarLancamento(id, dados)
    } else {
      criarLancamento(dados, usuario)
      localStorage.setItem(chavePagamento(tipo), pagamento)
    }
    const aviso = id
      ? `Lançamento corrigido: ${formatarDinheiro(centavos)} em ${categoria}`
      : `${tipo === 'despesa' ? 'Gasto lançado' : 'Receita lançada'}: ${formatarDinheiro(centavos)} em ${categoria}`
    navegar(`/?mes=${data.slice(0, 7)}`, { state: { aviso } })
  }

  if (carregando) {
    return (
      <main className="pagina folha centro" aria-busy="true">
        {erro ? <p className="erro">{erro}</p> : <p className="apagado">Abrindo o lançamento…</p>}
      </main>
    )
  }

  return (
    <form className="pagina folha" onSubmit={lancar} noValidate>
      <div className="topo">
        <div className="segmento" role="group" aria-label="Tipo">
          {(['despesa', 'receita'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tipo === t} onClick={() => trocarTipo(t)}>
              {t === 'despesa' ? 'Despesa' : 'Receita'}
            </button>
          ))}
        </div>
        <Link to="/" className="fechar" aria-label="Fechar">
          ×
        </Link>
      </div>

      <div className="campo-grupo">
        <label htmlFor="valor">Valor</label>
        <div className="valor">
          <span>R$</span>
          <input id="valor" type="text" inputMode="decimal" autoComplete="off" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} autoFocus={!id} />
        </div>
      </div>

      <Escolhas rotulo="Categoria" nome="categoria" opcoes={CATEGORIAS[tipo]} valor={categoria} aoEscolher={setCategoria} />
      <Escolhas rotulo={tipo === 'despesa' ? 'Pagamento' : 'Recebido por'} nome="pagamento" opcoes={PAGAMENTOS[tipo]} valor={pagamento} aoEscolher={setPagamento} />

      <div className="campo-grupo">
        <label htmlFor="descricao">Descrição</label>
        <input id="descricao" className="campo" type="text" maxLength={120} autoComplete="off" placeholder="Ex.: mercado da semana" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </div>

      <div className="campo-grupo">
        <label htmlFor="data">Data</label>
        <input id="data" className="campo" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </div>

      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <div className="cresce" />
      <button type="submit" className="botao">
        {id ? 'Salvar correção' : tipo === 'despesa' ? 'Lançar gasto' : 'Lançar receita'}
      </button>
    </form>
  )
}

/** Grupo de "chips" de escolha única (rádio por baixo, para funcionar com teclado e leitor de tela). */
function Escolhas(props: { rotulo: string; nome: string; opcoes: string[]; valor: string; aoEscolher: (v: string) => void }) {
  return (
    <fieldset className="campo-grupo escolhas-grupo">
      <legend>{props.rotulo}</legend>
      <div className="chips">
        {props.opcoes.map((o) => (
          <label key={o} className="chip">
            <input type="radio" name={props.nome} value={o} checked={props.valor === o} onChange={() => props.aoEscolher(o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
