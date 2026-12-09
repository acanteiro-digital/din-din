import type { TipoLancamento } from '../tipos'

// Listas do protótipo. Mudar aqui muda o app inteiro.
export const CATEGORIAS: Record<TipoLancamento, string[]> = {
  despesa: ['Moradia', 'Mercado', 'Almoço', 'Delivery', 'Transporte e carro', 'Farmácia e saúde', 'Educação', 'Assinaturas', 'Telefonia', 'Lazer', 'Roupas e beleza', 'Dívidas e parcelas', 'Impostos e taxas', 'Família', 'Outros'],
  receita: ['Salário', 'Renda da casa', 'Extra', 'Reembolso', 'Outros'],
}

export const PAGAMENTOS: Record<TipoLancamento, string[]> = {
  despesa: ['Cartão de crédito', 'Cartão de débito', 'PIX', 'Dinheiro', 'Boleto', 'Débito automático', 'Transferência'],
  receita: ['PIX', 'Transferência', 'Dinheiro', 'Outro'],
}
