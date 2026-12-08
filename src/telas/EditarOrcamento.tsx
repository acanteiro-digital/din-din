import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { escutarPlano, salvarPlano } from '../dados/orcamento'
import { CATEGORIAS } from '../lib/categorias'
import { formatarDinheiro, lerValor } from '../lib/dinheiro'
import { rotuloMes } from '../lib/mes'
import { useMesDaUrl } from '../lib/useMesDaUrl'

/** Limites por categoria do mês. Campo vazio = sem limite. */
export function EditarOrcamento() {
  const { mes } = useMesDaUrl()
  const navegar = useNavigate()
  const [valores, setValores] = useState<Record<string, string> | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  // Preenche uma vez com o plano atual (ou o do último mês que teve plano).
  useEffect(() => {
    let feito = false
    const parar = escutarPlano(
      mes,
      (p) => {
        if (feito) return
        feito = true
        setValores(Object.fromEntries(CATEGORIAS.despesa.map((c) => [c, p.limites[c] ? (p.limites[c] / 100).toFixed(2).replace('.', ',') : ''])))
      },
      () => setErro('Não foi possível carregar os limites.'),
    )
    return parar
  }, [mes])

  if (!valores) {
    return (
      <main className="pagina folha centro" aria-busy="true">
        {erro ? <p className="erro">{erro}</p> : <p className="apagado">Abrindo os limites…</p>}
      </main>
    )
  }

  const limites = Object.fromEntries(
    Object.entries(valores)
      .map(([c, v]) => [c, lerValor(v)] as const)
      .filter(([, v]) => v > 0),
  )
  const total = Object.values(limites).reduce((t, v) => t + v, 0)

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (Object.values(limites).some((v) => v >= 1_000_000_000)) return setErro('Algum valor está alto demais.')
    setSalvando(true)
    try {
      await salvarPlano(mes, limites)
      navegar(`/orcamento?mes=${mes}`)
    } catch {
      setErro('Não foi possível salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  return (
    <form className="pagina folha" onSubmit={salvar} noValidate>
      <div className="topo">
        <h1 className="h1">Limites de {rotuloMes(mes).toLowerCase()}</h1>
        <Link to={`/orcamento?mes=${mes}`} className="fechar" aria-label="Fechar">
          ×
        </Link>
      </div>
      <p className="apagado" style={{ margin: 0 }}>
        Quanto pode sair por categoria neste mês. Deixe em branco a categoria sem limite. Os próximos meses usam estes limites até você mudar.
      </p>
      <div className="limites">
        {CATEGORIAS.despesa.map((c) => (
          <label key={c} className="limite">
            <span className="cresce">{c}</span>
            <span className="limite-campo">
              <span className="apagado">R$</span>
              <input type="text" inputMode="decimal" autoComplete="off" placeholder="—" value={valores[c]} onChange={(e) => setValores({ ...valores, [c]: e.target.value })} aria-label={`Limite de ${c}`} />
            </span>
          </label>
        ))}
      </div>
      <p className="dica num" style={{ margin: 0 }}>
        Total planejado: <b>{formatarDinheiro(total)}</b>
      </p>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <div className="cresce" />
      <button type="submit" className="botao" disabled={salvando}>
        {salvando ? 'Salvando…' : 'Salvar limites'}
      </button>
    </form>
  )
}
