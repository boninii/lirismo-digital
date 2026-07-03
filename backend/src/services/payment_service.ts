import { prisma_client } from '../lib/prisma.js'

import { abacate_api, abacate_return_url, abacate_completion_url } from '../lib/abacatepay.js'

interface CreateCheckoutInput {

  user_id: string

  livro_id: string

}

async function ensureAbacateProduct(book_data: any) {

  if (book_data.abacate_product_id) {

    return { ok: true as const, product_id: book_data.abacate_product_id }

  }

  const price_cents = Math.max(100, Math.round(Number(book_data.preco) * 100))

  const create_response = await abacate_api.createProduct({

    externalId: book_data.id,

    name: book_data.titulo,

    price: price_cents,

    description: (book_data.sinopse || '').slice(0, 240) || undefined

  })

  if (!create_response.success || !create_response.data) {

    return { ok: false as const, error: create_response.error || 'Falha ao criar produto no AbacatePay' }

  }

  await prisma_client.livro.update({

    where: { id: book_data.id },

    data: { abacate_product_id: create_response.data.id }

  })

  return { ok: true as const, product_id: create_response.data.id }

}

export async function createCheckoutForBook(input_data: CreateCheckoutInput) {

  const user_data = await prisma_client.usuario.findUnique({

    where: { id: input_data.user_id }

  })

  if (!user_data) {

    return { ok: false as const, error: 'Usuário não encontrado', status: 404 }

  }

  const book_data = await prisma_client.livro.findUnique({

    where: { id: input_data.livro_id }

  })

  if (!book_data) {

    return { ok: false as const, error: 'Livro não encontrado', status: 404 }

  }

  if (book_data.status !== 'APROVADO') {

    return { ok: false as const, error: 'Este livro não está disponível para compra', status: 400 }

  }

  const existing_compra = await prisma_client.compra.findUnique({

    where: {

      usuario_id_livro_id: {

        usuario_id: input_data.user_id,

        livro_id: input_data.livro_id

      }

    }

  })

  if (existing_compra && existing_compra.status === 'APROVADA') {

    return { ok: false as const, error: 'Você já comprou este livro', status: 409 }

  }

  if (existing_compra && existing_compra.status === 'PENDENTE' && existing_compra.payment_url) {

    return {

      ok: true as const,

      compra_id: existing_compra.id,

      payment_id: existing_compra.payment_id,

      payment_url: existing_compra.payment_url

    }

  }

  const product_result = await ensureAbacateProduct(book_data)

  if (!product_result.ok) {

    console.error('[abacate ensureProduct]', product_result.error)

    return { ok: false as const, error: product_result.error, status: 502 }

  }

  const checkout_response = await abacate_api.createCheckout({

    items: [{ id: product_result.product_id, quantity: 1 }],

    returnUrl: abacate_return_url,

    completionUrl: abacate_completion_url,

    methods: ['PIX', 'CARD'],

    externalId: existing_compra?.id || `compra-${book_data.id}-${user_data.id}-${Date.now()}`,

    metadata: {

      usuario_id: user_data.id,

      livro_id: book_data.id

    }

  })

  if (!checkout_response.success || !checkout_response.data) {

    console.error('[abacate createCheckout]', checkout_response.error)

    return { ok: false as const, error: checkout_response.error || 'Erro ao criar cobrança no AbacatePay', status: 502 }

  }

  const checkout_data = checkout_response.data

  const upserted_compra = existing_compra

    ? await prisma_client.compra.update({

        where: { id: existing_compra.id },

        data: {

          status: 'PENDENTE',

          payment_id: checkout_data.id,

          payment_url: checkout_data.url,

          payment_method: 'ABACATEPAY'

        }

      })

    : await prisma_client.compra.create({

        data: {

          usuario_id: input_data.user_id,

          livro_id: input_data.livro_id,

          status: 'PENDENTE',

          payment_id: checkout_data.id,

          payment_url: checkout_data.url,

          payment_method: 'ABACATEPAY'

        }

      })

  return {

    ok: true as const,

    compra_id: upserted_compra.id,

    payment_id: checkout_data.id,

    payment_url: checkout_data.url

  }

}

export async function syncCompraStatus(compra_id: string) {

  const compra_data = await prisma_client.compra.findUnique({

    where: { id: compra_id }

  })

  if (!compra_data) {

    return { ok: false as const, error: 'Compra não encontrada', status: 404 }

  }

  if (compra_data.status === 'APROVADA') {

    return { ok: true as const, status: compra_data.status, paid_at: compra_data.paid_at }

  }

  if (!compra_data.payment_id) {

    return { ok: true as const, status: compra_data.status }

  }

  const checkout_response = await abacate_api.getCheckout(compra_data.payment_id)

  if (!checkout_response.success || !checkout_response.data) {

    console.error('[abacate getCheckout]', checkout_response.error)

    return { ok: false as const, error: checkout_response.error || 'Falha ao consultar pagamento', status: 502 }

  }

  const remote_status = checkout_response.data.status

  let new_status: 'PENDENTE' | 'APROVADA' | 'RECUSADA' | 'EXPIRADA' = 'PENDENTE'

  if (remote_status === 'PAID') {

    new_status = 'APROVADA'

  }
  else if (remote_status === 'EXPIRED') {

    new_status = 'EXPIRADA'

  }
  else if (remote_status === 'CANCELLED' || remote_status === 'REFUNDED') {

    new_status = 'RECUSADA'

  }

  if (new_status !== compra_data.status) {

    await prisma_client.compra.update({

      where: { id: compra_id },

      data: {

        status: new_status,

        paid_at: new_status === 'APROVADA' ? new Date() : compra_data.paid_at

      }

    })

  }

  return { ok: true as const, status: new_status }

}

export async function handleAbacateWebhook(event_payload: any) {

  const checkout_id = event_payload?.data?.checkout?.id || event_payload?.data?.id || event_payload?.id

  if (!checkout_id) {

    return { ok: false as const, error: 'payload inválido' }

  }

  const compra_data = await prisma_client.compra.findFirst({

    where: { payment_id: checkout_id }

  })

  if (!compra_data) {

    return { ok: false as const, error: 'compra não localizada' }

  }

  await syncCompraStatus(compra_data.id)

  return { ok: true as const }

}
