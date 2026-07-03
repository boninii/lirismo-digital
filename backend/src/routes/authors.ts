import type { FastifyInstance } from 'fastify'

import { getAuthorPublicProfile } from '../controllers/AuthorController.js'

export async function authorRoutes(server: FastifyInstance) {

  server.get('/:id', {

    schema: {

      tags: ['Authors'],

      summary: 'Perfil público do autor com livros e estatísticas',

      params: {

        type: 'object',

        properties: { id: { type: 'string', format: 'uuid' } }

      }

    }

  }, getAuthorPublicProfile)

}
