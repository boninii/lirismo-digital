import type { FastifyInstance } from 'fastify'

import { authenticateRequest, softAuthenticate } from '../middlewares/auth.js'

import { getReviewSummary, putReview } from '../controllers/ReviewController.js'

export async function reviewRoutes(server: FastifyInstance) {

  server.get('/', {

    preHandler: softAuthenticate,

    schema: {

      tags: ['Reviews'],

      summary: 'Resumo das avaliações de um livro (com sua nota se logado)',

      querystring: {

        type: 'object',

        required: ['livro_id'],

        properties: { livro_id: { type: 'string', format: 'uuid' } }

      }

    }

  }, getReviewSummary)

  server.put('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Reviews'],

      summary: 'Criar ou editar (uma vez) a avaliação de um livro',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['livro_id', 'estrelas'],

        properties: {

          livro_id: { type: 'string', format: 'uuid' },

          estrelas: { type: 'integer', minimum: 1, maximum: 5 }

        }

      }

    }

  }, putReview)

}
