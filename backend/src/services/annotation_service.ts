import { prisma_client } from '../lib/prisma.js'

import type { CreateAnnotationInput, UpdateAnnotationInput } from '../schemas/annotation_schemas.js'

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

export async function listAnnotations(user_id: string, livro_id: string) {

  const owns = await ensureUserOwnsBook(user_id, livro_id)

  if (!owns) {

    return { ok: false as const, error: 'Você não comprou este livro', status: 403 }

  }

  const items = await prisma_client.anotacao.findMany({

    where: { usuario_id: user_id, livro_id: livro_id },

    orderBy: [{ page_number: 'asc' }, { createdAt: 'asc' }]

  })

  return { ok: true as const, items }

}

export async function createAnnotation(user_id: string, input_data: CreateAnnotationInput) {

  const owns = await ensureUserOwnsBook(user_id, input_data.livro_id)

  if (!owns) {

    return { ok: false as const, error: 'Você não comprou este livro', status: 403 }

  }

  const created_record = await prisma_client.anotacao.create({

    data: {

      usuario_id: user_id,

      livro_id: input_data.livro_id,

      page_number: input_data.page_number,

      highlight_text: input_data.highlight_text,

      note_text: input_data.note_text ?? null,

      color: input_data.color ?? 'amber'

    }

  })

  return { ok: true as const, annotation: created_record }

}

export async function updateAnnotation(user_id: string, annotation_id: string, input_data: UpdateAnnotationInput) {

  const existing = await prisma_client.anotacao.findUnique({ where: { id: annotation_id } })

  if (!existing || existing.usuario_id !== user_id) {

    return { ok: false as const, error: 'Anotação não encontrada', status: 404 }

  }

  const update_payload: Record<string, unknown> = {}

  if (input_data.highlight_text !== undefined) update_payload.highlight_text = input_data.highlight_text

  if (input_data.note_text !== undefined) update_payload.note_text = input_data.note_text

  if (input_data.color !== undefined) update_payload.color = input_data.color

  const updated_record = await prisma_client.anotacao.update({

    where: { id: annotation_id },

    data: update_payload

  })

  return { ok: true as const, annotation: updated_record }

}

export async function removeAnnotation(user_id: string, annotation_id: string) {

  const existing = await prisma_client.anotacao.findUnique({ where: { id: annotation_id } })

  if (!existing || existing.usuario_id !== user_id) {

    return { ok: false as const, error: 'Anotação não encontrada', status: 404 }

  }

  await prisma_client.anotacao.delete({ where: { id: annotation_id } })

  return { ok: true as const }

}
