import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { createBook, getAllBooks, getBookSubmissions, updateBookStatus, getAllBooksAdmin, getBookById, getFeaturedBook, putFeaturedBook, deleteFeaturedBook } from '../controllers/BookController.js'

export async function bookRoutes(server: FastifyInstance) {

  server.get('/', {

    schema: {

      tags: ['Books'],

      summary: 'Listar livros aprovados (catálogo público)'

    }

  }, getAllBooks)

  server.get('/featured', {

    schema: {

      tags: ['Books'],

      summary: 'Livro do mês (em destaque)'

    }

  }, getFeaturedBook)

  server.put('/:id/feature', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Books'],

      summary: 'Marcar livro como livro do mês (admin)',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: { id: { type: 'string', format: 'uuid' } }

      }

    }

  }, putFeaturedBook)

  server.delete('/featured/current', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Books'],

      summary: 'Remover destaque do livro do mês (admin)',

      security: [{ bearerAuth: [] }]

    }

  }, deleteFeaturedBook)

  server.get('/all', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Books'],

      summary: 'Listar todos os livros (admin)',

      security: [{ bearerAuth: [] }]

    }

  }, getAllBooksAdmin)

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Books'],

      summary: 'Cadastrar novo livro (autor logado)',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        required: ['title', 'synopsis', 'category_id', 'price', 'pdf_content'],

        properties: {

          title: { type: 'string' },

          synopsis: { type: 'string' },

          category_id: { type: 'string', format: 'uuid' },

          price: { type: 'number' },

          cover: { type: 'string' },

          pdf_content: { type: 'string' },

          pages: { type: 'number' },

          publisher: { type: 'string' },

          language: { type: 'string' },

          publication_year: { type: 'number' }

        }

      }

    }

  }, createBook)

  server.get('/submissions', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Books'],

      summary: 'Listar submissões (admin vê todas, autor vê apenas as suas)',

      security: [{ bearerAuth: [] }]

    }

  }, getBookSubmissions)

  server.put('/:id/status', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Books'],

      summary: 'Atualizar status de um livro (admin)',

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

          status: { type: 'string', enum: ['PENDENTE', 'APROVADO', 'REJEITADO'] }

        }

      }

    }

  }, updateBookStatus)

  server.get('/:id', {

    schema: {

      tags: ['Books'],

      summary: 'Detalhar um livro pelo ID com sugestões relacionadas',

      params: {

        type: 'object',

        properties: {

          id: { type: 'string', format: 'uuid' }

        }

      }

    }

  }, getBookById)

}
