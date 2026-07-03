import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { getComments, postComment, deleteComment } from '../controllers/CommentController.js'

export async function commentRoutes(server: FastifyInstance) {

  server.get('/', {

    schema: {

      tags: ['Comments'],

      summary: 'Listar comentários públicos do livro',

      querystring: {

        type: 'object',

        required: ['livro_id'],

        properties: { livro_id: { type: 'string', format: 'uuid' } }

      }

    }

  }, getComments)

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Comments'],

      summary: 'Criar comentário (até 2 por usuário/livro, requer compra)',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['livro_id', 'body'],

        properties: {

          livro_id: { type: 'string', format: 'uuid' },

          body: { type: 'string', minLength: 1, maxLength: 1000 }

        }

      }

    }

  }, postComment)

  server.delete('/:id', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Comments'],

      summary: 'Excluir comentário próprio',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: { id: { type: 'string', format: 'uuid' } }

      }

    }

  }, deleteComment)

}
