import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { getAllUsers, getUserShelf, getUserOwnedBookIds, getUserAllPurchases, updateUserProfile, toggleUserActive } from '../controllers/UserController.js'

export async function userRoutes(server: FastifyInstance) {

  server.get('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Users'],

      summary: 'Listar todos os usuários (admin)',

      security: [{ bearerAuth: [] }]

    }

  }, getAllUsers)

  server.get('/shelf', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Users'],

      summary: 'Estante do usuário logado (livros comprados)',

      security: [{ bearerAuth: [] }]

    }

  }, getUserShelf)

  server.get('/owned-books', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Users'],

      summary: 'IDs dos livros já comprados pelo usuário logado',

      security: [{ bearerAuth: [] }]

    }

  }, getUserOwnedBookIds)

  server.get('/purchases', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Users'],

      summary: 'Histórico completo de compras do usuário (todos os status)',

      security: [{ bearerAuth: [] }]

    }

  }, getUserAllPurchases)

  server.put('/profile', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Users'],

      summary: 'Atualizar dados do próprio perfil',

      security: [{ bearerAuth: [] }],

      body: {

        type: 'object',

        properties: {

          name: { type: 'string' },

          phone: { type: 'string' },

          address: { type: 'string' },

          avatar_url: { type: 'string' }

        }

      }

    }

  }, updateUserProfile)

  server.put('/:id/toggle', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Users'],

      summary: 'Ativar/desativar conta de um usuário (admin)',

      security: [{ bearerAuth: [] }],

      params: {

        type: 'object',

        properties: {

          id: { type: 'string', format: 'uuid' }

        }

      }

    }

  }, toggleUserActive)

}
