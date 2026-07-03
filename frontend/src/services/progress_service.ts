import { api_client } from '../lib/api'

export interface ReadingProgress {

  id: string

  usuario_id: string

  livro_id: string

  last_page: number

  total_pages: number | null

  finished: boolean

  finished_at: string | null

  updatedAt: string

  createdAt: string

}

export async function fetchProgress(livro_id: string) {

  const response_data = await api_client.get(`/progress/${livro_id}`)

  return response_data.data as { progress: ReadingProgress | null }

}

export async function saveProgress(livro_id: string, payload_data: { last_page?: number; total_pages?: number; finished?: boolean }) {

  const response_data = await api_client.put(`/progress/${livro_id}`, payload_data)

  return response_data.data as { progress: ReadingProgress }

}
