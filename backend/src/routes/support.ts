import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { postSupportMessage, getMySupportMessages } from '../controllers/SupportController.js'

export async function supportRoutes(server: FastifyInstance) {

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Support'],

      summary: 'Enviar mensagem para o suporte',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['corpo'],

        properties: {

          assunto: { type: 'string', maxLength: 120 },

          corpo: { type: 'string', minLength: 5, maxLength: 2000 }

        }

      }

    }

  }, postSupportMessage)

  server.get('/mine', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Support'],

      summary: 'Minhas mensagens de suporte',

      security: [{ bearerAuth: [] }]

    }

  }, getMySupportMessages)

}
