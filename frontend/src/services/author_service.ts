import { api_client } from '../lib/api'

export interface AuthorPublicProfile {

  author: {

    id: string

    nome: string

    avatar: string | null

    bio: string | null

    role: string

    createdAt: string

  }

  books: any[]

  stats: {

    books_count: number

    unique_readers: number

    reviews_average: number

    reviews_count: number

  }

}

export async function fetchAuthorPublicProfile(author_id: string) {

  const response_data = await api_client.get(`/authors/${author_id}`)

  return response_data.data as AuthorPublicProfile

}
