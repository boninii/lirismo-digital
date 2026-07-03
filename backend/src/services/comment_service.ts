import { prisma_client } from '../lib/prisma.js'

import type { CreateCommentInput } from '../schemas/comment_schemas.js'

const MAX_COMMENTS_PER_USER = 2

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

export async function listComments(livro_id: string) {

  const items = await prisma_client.comentario.findMany({

    where: { livro_id: livro_id },

    orderBy: { createdAt: 'desc' },

    include: {

      usuario: {

        select: { id: true, nome: true, avatar: true }

      }

    }

  })

  return items

}

export async function createComment(user_id: string, input_data: CreateCommentInput) {

  const owns = await ensureUserOwnsBook(user_id, input_data.livro_id)

  if (!owns) {

    return { ok: false as const, error: 'Você precisa ter comprado o livro para comentar', status: 403 }

  }

  const existing_count = await prisma_client.comentario.count({

    where: { usuario_id: user_id, livro_id: input_data.livro_id }

  })

  if (existing_count >= MAX_COMMENTS_PER_USER) {

    return { ok: false as const, error: `Limite de ${MAX_COMMENTS_PER_USER} comentários por livro atingido`, status: 409 }

  }

  const created_record = await prisma_client.comentario.create({

    data: {

      usuario_id: user_id,

      livro_id: input_data.livro_id,

      body: input_data.body

    },

    include: {

      usuario: { select: { id: true, nome: true, avatar: true } }

    }

  })

  return { ok: true as const, comment: created_record }

}

export async function removeComment(user_id: string, comment_id: string) {

  const existing = await prisma_client.comentario.findUnique({ where: { id: comment_id } })

  if (!existing || existing.usuario_id !== user_id) {

    return { ok: false as const, error: 'Comentário não encontrado', status: 404 }

  }

  await prisma_client.comentario.delete({ where: { id: comment_id } })

  return { ok: true as const }

}
