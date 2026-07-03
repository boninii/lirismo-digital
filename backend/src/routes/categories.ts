import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { getAllCategories, createCategory } from '../controllers/CategoryController.js'

export async function categoryRoutes(server: FastifyInstance) {

  server.get('/', {

    schema: {

      tags: ['Categories'],

      summary: 'Listar todas as categorias'

    }

  }, getAllCategories)

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Categories'],

      summary: 'Criar nova categoria (admin)',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['nome'],

        properties: {

          nome: { type: 'string' }

        }

      }

    }

  }, createCategory)

}
