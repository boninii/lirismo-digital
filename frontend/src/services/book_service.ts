import { api_client } from '../lib/api'

export async function fetchAllBooks() {

  const response_data = await api_client.get('/books')

  return response_data.data

}

export async function fetchBookById(book_id: string) {

  const response_data = await api_client.get(`/books/${book_id}`)

  return response_data.data

}

export async function fetchAllBooksAdmin() {

  const response_data = await api_client.get('/books/all')

  return response_data.data

}

export async function fetchBookSubmissions() {

  const response_data = await api_client.get('/books/submissions')

  return response_data.data

}

export async function submitBook(book_payload: any) {

  const response_data = await api_client.post('/books', book_payload)

  return response_data.data

}

export async function updateBookStatus(book_id: string, status_value: string) {

  const response_data = await api_client.put(`/books/${book_id}/status`, { status: status_value })

  return response_data.data

}

export async function fetchFeaturedBook() {

  const response_data = await api_client.get('/books/featured')

  return response_data.data as { book: any | null }

}

export async function setFeaturedBook(book_id: string) {

  const response_data = await api_client.put(`/books/${book_id}/feature`)

  return response_data.data

}

export async function clearFeaturedBook() {

  await api_client.delete('/books/featured/current')

}
