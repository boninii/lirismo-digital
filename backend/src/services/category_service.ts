import { prisma_client } from '../lib/prisma.js'

import type { CreateCategoryInput } from '../schemas/category_schemas.js'

export async function findAllCategories() {

  return prisma_client.categoria.findMany()

}

export async function createCategory(input_data: CreateCategoryInput) {

  return prisma_client.categoria.create({

    data: { nome: input_data.nome }

  })

}
