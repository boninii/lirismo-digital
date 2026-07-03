import { api_client } from '../lib/api'

export interface SaleRecord {

  id: string

  paid_at: string | null

  createdAt: string

  payment_method: string | null

  usuario: { id: string; nome: string; email: string }

  livro: {

    id: string

    titulo: string

    preco: number

    autor?: { id: string; nome: string }

  }

}

export interface SalesPayload {

  scope: 'admin' | 'author'

  items: SaleRecord[]

  summary: {

    total_sales: number

    total_revenue: number

    top_books?: { livro_id: string; titulo: string; count: number; revenue: number }[]

  }

}

export async function fetchSalesDashboard() {

  const response_data = await api_client.get('/sales')

  return response_data.data as SalesPayload

}
