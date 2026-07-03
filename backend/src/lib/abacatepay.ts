const api_key = process.env.ABACATEPAY_API_KEY as string

if (!api_key) {

  throw new Error('ABACATEPAY_API_KEY ausente em .env')

}

export const abacate_return_url = process.env.ABACATEPAY_RETURN_URL || 'http://localhost:3000/shelf'

export const abacate_completion_url = process.env.ABACATEPAY_COMPLETION_URL || 'http://localhost:3000/shelf?payment=approved'

const BASE_URL = 'https://api.abacatepay.com/v2'

interface AbacateResponse<T> {

  data: T | null

  error: string | null

  success: boolean

}

async function abacateFetch<T>(path: string, init: RequestInit = {}): Promise<AbacateResponse<T>> {

  const response = await fetch(`${BASE_URL}${path}`, {

    ...init,

    headers: {

      'Authorization': `Bearer ${api_key}`,

      'Content-Type': 'application/json',

      ...(init.headers || {})

    }

  })

  const body_text = await response.text()

  let parsed: any = null

  try {

    parsed = body_text ? JSON.parse(body_text) : {}

  }
  catch {

    return { data: null, error: `Resposta inválida do AbacatePay: ${body_text}`, success: false }

  }

  if (!response.ok || parsed?.success === false) {

    return {

      data: null,

      error: parsed?.error || parsed?.message || `HTTP ${response.status}`,

      success: false

    }

  }

  return {

    data: parsed?.data ?? null,

    error: null,

    success: true

  }

}

export interface AbacateProduct {

  id: string

  externalId: string

  name: string

  price: number

  currency: string

  status: string

}

export interface AbacateCheckout {

  id: string

  url: string

  amount: number

  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED' | 'REFUNDED'

  externalId?: string

  paidAmount?: number | null

  createdAt: string

  updatedAt: string

}

export const abacate_api = {

  createProduct: (data: { externalId: string; name: string; price: number; description?: string }) => {

    return abacateFetch<AbacateProduct>('/products/create', {

      method: 'POST',

      body: JSON.stringify({

        externalId: data.externalId,

        name: data.name,

        price: data.price,

        currency: 'BRL',

        description: data.description

      })

    })

  },

  createCheckout: (data: {

    items: { id: string; quantity: number }[]

    returnUrl: string

    completionUrl: string

    methods?: string[]

    externalId?: string

    metadata?: Record<string, unknown>

  }) => {

    return abacateFetch<AbacateCheckout>('/checkouts/create', {

      method: 'POST',

      body: JSON.stringify(data)

    })

  },

  getCheckout: (checkout_id: string) => {

    return abacateFetch<AbacateCheckout>(`/checkouts/get?id=${encodeURIComponent(checkout_id)}`, {

      method: 'GET'

    })

  }

}
