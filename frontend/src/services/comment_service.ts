import { api_client } from '../lib/api'

export interface CommentItem {

  id: string

  usuario_id: string

  livro_id: string

  body: string

  createdAt: string

  usuario: { id: string; nome: string; avatar: string | null }

}

export async function fetchComments(livro_id: string) {

  const response_data = await api_client.get('/comments', { params: { livro_id: livro_id } })

  return response_data.data as { items: CommentItem[] }

}

export async function createComment(livro_id: string, body_text: string) {

  const response_data = await api_client.post('/comments', { livro_id: livro_id, body: body_text })

  return response_data.data as { comment: CommentItem }

}

export async function deleteComment(comment_id: string) {

  await api_client.delete(`/comments/${comment_id}`)

}
