import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { buscarFixo, buscarParcela, excluirFixo, excluirParcela, salvarFixo, salvarParcela } from '../dados/fixos'
import { CATEGORIAS, PAGAMENTOS } from '../lib/categorias'
import { lerValor } from '../lib/dinheiro'
import { chaveMes, mudarMes } from '../lib/mes'
import { parcelaDoMes } from '../lib/fixos'
import type { Fixo, Parcela } from '../tipos'

/**
 * Cadastro de um fixo ou de uma parcela (as duas telas são quase iguais).
 * Na parcela, em vez do "mês da 1ª parcela", a pessoa diz qual parcela é a deste mês
 * (é o que aparece na fatura: "07/10"), e o app calcula o mês da primeira.
 */
export function FormFixo({ tipo }: { tipo: 'fixo' | 'parcela' }) {
  const { id } = useParams()
  const navegar = useNavigate()
  const ehParcela = tipo === 'parcela'
  const [mesAtual] = useState(() => chaveMes(new Date()))

  const [nome, setNome] = useState('')
  const [valor, setValor] = useState('')
  const [dia, setDia] = useState('10')
  const [categoria, setCategoria] = useState(ehParcela ? 'Dívidas e parcelas' : 'Moradia')
  const [pagamento, setPagamento] = useState(ehParcela ? 'Cartão de crédito' : 'Boleto')
  const [atual, setAtual] = useState('1')
  const [total, setTotal] = useState('10')
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(Boolean(id))
  const [excluindo, setExcluindo] = useState(false)

  useEffect(() => {
    if (!id) return
    let ativo = true
    const busca: Promise<Fixo | Parcela | null> = ehParcela ? buscarParcela(id) : buscarFixo(id)
    busca
      .then((item) => {
        if (!ativo) return
        if (!item) return navegar('/fixos', { replace: true })
        setNome(item.nome)
        setValor((item.centavos / 100).toFixed(2).replace('.', ','))
        setDia(String(item.dia))
        setCategoria(item.categoria)
        setPagamento(item.pagamento)
        if ('primeiroMes' in item) {
          setTotal(String(item.total))
          // Mostra a parcela deste mês (ou a 1ª, se ainda não começou / a última, se já terminou).
          const n = parcelaDoMes(item, mesAtual)
          setAtual(String(n ?? (item.primeiroMes > mesAtual ? 1 : item.total)))
        }
        setCarregando(false)
      })
      .catch(() => ativo && setErro('Não foi possível abrir.'))
    return () => {
      ativo = false
    }
  }, [id, ehParcela, navegar, mesAtual])

  function salvar(e: FormEvent) {
    e.preventDefault()
    const centavos = lerValor(valor)
    const d = Number(dia)
    const n = Number(atual)
    const t = Number(total)
    let msg = ''
    if (!nome.trim()) msg = 'Dê um nome.'
    else if (!centavos || centavos >= 1_000_000_000) msg = 'Informe o valor.'
    else if (!Number.isInteger(d) || d < 1 || d > 31) msg = 'O dia vai de 1 a 31.'
    else if (ehParcela && (!Number.isInteger(t) || t < 1 || t > 120)) msg = 'O total de parcelas vai de 1 a 120.'
    else if (ehParcela && (!Number.isInteger(n) || n < 1 || n > t)) msg = `A parcela deste mês vai de 1 a ${t}.`
    if (msg) return setErro(msg)

    const base = { nome: nome.trim().slice(0, 60), centavos, dia: d, categoria, pagamento }
    if (ehParcela) salvarParcela(id, { ...base, total: t, primeiroMes: mudarMes(mesAtual, -(n - 1)) })
    else salvarFixo(id, base)
    navegar('/fixos')
  }

  async function excluir() {
    if (!id) return
    try {
      await (ehParcela ? excluirParcela(id) : excluirFixo(id))
      navegar('/fixos')
    } catch {
      setErro('Não foi possível excluir.')
    }
  }

  if (carregando) {
    return (
      <main className="pagina folha centro" aria-busy="true">
        {erro ? <p className="erro">{erro}</p> : <p className="apagado">Abrindo…</p>}
      </main>
    )
  }

  const titulo = `${id ? 'Editar' : 'Novo'} ${ehParcela ? 'parcelamento' : 'fixo'}`
  return (
    <form className="pagina folha" onSubmit={salvar} noValidate>
      <div className="topo">
        <h1 className="h1">{titulo}</h1>
        <Link to="/fixos" className="fechar" aria-label="Fechar">
          ×
        </Link>
      </div>

      <div className="campo-grupo">
        <label htmlFor="nome">Nome</label>
        <input id="nome" className="campo" maxLength={60} autoComplete="off" placeholder={ehParcela ? 'Ex.: Curso online' : 'Ex.: Condomínio'} value={nome} onChange={(e) => setNome(e.target.value)} />
      </div>

      <div className="campo-grupo">
        <label htmlFor="valor">{ehParcela ? 'Valor de cada parcela' : 'Valor por mês'}</label>
        <div className="valor">
          <span>R$</span>
          <input id="valor" type="text" inputMode="decimal" autoComplete="off" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
        </div>
      </div>

      {ehParcela && (
        <div className="duas-colunas">
          <div className="campo-grupo">
            <label htmlFor="atual">Parcela deste mês</label>
            <input id="atual" className="campo" type="number" inputMode="numeric" min={1} value={atual} onChange={(e) => setAtual(e.target.value)} />
          </div>
          <div className="campo-grupo">
            <label htmlFor="total">De quantas</label>
            <input id="total" className="campo" type="number" inputMode="numeric" min={1} value={total} onChange={(e) => setTotal(e.target.value)} />
          </div>
        </div>
      )}

      <div className="campo-grupo">
        <label htmlFor="dia">{ehParcela ? 'Dia em que entra na fatura' : 'Dia do vencimento'}</label>
        <input id="dia" className="campo" type="number" inputMode="numeric" min={1} max={31} value={dia} onChange={(e) => setDia(e.target.value)} />
      </div>

      <div className="campo-grupo">
        <label htmlFor="categoria">Categoria</label>
        <select id="categoria" className="campo" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          {CATEGORIAS.despesa.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="campo-grupo">
        <label htmlFor="pagamento">Pagamento</label>
        <select id="pagamento" className="campo" value={pagamento} onChange={(e) => setPagamento(e.target.value)}>
          {PAGAMENTOS.despesa.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <div className="cresce" />
      <button type="submit" className="botao">
        Salvar
      </button>
      {id &&
        (excluindo ? (
          <div className="confirmar" style={{ justifyContent: 'center' }}>
            <button type="button" className="sim" onClick={excluir}>
              Excluir de vez
            </button>
            <button type="button" onClick={() => setExcluindo(false)}>
              Não
            </button>
          </div>
        ) : (
          <button type="button" className="botao secundario" onClick={() => setExcluindo(true)}>
            Excluir {ehParcela ? 'parcelamento' : 'fixo'}
          </button>
        ))}
    </form>
  )
}
