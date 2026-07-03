import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { getProgress, putProgress } from '../controllers/ProgressController.js'

export async function progressRoutes(server: FastifyInstance) {

  server.get('/:livro_id', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Progress'],

      summary: 'Buscar progresso de leitura do livro',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: { livro_id: { type: 'string', format: 'uuid' } }

      }

    }

  }, getProgress)

  server.put('/:livro_id', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Progress'],

      summary: 'Atualizar progresso de leitura do livro',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: { livro_id: { type: 'string', format: 'uuid' } }

      },

      body: {

        type: 'object',

        properties: {

          last_page: { type: 'integer', minimum: 1 },

          total_pages: { type: 'integer', minimum: 1 },

          finished: { type: 'boolean' }

        }

      }

    }

  }, putProgress)

}
