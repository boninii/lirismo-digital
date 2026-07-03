import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { getSalesDashboard } from '../controllers/SalesController.js'

export async function salesRoutes(server: FastifyInstance) {

  server.get('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Sales'],

      summary: 'Dashboard de vendas (admin vê tudo, autor vê apenas suas obras)',

      security: [{ bearerAuth: [] }]

    }

  }, getSalesDashboard)

}
