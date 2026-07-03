import { prisma_client } from '../lib/prisma.js'

import type { UpsertProgressInput } from '../schemas/progress_schemas.js'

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

export async function findProgress(user_id: string, livro_id: string) {

  const owns = await ensureUserOwnsBook(user_id, livro_id)

  if (!owns) {

    return { ok: false as const, error: 'Você não comprou este livro', status: 403 }

  }

  const progress_data = await prisma_client.progressoLeitura.findUnique({

    where: {

      usuario_id_livro_id: { usuario_id: user_id, livro_id: livro_id }

    }

  })

  return { ok: true as const, progress: progress_data }

}

export async function upsertProgress(user_id: string, livro_id: string, input_data: UpsertProgressInput) {

  const owns = await ensureUserOwnsBook(user_id, livro_id)

  if (!owns) {

    return { ok: false as const, error: 'Você não comprou este livro', status: 403 }

  }

  const update_payload: Record<string, unknown> = {}

  if (input_data.last_page !== undefined) update_payload.last_page = input_data.last_page

  if (input_data.total_pages !== undefined) update_payload.total_pages = input_data.total_pages

  if (input_data.finished !== undefined) {

    update_payload.finished = input_data.finished

    update_payload.finished_at = input_data.finished ? new Date() : null

  }

  const updated_progress = await prisma_client.progressoLeitura.upsert({

    where: {

      usuario_id_livro_id: { usuario_id: user_id, livro_id: livro_id }

    },

    create: {

      usuario_id: user_id,

      livro_id: livro_id,

      last_page: input_data.last_page ?? 1,

      total_pages: input_data.total_pages ?? null,

      finished: input_data.finished ?? false,

      finished_at: input_data.finished ? new Date() : null

    },

    update: update_payload

  })

  return { ok: true as const, progress: updated_progress }

}
