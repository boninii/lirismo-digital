import { prisma_client } from '../lib/prisma.js'

import type { CreateAuthorRequestInput, UpdateAuthorRequestInput } from '../schemas/author_request_schemas.js'

export async function createAuthorRequest(user_id: string, input_data: CreateAuthorRequestInput) {

  return prisma_client.solicitacaoAutor.create({

    data: {

      usuario_id: user_id,

      motivo: input_data.motivo

    }

  })

}

export async function findAllAuthorRequests() {

  const requests = await prisma_client.solicitacaoAutor.findMany({

    include: {

      usuario: { select: { nome: true, email: true } }

    }

  })

  return requests.map((entry) => ({

    id: entry.id,

    usuario_id: entry.usuario_id,

    user_name: entry.usuario.nome,

    user_email: entry.usuario.email,

    motivo: entry.motivo,

    status: entry.status,

    created_at: entry.createdAt

  }))

}

export async function findMyAuthorRequest(user_id: string) {

  return prisma_client.solicitacaoAutor.findFirst({

    where: { usuario_id: user_id },

    orderBy: { createdAt: 'desc' }

  })

}

export async function updateAuthorRequestStatus(request_id: string, input_data: UpdateAuthorRequestInput) {

  const updated_request = await prisma_client.solicitacaoAutor.update({

    where: { id: request_id },

    data: { status: input_data.status }

  })

  if (input_data.status === 'APROVADA') {

    await prisma_client.usuario.update({

      where: { id: updated_request.usuario_id },

      data: { role: 'AUTHOR' }

    })

  }

  return updated_request

}
