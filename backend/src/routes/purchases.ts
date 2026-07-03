import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { createPurchase, getAllPurchases } from '../controllers/PurchaseController.js'

export async function purchaseRoutes(server: FastifyInstance) {

  server.get('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Purchases'],

      summary: 'Listar todas as compras (admin)',

      security: [{ bearerAuth: [] }]

    }

  }, getAllPurchases)

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Purchases'],

      summary: 'Registrar uma nova compra',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['user_id', 'book_id'],

        properties: {

          user_id: { type: 'string', format: 'uuid' },

          book_id: { type: 'string', format: 'uuid' }

        }

      }

    }

  }, createPurchase)

}
