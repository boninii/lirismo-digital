import { api_client } from '../lib/api'

export async function fetchAllUsers() {

  const response_data = await api_client.get('/users')

  return response_data.data

}

export async function fetchUserShelf() {

  const response_data = await api_client.get('/users/shelf')

  return response_data.data

}

export async function fetchOwnedBookIds() {

  const response_data = await api_client.get('/users/owned-books')

  return response_data.data as { owned_ids: string[] }

}

export async function updateProfile(profile_payload: any) {

  const response_data = await api_client.put('/users/profile', profile_payload)

  return response_data.data

}

export async function toggleUserActive(user_id: string) {

  const response_data = await api_client.put(`/users/${user_id}/toggle`)

  return response_data.data

}
