import { prisma_client } from '../lib/prisma.js'

import type { CreatePurchaseInput } from '../schemas/purchase_schemas.js'

export async function createPurchase(input_data: CreatePurchaseInput) {

  return prisma_client.compra.create({

    data: {

      usuario_id: input_data.user_id,

      livro_id: input_data.book_id,

      status: 'APROVADA'

    }

  })

}

export async function findAllPurchases() {

  return prisma_client.compra.findMany({

    include: {

      usuario: true,

      livro: true

    }

  })

}
