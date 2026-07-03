import { api_client } from '../lib/api'

export interface PurchaseRecord {

  id: string

  livro_id: string

  status: 'PENDENTE' | 'APROVADA' | 'RECUSADA' | 'EXPIRADA'

  payment_id: string | null

  payment_url: string | null

  payment_method: string | null

  paid_at: string | null

  createdAt: string

  livro: { id: string; titulo: string; capa: string | null; preco: number }

}

export async function fetchAllPurchases() {

  const response_data = await api_client.get('/users/purchases')

  return response_data.data as { items: PurchaseRecord[] }

}
