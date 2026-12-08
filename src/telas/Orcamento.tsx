import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { TopoCelular } from '../componentes/Topo'
import { useAcesso } from '../dados/contexto'
import { escutarMes } from '../dados/lancamentos'
import { escutarPlano, type PlanoDoMes } from '../dados/orcamento'
import { formatarDinheiro } from '../lib/dinheiro'
import { mudarMes, nomeMes, rotuloMes } from '../lib/mes'
import { useMesDaUrl } from '../lib/useMesDaUrl'
import { calcularOrcamento, type LinhaOrcamento } from '../lib/orcamento'
import type { Lancamento } from '../tipos'

function useEscuta<T>(escutar: (ok: (v: T) => void, erro: () => void) => () => void, chave: string) {
  const [estado, setEstado] = useState<{ chave: string; valor: T | null; erro: boolean } | null>(null)
  useEffect(() => escutar((valor) => setEstado({ chave, valor, erro: false }), () => setEstado({ chave, valor: null, erro: true })), [escutar, chave])
  return estado?.chave === chave ? estado : null
}

const ROTULO: Record<LinhaOrcamento['situacao'], { texto: string; pilula: string; barra: string }> = {
  acima: { texto: 'Acima do limite', pilula: 'ruim', barra: 'quente' },
  'no-limite': { texto: 'No limite', pilula: 'ok', barra: 'firme' },
  perto: { texto: 'Perto do limite', pilula: 'atencao', barra: 'alerta' },
  dentro: { texto: 'Dentro', pilula: 'ok', barra: 'firme' },
}

export function Orcamento() {
  const { acesso } = useAcesso()
  const admin = acesso?.papel === 'admin'
  const { mes, irPara } = useMesDaUrl()

  const escutarP = useCallback((ok: (p: PlanoDoMes) => void, erro: () => void) => escutarPlano(mes, ok, erro), [mes])
  const escutarL = useCallback((ok: (l: Lancamento[]) => void, erro: () => void) => escutarMes(mes, ok, erro), [mes])
  const plano = useEscuta(escutarP, mes)
  const lancamentos = useEscuta(escutarL, mes)

  const cabecalho = (
    <>
      <TopoCelular />
      <div className="topo">
        <h1 className="h1">Orçamento</h1>
        {admin && (
          <Link to={`/orcamento/editar?mes=${mes}`} className="link-acao">
            Editar limites
          </Link>
        )}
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
    </>
  )

  if (!plano || !lancamentos) {
    return (
      <div className="pagina">
        {cabecalho}
        <p className="apagado">Carregando orçamento…</p>
      </div>
    )
  }
  if (plano.erro || lancamentos.erro) {
    return (
      <div className="pagina">
        {cabecalho}
        <p className="erro">Não foi possível carregar o orçamento.</p>
      </div>
    )
  }

  const r = calcularOrcamento(plano.valor?.limites ?? {}, lancamentos.valor ?? [])
  if (r.linhas.length === 0) {
    return (
      <div className="pagina">
        {cabecalho}
        <section className="cartao">
          <h2>Nenhum limite definido</h2>
          <p className="apagado" style={{ margin: '6px 0 14px', maxWidth: '46ch' }}>
            Defina quanto pode sair por categoria no mês. O DinDin mostra o que passou do limite, o que está perto e quanto ainda sobra.
          </p>
          {admin ? (
            <Link to={`/orcamento/editar?mes=${mes}`} className="botao pequeno">
              Definir limites
            </Link>
          ) : (
            <p className="dica">Peça a um administrador para definir os limites.</p>
          )}
        </section>
      </div>
    )
  }

  const acima = r.linhas.filter((l) => l.situacao === 'acima').length
  const folga = r.linhas.filter((l) => l.gasto < l.limite).length
  const frase = [
    acima === 0 ? 'Nenhuma categoria passou do limite.' : `${acima} ${acima === 1 ? 'categoria passou' : 'categorias passaram'} do limite.`,
    folga === 0 ? '' : `${folga} ${folga === 1 ? 'ainda tem' : 'ainda têm'} folga.`,
  ].join(' ')
  const deOutroMes = plano.valor?.deMes && plano.valor.deMes !== mes ? plano.valor.deMes : null

  return (
    <div className="pagina">
      {cabecalho}
      <div className="grade">
        <section className="cartao">
          <p className="sobretitulo">{r.sobra >= 0 ? `Sobra no plano de ${nomeMes(mes)}` : `Passou do plano de ${nomeMes(mes)}`}</p>
          <p className={`grande num ${r.sobra >= 0 ? 'entra' : 'sai'}`}>{formatarDinheiro(Math.abs(r.sobra))}</p>
          <dl className="kv">
            <div>
              <dt>Planejado</dt>
              <dd className="num">{formatarDinheiro(r.planejado)}</dd>
            </div>
            <div>
              <dt>Gasto</dt>
              <dd className="num">{formatarDinheiro(r.gasto)}</dd>
            </div>
          </dl>
          <p className="dica" style={{ marginTop: 12 }}>
            {frase}
          </p>
          {deOutroMes && <p className="dica">Usando os limites de {rotuloMes(deOutroMes).toLowerCase()}.</p>}
        </section>

        <section className="cartao">
          <h2 style={{ marginBottom: 4 }}>Por categoria</h2>
          {r.linhas.map((l) => {
            const rot = ROTULO[l.situacao]
            const detalhe =
              l.situacao === 'acima'
                ? `${formatarDinheiro(l.gasto - l.limite)} acima`
                : l.situacao === 'no-limite'
                  ? 'valor planejado'
                  : `restam ${formatarDinheiro(l.limite - l.gasto)}`
            return (
              <div key={l.categoria} className="item">
                <div className="item-linha">
                  <span className="cresce item-nome">{l.categoria}</span>
                  <span className={`pilula ${rot.pilula}`}>{rot.texto}</span>
                </div>
                <div className="trilho">
                  <span className={rot.barra} style={{ width: `${Math.min(100, Math.round((l.gasto / l.limite) * 100))}%` }} />
                </div>
                <div className="linha-sub num">
                  {formatarDinheiro(l.gasto)} de {formatarDinheiro(l.limite)} · {detalhe}
                </div>
              </div>
            )
          })}
          {r.semLimite > 0 && (
            <div className="item">
              <div className="item-linha">
                <span className="cresce item-nome">Outras categorias</span>
                <span className="pilula">Sem limite</span>
              </div>
              <div className="linha-sub num">{formatarDinheiro(r.semLimite)} gastos sem limite definido</div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
