import { api_client } from '../lib/api'

export interface ReviewSummary {

  average: number

  count: number

  user_review: { id: string; estrelas: number; edited: boolean } | null

}

export async function fetchReviewSummary(livro_id: string) {

  const response_data = await api_client.get('/reviews', { params: { livro_id: livro_id } })

  return response_data.data as ReviewSummary

}

export async function saveReview(livro_id: string, estrelas: number) {

  const response_data = await api_client.put('/reviews', { livro_id: livro_id, estrelas: estrelas })

  return response_data.data as { review: { id: string; estrelas: number; edited: boolean } }

}
