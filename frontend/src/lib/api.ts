import axios from 'axios'

export const api_client = axios.create({

  baseURL: 'http://localhost:3333',

})

api_client.interceptors.request.use((request_config) => {

  if (typeof window !== 'undefined') {

    const stored_token = localStorage.getItem('livraria_token')

    if (stored_token) {

      request_config.headers.Authorization = `Bearer ${stored_token}`

    }

  }

  return request_config

})