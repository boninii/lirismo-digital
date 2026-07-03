import { prisma_client } from '../lib/prisma.js'

import type { CreateSupportInput } from '../schemas/support_schemas.js'

export async function createSupportMessage(user_id: string, input_data: CreateSupportInput) {

  const created_record = await prisma_client.mensagemSuporte.create({

    data: {

      usuario_id: user_id,

      assunto: input_data.assunto || null,

      corpo: input_data.corpo

    }

  })

  return created_record

}

export async function listUserSupportMessages(user_id: string) {

  const items = await prisma_client.mensagemSuporte.findMany({

    where: { usuario_id: user_id },

    orderBy: { createdAt: 'desc' }

  })

  return items

}
