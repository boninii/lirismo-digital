import { api_client } from '../lib/api'

export async function fetchAllCategories() {

  const response_data = await api_client.get('/categories')

  return response_data.data

}
