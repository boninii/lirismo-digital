import { api_client } from '../lib/api'

export interface Annotation {

  id: string

  usuario_id: string

  livro_id: string

  page_number: number

  highlight_text: string

  note_text: string | null

  color: string

  createdAt: string

  updatedAt: string

}

export async function fetchAnnotations(livro_id: string) {

  const response_data = await api_client.get('/annotations', { params: { livro_id: livro_id } })

  return response_data.data as { items: Annotation[] }

}

export async function createAnnotation(payload_data: { livro_id: string; page_number: number; highlight_text: string; note_text?: string | null; color?: string }) {

  const response_data = await api_client.post('/annotations', payload_data)

  return response_data.data as { annotation: Annotation }

}

export async function updateAnnotation(annotation_id: string, payload_data: { highlight_text?: string; note_text?: string | null; color?: string }) {

  const response_data = await api_client.patch(`/annotations/${annotation_id}`, payload_data)

  return response_data.data as { annotation: Annotation }

}

export async function deleteAnnotation(annotation_id: string) {

  await api_client.delete(`/annotations/${annotation_id}`)

}
