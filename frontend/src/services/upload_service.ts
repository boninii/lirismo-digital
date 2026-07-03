import { api_client } from '../lib/api'

export async function uploadFile(form_data: FormData) {

  const response_data = await api_client.post('/uploads', form_data, {

    headers: { 'Content-Type': 'multipart/form-data' }

  })

  return response_data.data

}
