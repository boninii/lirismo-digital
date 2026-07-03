import { api_client } from '../lib/api'

export async function loginRequest(email_value: string, password_value: string) {

  const response_data = await api_client.post('/login', { email: email_value, password: password_value })

  return response_data.data

}

export async function registerRequest(name_value: string, email_value: string, password_value: string) {

  const response_data = await api_client.post('/register', { name: name_value, email: email_value, password: password_value })

  return response_data.data

}
