import { prisma_client } from '../lib/prisma.js'

import type { UpsertReviewInput } from '../schemas/review_schemas.js'

async function ensureUserOwnsBook(user_id: string, livro_id: string) {

  const compra_data = await prisma_client.compra.findUnique({

    where: {

      usuario_id_livro_id: { usuario_id: user_id, livro_id: livro_id }

    }

  })

  if (!compra_data || compra_data.status !== 'APROVADA') {

    return false

  }

  return true

}

export async function findReviewSummary(livro_id: string, requesting_user_id: string | null) {

  const aggregated = await prisma_client.avaliacao.aggregate({

    where: { livro_id: livro_id },

    _avg: { estrelas: true },

    _count: { _all: true }

  })

  let user_review = null

  if (requesting_user_id) {

    user_review = await prisma_client.avaliacao.findUnique({

      where: {

        usuario_id_livro_id: { usuario_id: requesting_user_id, livro_id: livro_id }

      }

    })

  }

  return {

    average: aggregated._avg.estrelas ? Number(aggregated._avg.estrelas.toFixed(2)) : 0,

    count: aggregated._count._all,

    user_review: user_review

  }

}

export async function upsertReview(user_id: string, input_data: UpsertReviewInput) {

  const owns = await ensureUserOwnsBook(user_id, input_data.livro_id)

  if (!owns) {

    return { ok: false as const, error: 'Você precisa ter comprado o livro para avaliar', status: 403 }

  }

  const existing_review = await prisma_client.avaliacao.findUnique({

    where: {

      usuario_id_livro_id: { usuario_id: user_id, livro_id: input_data.livro_id }

    }

  })

  if (!existing_review) {

    const created_review = await prisma_client.avaliacao.create({

      data: {

        usuario_id: user_id,

        livro_id: input_data.livro_id,

        estrelas: input_data.estrelas,

        edited: false

      }

    })

    return { ok: true as const, review: created_review }

  }

  if (existing_review.edited) {

    return { ok: false as const, error: 'Você já editou esta avaliação uma vez', status: 409 }

  }

  const updated_review = await prisma_client.avaliacao.update({

    where: { id: existing_review.id },

    data: {

      estrelas: input_data.estrelas,

      edited: true

    }

  })

  return { ok: true as const, review: updated_review }

}
