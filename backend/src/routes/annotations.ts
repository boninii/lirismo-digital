import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { listAnnotations, createAnnotation, updateAnnotation, deleteAnnotation } from '../controllers/AnnotationController.js'

export async function annotationRoutes(server: FastifyInstance) {

  server.get('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Annotations'],

      summary: 'Listar anotações do usuário no livro (?livro_id=)',

      security: [{ bearerAuth: [] }],

      querystring: {

        type: 'object',

        required: ['livro_id'],

        properties: { livro_id: { type: 'string', format: 'uuid' } }

      }

    }

  }, listAnnotations)

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Annotations'],

      summary: 'Criar uma anotação/post-it',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['livro_id', 'page_number', 'highlight_text'],

        properties: {

          livro_id: { type: 'string', format: 'uuid' },

          page_number: { type: 'integer', minimum: 1 },

          highlight_text: { type: 'string' },

          note_text: { type: 'string', nullable: true },

          color: { type: 'string' }

        }

      }

    }

  }, createAnnotation)

  server.patch('/:id', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Annotations'],

      summary: 'Atualizar uma anotação',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: { id: { type: 'string', format: 'uuid' } }

      },

      body: {

        type: 'object',

        properties: {

          highlight_text: { type: 'string' },

          note_text: { type: 'string', nullable: true },

          color: { type: 'string' }

        }

      }

    }

  }, updateAnnotation)

  server.delete('/:id', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Annotations'],

      summary: 'Excluir uma anotação',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: { id: { type: 'string', format: 'uuid' } }

      }

    }

  }, deleteAnnotation)

}
