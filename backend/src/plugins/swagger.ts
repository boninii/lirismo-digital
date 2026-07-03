import type { FastifyInstance } from 'fastify'

import swagger from '@fastify/swagger'

import swagger_ui from '@fastify/swagger-ui'

export async function registerSwagger(server: FastifyInstance) {

  await server.register(swagger, {

    openapi: {

      info: {

        title: 'Livraria Digital API',

        description: 'Documentação da API da Livraria Digital',

        version: '1.0.0'

      },

      servers: [

        {

          url: 'http://localhost:3333',

          description: 'Servidor local'

        }

      ],

      components: {

        securitySchemes: {

          bearerAuth: {

            type: 'http',

            scheme: 'bearer',

            bearerFormat: 'JWT'

          }

        }

      }

    }

  })

  await server.register(swagger_ui, {

    routePrefix: '/docs'

  })

}
