import type { FastifyInstance } from 'fastify'

import { createUser, loginUser } from '../controllers/UserController.js'

export async function authRoutes(server: FastifyInstance) {

  server.post('/login', {

    schema: {

      tags: ['Auth'],

      summary: 'Autenticar usuário e retornar token JWT',

      body: {

        type: 'object',

        required: ['email', 'password'],

        properties: {

          email: { type: 'string', format: 'email' },

          password: { type: 'string', minLength: 1 }

        }

      }

    }

  }, loginUser)

  server.post('/register', {

    schema: {

      tags: ['Auth'],

      summary: 'Cadastrar novo usuário',

      body: {

        type: 'object',

        required: ['name', 'email', 'password'],

        properties: {

          name: { type: 'string', minLength: 2 },

          email: { type: 'string', format: 'email' },

          password: { type: 'string', minLength: 6 }

        }

      }

    }

  }, createUser)

}
