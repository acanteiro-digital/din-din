import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAuth } from '../auth/contexto'
import { TopoCelular } from '../componentes/Topo'
import { useAcesso } from '../dados/contexto'
import { escutarFixos, escutarParcelas } from '../dados/fixos'
import { criarLancamento, escutarMes } from '../dados/lancamentos'
import { formatarDinheiro } from '../lib/dinheiro'
import { dataNoMes, origemFixo, origemParcela, origensLancadas, parcelaDoMes, terminaEm } from '../lib/fixos'
import { chaveMes, mudarMes, nomeMes, rotuloMes } from '../lib/mes'
import type { Lancamento, NovoLancamento, Parcela } from '../tipos'

/** Escuta uma lista do Firestore e guarda o resultado (null enquanto carrega). */
function useLista<T>(escutar: (aoMudar: (l: T[]) => void, aoErrar: () => void) => () => void, dep?: string) {
  const [estado, setEstado] = useState<{ dep?: string; lista: T[] } | null>(null)
  useEffect(() => escutar((lista) => setEstado({ dep, lista }), () => setEstado({ dep, lista: [] })), [escutar, dep])
  return estado && estado.dep === dep ? estado.lista : null
}

export function Fixos() {
  const { usuario } = useAuth()
  const { acesso } = useAcesso()
  const admin = acesso?.papel === 'admin'

  const [params, setParams] = useSearchParams()
  const [mesAtual] = useState(() => chaveMes(new Date()))
  const mesUrl = params.get('mes')
  const mes = mesUrl && /^\d{4}-\d{2}$/.test(mesUrl) ? mesUrl : mesAtual
  const irPara = (m: string) => setParams(m === mesAtual ? {} : { mes: m }, { replace: true })

  const fixos = useLista(escutarFixos)
  const parcelas = useLista(escutarParcelas)
  // Lançamentos do mês, para saber o que já foi lançado.
  const escutarLancamentos = useCallback((aoMudar: (l: Lancamento[]) => void, aoErrar: () => void) => escutarMes(mes, aoMudar, aoErrar), [mes])
  const lancamentos = useLista(escutarLancamentos, mes)

  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 3000)
    return () => clearTimeout(t)
  }, [aviso])

  if (!fixos || !parcelas || !lancamentos) {
    return (
      <div className="pagina">
        <TopoCelular />
        <p className="apagado">Carregando fixos e parcelas…</p>
      </div>
    )
  }

  const lancadas = origensLancadas(lancamentos)
  const fixosPendentes = fixos.filter((f) => !lancadas.has(origemFixo(f)))
  const parcelasDoMes = parcelas
    .map((p) => ({ p, n: parcelaDoMes(p, mes) }))
    .filter((x): x is { p: Parcela; n: number } => x.n !== null)
  const parcelasPendentes = parcelasDoMes.filter(({ p }) => !lancadas.has(origemParcela(p)))
  const totalParcelas = parcelasDoMes.reduce((t, { p }) => t + p.centavos, 0)
  const ultimaParcela = parcelasDoMes.map(({ p }) => p).sort((a, b) => fimDe(b) - fimDe(a))[0]

  function lancar(itens: NovoLancamento[], umLancado: string, variosLancados: string) {
    if (!usuario) return
    itens.forEach((i) => criarLancamento(i, usuario))
    setAviso(itens.length === 1 ? umLancado : `${itens.length} ${variosLancados}`)
  }
  const lancarFixos = () =>
    lancar(
      fixosPendentes.map((f) => ({ tipo: 'despesa', centavos: f.centavos, categoria: f.categoria, pagamento: f.pagamento, descricao: f.nome, data: dataNoMes(mes, f.dia), origem: origemFixo(f) })),
      '1 fixo lançado',
      'fixos lançados',
    )
  const lancarParcelas = () =>
    lancar(
      parcelasPendentes.map(({ p, n }) => ({ tipo: 'despesa', centavos: p.centavos, categoria: p.categoria, pagamento: p.pagamento, descricao: `${p.nome} (${n}/${p.total})`, data: dataNoMes(mes, p.dia), origem: origemParcela(p) })),
      '1 parcela lançada',
      'parcelas lançadas',
    )

  return (
    <div className="pagina">
      <TopoCelular />
      {aviso && (
        <div className="aviso" role="status" aria-live="polite">
          {aviso}
        </div>
      )}
      <div className="topo">
        <h1 className="h1">Fixos e parcelas</h1>
      </div>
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
        <section className="cartao">
          <div className="cabecalho-secao">
            <h2>Fixos de {nomeMes(mes)}</h2>
            {admin && (
              <Link to="/fixos/novo" className="link-acao">
                + Novo
              </Link>
            )}
          </div>
          <p className="dica" style={{ margin: '0 0 12px' }}>
            {fixos.length === 0
              ? 'Cadastre as contas que se repetem todo mês: condomínio, luz, internet, assinaturas.'
              : fixosPendentes.length
                ? `${fixosPendentes.length} de ${fixos.length} ainda não foram lançados neste mês. Total: ${formatarDinheiro(fixos.reduce((t, f) => t + f.centavos, 0))}.`
                : `Todos os fixos deste mês já foram lançados. Total: ${formatarDinheiro(fixos.reduce((t, f) => t + f.centavos, 0))}.`}
          </p>
          {fixosPendentes.length > 0 && (
            <button type="button" className="botao pequeno" onClick={lancarFixos}>
              {fixosPendentes.length === 1 ? 'Lançar o que falta' : `Lançar os ${fixosPendentes.length} que faltam`}
            </button>
          )}
          {fixos.map((f) => (
            <ItemLista key={f.id} para={admin ? `/fixos/${f.id}` : undefined} nome={f.nome} detalhe={`Todo dia ${f.dia} · ${formatarDinheiro(f.centavos)} · ${f.categoria} · ${f.pagamento}`} lancado={lancadas.has(origemFixo(f))} />
          ))}
        </section>

        <section className="cartao">
          <div className="cabecalho-secao">
            <h2>Parcelas em andamento</h2>
            {admin && (
              <Link to="/parcelas/novo" className="link-acao">
                + Nova
              </Link>
            )}
          </div>
          <p className="dica num" style={{ margin: '0 0 12px' }}>
            {parcelasDoMes.length === 0
              ? 'Nenhuma parcela neste mês. Cadastre as compras parceladas e acordos para ver quanto já está comprometido.'
              : `${formatarDinheiro(totalParcelas)} em ${nomeMes(mes)}. A última termina em ${terminaEm(ultimaParcela)}.`}
          </p>
          {parcelasPendentes.length > 0 && (
            <button type="button" className="botao pequeno" onClick={lancarParcelas}>
              {parcelasPendentes.length === 1 ? 'Lançar a parcela que falta' : `Lançar as ${parcelasPendentes.length} parcelas que faltam`}
            </button>
          )}
          {parcelasDoMes.map(({ p, n }) => (
            <ItemLista
              key={p.id}
              para={admin ? `/parcelas/${p.id}` : undefined}
              nome={p.nome}
              valor={formatarDinheiro(p.centavos)}
              progresso={n / p.total}
              detalhe={`Parcela ${n} de ${p.total} · termina em ${terminaEm(p)} · falta ${formatarDinheiro(p.centavos * (p.total - n))} depois desta`}
              lancado={lancadas.has(origemParcela(p))}
            />
          ))}
        </section>
      </div>
    </div>
  )
}

function fimDe(p: Parcela) {
  const [a, m] = p.primeiroMes.split('-').map(Number)
  return a * 12 + m + p.total
}

function ItemLista(props: { para?: string; nome: string; valor?: string; detalhe: string; progresso?: number; lancado: boolean }) {
  const conteudo = (
    <>
      <div className="item-linha">
        <span className="cresce item-nome">{props.nome}</span>
        {props.valor && <span className="num item-valor">{props.valor}</span>}
        <span className={`pilula ${props.lancado ? 'ok' : 'atencao'}`}>{props.lancado ? 'Lançado' : 'Falta lançar'}</span>
      </div>
      {props.progresso !== undefined && (
        <div className="trilho">
          <span className="firme" style={{ width: `${Math.round(props.progresso * 100)}%` }} />
        </div>
      )}
      <div className="linha-sub num">{props.detalhe}</div>
    </>
  )
  return props.para ? (
    <Link to={props.para} className="item" aria-label={`Editar ${props.nome}`}>
      {conteudo}
    </Link>
  ) : (
    <div className="item">{conteudo}</div>
  )
}
