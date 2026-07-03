import { api_client } from '../lib/api'

export async function createCheckoutForBook(livro_id: string) {

  const response_data = await api_client.post('/payments/checkout', { livro_id: livro_id })

  return response_data.data as { compra_id: string; payment_id: string; payment_url: string }

}

export async function fetchCompraStatus(compra_id: string) {

  const response_data = await api_client.get(`/payments/${compra_id}/status`)

  return response_data.data as { status: 'PENDENTE' | 'APROVADA' | 'RECUSADA' | 'EXPIRADA' }

}
