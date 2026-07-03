import type { FastifyInstance } from 'fastify'

import cors from '@fastify/cors'

export async function registerCors(server: FastifyInstance) {

  await server.register(cors, {

    origin: '*',

    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']

  })

}
