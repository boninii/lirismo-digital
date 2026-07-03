import { api_client } from '../lib/api'

export async function sendSupportMessage(payload_data: { assunto?: string; corpo: string }) {

  const response_data = await api_client.post('/support', payload_data)

  return response_data.data

}
