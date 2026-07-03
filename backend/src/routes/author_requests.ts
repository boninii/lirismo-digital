import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { createAuthorRequest, getAllAuthorRequests, getMyAuthorRequest, updateAuthorRequestStatus } from '../controllers/AuthorRequestController.js'

export async function authorRequestRoutes(server: FastifyInstance) {

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Author Requests'],

      summary: 'Solicitar conta de autor',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['motivo'],

        properties: {

          motivo: { type: 'string' }

        }

      }

    }

  }, createAuthorRequest)

  server.get('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Author Requests'],

      summary: 'Listar todas as solicitações (admin)',

      security: [{ bearerAuth: [] }]

    }

  }, getAllAuthorRequests)

  server.get('/me', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Author Requests'],

      summary: 'Ver minha solicitação mais recente',

      security: [{ bearerAuth: [] }]

    }

  }, getMyAuthorRequest)

  server.put('/:id', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Author Requests'],

      summary: 'Atualizar status da solicitação (admin)',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: {

          id: { type: 'string', format: 'uuid' }

        }

      },

      body: {

        type: 'object',

        required: ['status'],

        properties: {

          status: { type: 'string', enum: ['PENDENTE', 'APROVADA', 'REJEITADA'] }

        }

      }

    }

  }, updateAuthorRequestStatus)

}
