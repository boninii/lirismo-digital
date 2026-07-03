import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { createCheckout, getPaymentStatus, paymentWebhook } from '../controllers/PaymentController.js'

export async function paymentRoutes(server: FastifyInstance) {

  server.post('/checkout', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Payments'],

      summary: 'Criar uma cobrança AbacatePay para o livro',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['livro_id'],

        properties: {

          livro_id: { type: 'string', format: 'uuid' }

        }

      }

    }

  }, createCheckout)

  server.get('/:id/status', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Payments'],

      summary: 'Consultar status de uma compra (com sync no AbacatePay)',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: {

          id: { type: 'string', format: 'uuid' }

        }

      }

    }

  }, getPaymentStatus)

  server.post('/webhook', {

    schema: {

      tags: ['Payments'],

      summary: 'Webhook do AbacatePay (recebe atualizações de status)'

    }

  }, paymentWebhook)

}
