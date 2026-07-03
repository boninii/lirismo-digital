import { api_client } from '../lib/api'

export async function fetchAllAuthorRequests() {

  const response_data = await api_client.get('/author-requests')

  return response_data.data

}

export async function fetchMyAuthorRequest() {

  const response_data = await api_client.get('/author-requests/me')

  return response_data.data

}

export async function submitAuthorRequest(reason_text: string) {

  const response_data = await api_client.post('/author-requests', { motivo: reason_text })

  return response_data.data

}

export async function updateAuthorRequestStatus(request_id: string, status_value: string) {

  const response_data = await api_client.put(`/author-requests/${request_id}`, { status: status_value })

  return response_data.data

}
